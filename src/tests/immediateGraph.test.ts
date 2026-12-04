import { Assert, Test } from "@rbxts/lunit";
import { Graph } from "../reactive/graph";

class ImmediateGraphTests {
	@Test
	public recoveryAcrossRootsAndNewAncestorChanges() {
		for (const batched of [false, true]) {
			const graph = new Graph();
			const a = graph.source(1);
			const b = graph.source(10);
			let fail = false;
			const events: string[] = [];
			const first = graph.computed(
				[a],
				(v) => v[0],
				(v) => {
					events.push(`first:${v}`);
					if (fail) error("expected");
				},
			);
			const second = graph.computed([b], (v) => (v[0] as number) * 2);
			const joined = graph.computed(
				[first, second],
				(v) => (v[0] as number) + (v[1] as number),
				(v) => events.push(`joined:${v}`),
			);
			fail = true;
			const [ok] = pcall(() => {
				if (batched)
					graph.transaction(() => {
						graph.set(a, 2);
						graph.set(b, 20);
					});
				else graph.set(a, 2);
			});
			Assert.equal(ok, false);
			fail = false;
			graph.set(b, 30);
			Assert.equal(joined.value, 62);
			Assert.equal(events[events.size() - 1], "joined:62");
			Assert.equal(events[2], "first:2");
			Assert.equal(events[3], "first:2");
			graph.dispose();
		}
	}

	@Test
	public recoveryRevisitsSharedNodeWhenItsAncestorChanges() {
		const graph = new Graph();
		const a = graph.source(0);
		const b = graph.source(0);
		let fail = false;
		const left = graph.computed(
			[a],
			(v) => v[0],
			() => {
				if (fail) error("expected");
			},
		);
		const right = graph.computed([b], (v) => v[0]);
		const shared = graph.computed(
			[left, right],
			(v) => (v[0] as number) + (v[1] as number),
		);
		const observed: number[] = [];
		graph.computed(
			[shared],
			(v) => v[0],
			(v) => observed.push(v as number),
		);
		fail = true;
		const [ok] = pcall(() => graph.set(a, 1));
		Assert.equal(ok, false);
		fail = false;
		graph.set(b, 2);
		Assert.equal(observed.join(","), "0,1,3");
		graph.dispose();
	}

	@Test
	public failedSinkIsRetriedBeforeDownstreamForImmediateAndBatch() {
		for (const batched of [false, true]) {
			for (const multi of [false, true]) {
				const graph = new Graph();
				const source = graph.source(1);
				let fail = false;
				const events: string[] = [];
				const other = graph.source(0);
				const middle = graph.computed(
					multi ? [source, other] : [source],
					(values) => values[0],
					(value) => {
						events.push(`sink:${value}`);
						if (fail) error("expected");
					},
				);
				graph.computed(
					[middle],
					(values) => values[0],
					(value) => events.push(`down:${value}`),
				);
				fail = true;
				const [ok] = pcall(() => {
					if (batched) graph.transaction(() => graph.set(source, 2));
					else graph.set(source, 2);
				});
				Assert.equal(ok, false);
				fail = false;
				graph.set(source, 2);
				Assert.equal(events.join(","), "sink:1,down:1,sink:2,sink:2,down:2");
				graph.dispose();
			}
		}
	}

	@Test
	public obsoleteFailedSinkValueIsSupersededBySourceChanges() {
		for (const batched of [true, false]) {
			for (const multi of [false, true]) {
				const graph = new Graph();
				const source = graph.source(1);
				const other = graph.source(0);
				const events: string[] = [];
				const middle = graph.computed(
					multi ? [source, other] : [source],
					(v) => v[0],
					(v) => {
						events.push(`sink:${v}`);
						if (v === 2) error("bad value");
					},
				);
				graph.computed([middle], (v) => v[0], (v) => events.push(`down:${v}`));
				const [failed] = pcall(() => {
					if (batched) graph.transaction(() => graph.set(source, 2));
					else graph.set(source, 2);
				});
				Assert.equal(failed, false);
				graph.set(source, 3);
				Assert.equal(events.join(","), "sink:1,down:1,sink:2,sink:3,down:3");
				graph.dispose();
			}
		}
	}

	@Test
	public failedSinkRetriesWhenChangedInputKeepsComputedValue() {
		for (const batched of [false, true]) {
			const graph = new Graph();
			const source = graph.source(0);
			let fail = true;
			const events: number[] = [];
			const middle = graph.computed([source], (v) => (v[0] as number) > 0 ? 1 : 0, (v) => {
				events.push(v as number);
				if (v === 1 && fail) error("expected");
			});
			const downstream = graph.computed([middle], (v) => v[0]);
			const [ok] = pcall(() => {
				if (batched) graph.transaction(() => graph.set(source, 1));
				else graph.set(source, 1);
			});
			Assert.equal(ok, false);
			fail = false;
			graph.set(source, 2);
			Assert.equal(events.join(","), "0,1,1");
			Assert.equal(downstream.value, 1);
			graph.dispose();
		}
	}

	@Test
	public immediateDiamondPreservesIntermediateSequence() {
		const graph = new Graph();
		const source = graph.source(1);
		const left = graph.computed([source], (v) => (v[0] as number) * 2);
		const right = graph.computed([source], (v) => (v[0] as number) * 3);
		const seen: number[] = [];
		graph.computed(
			[left, right],
			(v) => (v[0] as number) + (v[1] as number),
			(v) => seen.push(v as number),
		);
		graph.set(source, 2);
		Assert.equal(seen.join(","), "5,7,10");
		graph.transaction(() => graph.set(source, 3));
		Assert.equal(seen.join(","), "5,7,10,15");
		graph.dispose();
	}

	@Test
	public sharedFanInWithUnchangedValuesHasBoundedTraversal() {
		const graph = new Graph();
		const source = graph.source(0);
		let left = graph.computed([source], () => 0);
		let right = graph.computed([source], () => 0);
		for (let i = 0; i < 22; i++) {
			const nextLeft = graph.computed([left, right], () => 0);
			const nextRight = graph.computed([left, right], () => 0);
			left = nextLeft;
			right = nextRight;
		}
		const start = os.clock();
		graph.set(source, 1);
		Assert.equal(os.clock() - start < 1, true);
		graph.dispose();
	}

	@Test
	public entitiesRemainDistinctForLiveNodesAfterDisposal() {
		const graph = new Graph();
		const source = graph.source(1);
		const first = graph.computed([source], (v) => v[0]);
		const survivor = graph.computed([source], (v) => v[0]);
		const sourceEntity = source.entity;
		const survivorEntity = survivor.entity;
		Assert.equal(source.entity === first.entity, false);
		Assert.equal(first.entity === survivor.entity, false);
		graph.disposeNode(first);
		const replacement = graph.computed([source], (v) => v[0]);
		Assert.equal(replacement.entity === source.entity, false);
		Assert.equal(replacement.entity === survivor.entity, false);
		graph.set(source, 2);
		Assert.equal(source.entity, sourceEntity);
		Assert.equal(survivor.entity, survivorEntity);
		Assert.equal(survivor.value, 2);
		Assert.equal(replacement.value, 2);
		graph.dispose();
	}

	@Test
	public sharedTraversalIsFreshAcrossImmediateFlushes() {
		const graph = new Graph();
		const source = graph.source(0);
		const left = graph.computed([source], (v) => v[0]);
		const right = graph.computed([source], (v) => v[0]);
		const joined = graph.computed([left, right], (v) => (v[0] as number) + (v[1] as number));
		const values: number[] = [];
		graph.computed([joined], (v) => v[0], (v) => values.push(v as number));
		graph.set(source, 1);
		graph.set(source, 2);
		Assert.equal(values.join(","), "0,1,2,3,4");
		graph.dispose();
	}

	@Test
	public parentArrayIsCopied() {
		const graph = new Graph();
		const a = graph.source(1);
		const b = graph.source(10);
		const parents = [a];
		const result = graph.computed(parents, (values) => values[0]);
		parents[0] = b;
		graph.set(a, 2);
		Assert.equal(result.value, 2);
		graph.set(b, 11);
		Assert.equal(result.value, 2);
		graph.dispose();
	}

	@Test
	public sinkFailureRetriesDownstreamOnUnchangedSet() {
		const graph = new Graph();
		const source = graph.source(1);
		let fail = false;
		const middle = graph.computed(
			[source],
			(values) => values[0],
			() => {
				if (fail) error("expected");
			},
		);
		const last = graph.computed(
			[middle],
			(values) => (values[0] as number) * 2,
		);
		fail = true;
		const [ok] = pcall(() => graph.set(source, 2));
		Assert.equal(ok, false);
		fail = false;
		graph.set(source, 2);
		Assert.equal(last.value, 4);
		graph.dispose();
	}

	@Test
	public disposedNodesAreNotRetainedByGraph() {
		const graph = new Graph();
		const root = graph.source(1);
		for (let i = 0; i < 50; i++) {
			const child = graph.computed([root], (values) => values[0]);
			graph.disposeNode(child);
		}
		const internal = graph as unknown as { nodes: unknown[] };
		Assert.equal(internal.nodes.size(), 1);
		graph.dispose();
		Assert.equal(internal.nodes.size(), 0);
	}

	@Test
	public diamondConvergesAfterImmediatePropagation() {
		for (let i = 0; i < 30; i++) {
			const graph = new Graph();
			const source = graph.source(1);
			const left = graph.computed(
				[source],
				(values) => (values[0] as number) * 2,
			);
			const right = graph.computed(
				[source],
				(values) => (values[0] as number) * 3,
			);
			const observed: number[] = [];
			graph.computed(
				[left, right],
				(values) => (values[0] as number) + (values[1] as number),
				(value) => observed.push(value as number),
			);
			graph.set(source, 2);
			Assert.equal(observed[0], 5);
			Assert.equal(observed.size(), 3);
			Assert.equal(observed[1] === 7 || observed[1] === 8, true);
			Assert.equal(observed[observed.size() - 1], 10);
			graph.dispose();
		}
	}
	@Test
	public failedInitialSinkLeavesParentDisposable() {
		const graph = new Graph();
		const source = graph.source(1);
		const [ok] = pcall(() =>
			graph.computed(
				[source],
				(values) => values[0],
				() => error("expected"),
			),
		);
		Assert.equal(ok, false);
		graph.disposeNode(source);
		graph.dispose();
	}

	@Test
	public failedCalculationRetriesOnUnchangedSet() {
		const graph = new Graph();
		const source = graph.source(1);
		let fail = false;
		const observed: number[] = [];
		graph.computed(
			[source],
			(values) => {
				if (fail) error("expected");
				return (values[0] as number) * 2;
			},
			(value) => observed.push(value as number),
		);
		fail = true;
		const [ok] = pcall(() => graph.set(source, 2));
		Assert.equal(ok, false);
		fail = false;
		graph.set(source, 2);
		Assert.equal(observed.join(","), "2,4");
		graph.dispose();
	}

	@Test
	public disposalAndMutationGuards() {
		const graph = new Graph();
		const other = new Graph();
		const source = graph.source(1);
		const [foreignOk] = pcall(() =>
			graph.computed([other.source(1)], (values) => values[0]),
		);
		Assert.equal(foreignOk, false);
		const [duplicateOk] = pcall(() =>
			graph.computed([source, source], (values) => values[0]),
		);
		Assert.equal(duplicateOk, false);
		const child = graph.computed([source], (values) => values[0]);
		const [parentDisposeOk] = pcall(() => graph.disposeNode(source));
		Assert.equal(parentDisposeOk, false);
		graph.disposeNode(child);
		graph.disposeNode(source);
		const [deadOk] = pcall(() => graph.set(source, 2));
		Assert.equal(deadOk, false);
		graph.dispose();
		other.dispose();
	}

	@Test
	public rejectsReentrantWritesAndRecoversAfterSinkFailure() {
		const graph = new Graph();
		const source = graph.source(1);
		let reject = false;
		graph.computed(
			[source],
			(values) => values[0],
			() => {
				if (reject) graph.set(source, 3);
			},
		);
		reject = true;
		const [ok] = pcall(() => graph.set(source, 2));
		Assert.equal(ok, false);
		reject = false;
		graph.set(source, 3);
		Assert.equal(source.value, 3);
		graph.dispose();
	}
}
export = ImmediateGraphTests;
