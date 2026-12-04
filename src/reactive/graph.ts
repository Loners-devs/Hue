import { type Entity, world } from "@rbxts/jecs";

export interface Node {
	readonly entity: Entity;
	readonly owner: Graph;
	readonly rank: number;

	value: defined;
	alive: boolean;
	version: number;
	childCount: number;

	readonly parents?: ReadonlyArray<Node>;
	readonly children: Node[];

	readonly calculate?: (values: ReadonlyArray<defined>) => defined;
	readonly sink?: (value: defined) => void;

	readonly seen: number[];

	// Pending update tracking.
	queued: boolean;
	sinkPending: boolean;

	// Transactional scheduling state.
	scheduled: boolean;
	pendingParents: number;
}

export class Graph {
	private readonly ecs = world();

	private readonly nodes: Node[] = [];
	private readonly pending: Node[] = [];
	private readonly affectedScratch: Node[] = [];
	private readonly stackScratch: Node[] = [];
	private readonly readyScratch: Node[] = [];

	private nextRank = 0;
	private transactionDepth = 0;
	private busy = false;
	private disposed = false;

	private pendingBatched = false;

	private writable() {
		assert(!this.busy && !this.disposed, "graph busy or disposed");
	}

	private check(n: Node) {
		assert(n.owner === this && n.alive && !this.disposed, "invalid node");
	}

	private createNode(
		value: defined,
		parents?: Node[],
		calculate?: (values: ReadonlyArray<defined>) => defined,
		sink?: (value: defined) => void,
		seen?: number[],
	): Node {
		const n: Node = {
			entity: this.ecs.entity(),
			owner: this,
			rank: this.nextRank++,

			value,
			alive: true,
			version: 0,
			childCount: 0,

			parents,
			children: [],

			calculate,
			sink,
			seen: seen ?? [],

			queued: false,
			sinkPending: false,
			scheduled: false,
			pendingParents: 0,
		};

		this.nodes.push(n);

		// Register direct adjacency relationships.
		if (parents) {
			for (const p of parents) {
				p.children.push(n);
				p.childCount++;
			}
		}

		return n;
	}

	public source(value: defined): Node {
		this.writable();

		return this.createNode(value);
	}

	public computed(
		parents: ReadonlyArray<Node>,
		calculate: (values: ReadonlyArray<defined>) => defined,
		sink?: (value: defined) => void,
	): Node {
		this.writable();

		const ps: Node[] = [];
		const vals: defined[] = [];
		const seen: number[] = [];

		// Validate and copy parents.
		for (const p of parents) {
			this.check(p);

			assert(!ps.includes(p), "duplicate parent");

			ps.push(p);
			vals.push(p.value);
			seen.push(p.version);
		}

		// Calculate the initial value.
		this.busy = true;

		const [ok, value] = pcall(() => calculate(vals));

		this.busy = false;

		if (!ok) error(value);

		const n = this.createNode(value as defined, ps, calculate, sink, seen);

		// Initialize sink immediately.
		if (sink) {
			this.busy = true;

			const [success, err] = pcall(() => sink(n.value));

			this.busy = false;

			if (!success) {
				this.disposeNode(n);
				error(err);
			}
		}

		return n;
	}

	// Batch multiple source changes into one propagation.
	public transaction(callback: () => void): void {
		this.writable();

		this.transactionDepth++;

		const [ok, err] = pcall(callback);

		this.transactionDepth--;

		// Only the outermost transaction propagates.
		if (this.transactionDepth === 0 && this.pending.size() !== 0) {
			this.pendingBatched = true;
			this.flush();
		}

		if (!ok) error(err);
	}

	public set(n: Node, value: defined): void {
		this.writable();
		this.check(n);

		assert(!n.calculate, "cannot set computed");

		if (n.value !== value) {
			n.value = value;
			n.version++;

			// Queue each source only once.
			if (!n.queued) {
				n.queued = true;
				this.pending.push(n);
			}
		}

		// Defer updates inside transactions.
		if (this.transactionDepth !== 0) {
			if (this.pending.size() !== 0) {
				this.pendingBatched = true;
			}

			return;
		}

		// Retry failed propagation even when the value is unchanged.
		if (this.pending.size() === 0) return;

		this.flush();
	}

	private flush(): void {
		if (this.pending.size() === 0) return;

		this.busy = true;

		const [ok, err] = pcall(() => {
			if (this.pendingBatched) {
				this.propagateBatched();
			} else {
				this.propagateImmediate();
			}
		});

		this.busy = false;

		// Retain pending roots after failure.
		if (!ok) error(err);

		// Clear pending state only after successful propagation.
		for (const n of this.pending) {
			n.queued = false;
		}

		this.pending.clear();
		this.pendingBatched = false;
	}

	// Immediate depth-first propagation.
	private propagateImmediate(): void {
		if (this.pending.size() === 1) {
			const root = this.pending[0];
			if (root.alive && root.childCount === 1) {
				const child = root.children[0];
				const parents = child.parents;
				const calculate = child.calculate;
				if (child.alive && child.childCount === 0 && parents !== undefined && parents.size() === 1 && calculate !== undefined) {
					if (child.seen[0] !== root.version) {
						const value = calculate([root.value]);
						child.seen[0] = root.version;
						if (child.value !== value) {
							child.value = value;
							child.version++;
							if (child.sink) {
								child.sinkPending = true;
								child.sink(value);
								child.sinkPending = false;
							}
						}
					}
					this.retrySink(child);
					return;
				}
			}
		}
		const visited = new Map<Node, number>();
		for (const n of this.pending) {
			if (n.alive) {
				this.visit(n, visited);
			}
		}
	}

	private visit(n: Node, visited: Map<Node, number>): void {
		if (n.childCount === 0) return;

		for (const child of n.children) {
			if (!child.alive) continue;

			const parents = child.parents;
			const calculate = child.calculate;

			assert(parents !== undefined && calculate !== undefined, "invalid child");


			if (parents.size() === 1) {
				// Optimized single-parent path.
				const p = parents[0];

				if (child.seen[0] !== p.version) {
					const value = calculate([p.value]);

					child.seen[0] = p.version;

					if (child.value !== value) {
						child.value = value;
						child.version++;

						if (child.sink) {
							child.sinkPending = true;
							child.sink(value);
							child.sinkPending = false;
						}
					}
				}
			} else {
				// Multi-parent path.
				let dirty = false;

				for (let i = 0; i < parents.size(); i++) {
					if (child.seen[i] !== parents[i].version) {
						dirty = true;
						break;
					}
				}

				if (dirty) {
					const values: defined[] = [];

					for (const p of parents) {
						values.push(p.value);
					}

					const value = calculate(values);

					for (let i = 0; i < parents.size(); i++) {
						child.seen[i] = parents[i].version;
					}

					if (child.value !== value) {
						child.value = value;
						child.version++;

						if (child.sink) {
							child.sinkPending = true;
							child.sink(value);
							child.sinkPending = false;
						}
					}
				}
			}

			// Recalculate first: a changed value supersedes a failed sink value.
			// If the value did not change, retry the pending sink before descendants.
			this.retrySink(child);

			// Visit unchanged nodes once per flush for failure recovery, but avoid
			// revisiting shared subgraphs until this node changes again.
			if (child.childCount !== 0 && visited.get(child) !== child.version) {
				visited.set(child, child.version);
				this.visit(child, visited);
			}
		}
	}

	private retrySink(node: Node): void {
		if (node.sinkPending && node.sink) {
			node.sink(node.value);
			node.sinkPending = false;
		}
	}

	// Incremental transactional propagation.
	// Only affected descendants are scheduled and evaluated.
	private propagateBatched(): void {
		const affected = this.affectedScratch;
		const stack = this.stackScratch;
		const ready = this.readyScratch;

		table.clear(affected);
		table.clear(stack);
		table.clear(ready);

		const [ok, err] = pcall(() => {
			// Phase 1: Discover affected descendants.
			// Each computed node is scheduled exactly once.
			for (const root of this.pending) {
				if (root.alive && root.childCount !== 0) {
					stack.push(root);
				}
			}

			while (stack.size() !== 0) {
				const current = stack.pop()!;

				for (const child of current.children) {
					if (!child.alive || child.scheduled) continue;

					child.scheduled = true;
					child.pendingParents = 0;

					affected.push(child);

					if (child.childCount !== 0) {
						stack.push(child);
					}
				}
			}

			// Phase 2: Count affected parents.
			// Nodes with no affected parents can be evaluated immediately.
			for (const child of affected) {
				const parents = child.parents;

				assert(
					parents !== undefined && child.calculate !== undefined,
					"invalid child",
				);

				let count = 0;

				for (const p of parents) {
					if (p.scheduled) {
						count++;
					}
				}

				child.pendingParents = count;

				if (count === 0) {
					ready.push(child);
				}
			}

			// Phase 3: Topological evaluation.
			// Kahn-style work queue avoids recursive traversal and sorting.
			let head = 0;

			while (head < ready.size()) {
				const child = ready[head++]!;

				const parents = child.parents;
				const calculate = child.calculate;

				assert(
					parents !== undefined && calculate !== undefined,
					"invalid child",
				);


				if (parents.size() === 1) {
					// Optimized single-parent path.
					const p = parents[0];

					if (child.seen[0] !== p.version) {
						const value = calculate([p.value]);

						child.seen[0] = p.version;

						if (child.value !== value) {
							child.value = value;
							child.version++;

							if (child.sink) {
								child.sinkPending = true;
								child.sink(value);
								child.sinkPending = false;
							}
						}
					}
				} else {
					// Multi-parent path.
					let dirty = false;

					for (let i = 0; i < parents.size(); i++) {
						if (child.seen[i] !== parents[i].version) {
							dirty = true;
							break;
						}
					}

					if (dirty) {
						const values: defined[] = [];

						for (const p of parents) {
							values.push(p.value);
						}

						const value = calculate(values);

						// Record parent versions after successful calculation.
						for (let i = 0; i < parents.size(); i++) {
							child.seen[i] = parents[i].version;
						}

						if (child.value !== value) {
							child.value = value;
							child.version++;

							if (child.sink) {
								child.sinkPending = true;
								child.sink(value);
								child.sinkPending = false;
							}
						}
					}
				}

				// Retry only after recalculation, so obsolete values are superseded.
				this.retrySink(child);

				// Release downstream nodes after this node is processed.
				// Even unchanged values must release their dependencies.
				for (const descendant of child.children) {
					if (!descendant.scheduled) continue;

					descendant.pendingParents--;

					assert(
						descendant.pendingParents >= 0,
						"invalid dependency scheduling",
					);

					if (descendant.pendingParents === 0) {
						ready.push(descendant);
					}
				}
			}

			// Every affected node must have been processed.
			assert(
				head === affected.size(),
				"dependency cycle or invalid scheduling",
			);
		});

		// Always release scheduling state, even after errors.
		for (const n of affected) {
			n.scheduled = false;
			n.pendingParents = 0;
		}

		table.clear(affected);
		table.clear(stack);
		table.clear(ready);

		if (!ok) error(err);
	}

	public disposeNode(n: Node): void {
		this.writable();
		this.check(n);

		assert(n.childCount === 0, "dispose children first");

		// Remove this node from every parent's adjacency list.
		for (const p of n.parents ?? []) {
			const index = p.children.indexOf(n);

			assert(index !== -1, "missing parent-child relationship");

			p.children.remove(index);
			p.childCount--;
		}

		// Remove pending references.
		if (n.queued) {
			const index = this.pending.indexOf(n);

			if (index !== -1) {
				this.pending.remove(index);
			}

			n.queued = false;

			if (this.pending.size() === 0) {
				this.pendingBatched = false;
			}
		}

		n.alive = false;
		n.children.clear();

		this.ecs.delete(n.entity);

		const index = this.nodes.indexOf(n);

		if (index !== -1) {
			this.nodes.remove(index);
		}
	}

	public dispose(): void {
		this.writable();

		// Delete children before parents.
		for (let i = this.nodes.size() - 1; i >= 0; i--) {
			const n = this.nodes[i];

			n.alive = false;
			n.queued = false;
			n.scheduled = false;
			n.pendingParents = 0;

			n.children.clear();
			n.childCount = 0;

			this.ecs.delete(n.entity);
		}

		this.pending.clear();
		this.nodes.clear();

		this.pendingBatched = false;
		this.disposed = true;
	}
}
