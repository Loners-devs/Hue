import { Assert, Test } from "@rbxts/lunit";
import { Graph } from "../reactive/graph";

class ImmediateGraphTests {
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
		const middle = graph.computed([source], (values) => values[0], () => {
			if (fail) error("expected");
		});
		const last = graph.computed([middle], (values) => (values[0] as number) * 2);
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
