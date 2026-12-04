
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
}

export class Graph {
	private readonly ecs = world();
	private readonly state = this.ecs.component<Node>();

	private readonly nodes: Node[] = [];
	private readonly pending: Node[] = [];

	private nextRank = 0;
	private transactionDepth = 0;
	private busy = false;
	private disposed = false;

	// Remembers whether pending updates should use batched propagation.
	private pendingBatched = false;

	private writable() {
		assert(!this.busy && !this.disposed, "graph busy or disposed");
	}

	private check(n: Node) {
		assert(
			n.owner === this && n.alive && !this.disposed,
			"invalid node",
		);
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
		};

		this.nodes.push(n);

		// Jecs stores the node component.
		this.ecs.set(n.entity, this.state, n);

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

		// Validate and copy parent references.
		for (const p of parents) {
			this.check(p);

			assert(!ps.includes(p), "duplicate parent");

			ps.push(p);
			vals.push(p.value);
			seen.push(p.version);
		}

		// Calculate initial value.
		this.busy = true;

		const [ok, value] = pcall(() => calculate(vals));

		this.busy = false;

		if (!ok) error(value);

		const n = this.createNode(
			value as defined,
			ps,
			calculate,
			sink,
			seen,
		);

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
		if (
			this.transactionDepth === 0 &&
			this.pending.size() !== 0
		) {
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

		// Defer propagation inside transactions.
		if (this.transactionDepth !== 0) {
			if (this.pending.size() !== 0) {
				this.pendingBatched = true;
			}

			return;
		}

		// Retry previously failed propagation, even if unchanged.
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

		// Retain pending updates after failure.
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
		for (const n of this.pending) {
			if (n.alive) {
				this.visit(n);
			}
		}
	}

	private visit(n: Node): void {
		if (n.childCount === 0) return;

		// Direct adjacency traversal instead of Jecs queries.
		for (const child of n.children) {
			if (!child.alive) continue;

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
							child.sink(value);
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
							child.sink(value);
						}
					}
				}
			}

			// Continue even when the child value did not change.
			// This is necessary for recovery after failed sinks.
			if (child.childCount !== 0) {
				this.visit(child);
			}
		}
	}

	// Transactional propagation.
	// Each affected computed node is evaluated at most once.
	private propagateBatched(): void {
		// Creation order is topological:
		// parents always exist before their computed children.
		for (const child of this.nodes) {
			if (!child.alive) continue;

			const parents = child.parents;
			const calculate = child.calculate;

			// Source nodes have no calculation function.
			if (parents === undefined || calculate === undefined) {
				continue;
			}

			let dirty = false;

			for (let i = 0; i < parents.size(); i++) {
				if (child.seen[i] !== parents[i].version) {
					dirty = true;
					break;
				}
			}

			if (!dirty) continue;

			let value: defined;

			if (parents.size() === 1) {
				value = calculate([parents[0].value]);
			} else {
				const values: defined[] = [];

				for (const p of parents) {
					values.push(p.value);
				}

				value = calculate(values);
			}

			// Record parent versions after successful calculation.
			for (let i = 0; i < parents.size(); i++) {
				child.seen[i] = parents[i].version;
			}

			if (child.value !== value) {
				child.value = value;
				child.version++;

				if (child.sink) {
					child.sink(value);
				}
			}
		}
	}

	public disposeNode(n: Node): void {
		this.writable();
		this.check(n);

		assert(n.childCount === 0, "dispose children first");

		// Remove this node from each parent's adjacency list.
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

		// Remove its ECS component and entity.
		this.ecs.delete(n.entity);

		// Remove graph ownership.
		const index = this.nodes.indexOf(n);

		if (index !== -1) {
			this.nodes.remove(index);
		}
	}

	public dispose(): void {
		this.writable();

		// Destroy nodes in reverse creation order.
		for (let i = this.nodes.size() - 1; i >= 0; i--) {
			const n = this.nodes[i];

			n.alive = false;
			n.queued = false;

			// Release child references.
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
