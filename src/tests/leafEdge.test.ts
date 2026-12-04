import { Assert, Test } from "@rbxts/lunit";
import { Graph } from "../reactive/graph";

class LeafEdgeTests {
	@Test public calculationFailureRetry() {
		const g = new Graph();
		const s = g.source(0);
		let fail = false;
		const events: string[] = [];
		const c = g.computed(
			[s],
			(v) => {
				events.push(`calc:${v[0]}`);
				if (fail) error("calculate");
				return v[0];
			},
			(v) => events.push(`sink:${v}`),
		);
		fail = true;
		const [ok] = pcall(() => g.set(s, 1));
		Assert.equal(ok, false);
		Assert.equal(c.value, 0);
		fail = false;
		g.set(s, 1);
		Assert.equal(c.value, 1);
		Assert.equal(events.join(","), "calc:0,sink:0,calc:1,calc:1,sink:1");
		g.dispose();
	}
	@Test public sinkFailureRetryAndSupersession() {
		for (const nextValue of [1, 2, 3]) {
			const g = new Graph();
			const s = g.source(0);
			let fail = true;
			const events: number[] = [];
			const c = g.computed(
				[s],
				(v) => ((v[0] as number) > 0 ? 1 : 0),
				(v) => {
					events.push(v as number);
					if (v === 1 && fail) error("sink");
				},
			);
			const [ok] = pcall(() => g.set(s, 1));
			Assert.equal(ok, false);
			fail = false;
			g.set(s, nextValue === 3 ? 0 : nextValue);
			Assert.equal(c.value, nextValue === 3 ? 0 : 1);
			Assert.equal(events.join(","), nextValue === 3 ? "0,1,0" : "0,1,1");
			g.dispose();
		}
	}
	@Test public reentrantWritesAndDisposalAreRejectedAndRecover() {
		for (const mode of [0, 1, 2, 3]) {
			const g = new Graph();
			const s = g.source(0);
			let on = false;
			let leaf: ReturnType<Graph["computed"]> | undefined;
			const act = () => {
				if (!on) return;
				if (mode === 0) g.set(s, 9);
				else if (mode === 1) g.dispose();
				else if (mode === 2) g.disposeNode(leaf!);
				else g.transaction(() => {});
			};
			leaf = g.computed(
				[s],
				(v) => {
					if (mode < 2) act();
					return v[0];
				},
				() => {
					if (mode >= 2) act();
				},
			);
			on = true;
			const [ok] = pcall(() => g.set(s, 1));
			Assert.equal(ok, false);
			on = false;
			g.set(s, 1);
			Assert.equal(leaf.value, 1);
			g.dispose();
		}
	}
	@Test public disposalAndTopologyAfterFailure() {
		const g = new Graph();
		const s = g.source(0);
		let fail = false;
		const leaf = g.computed([s], (v) => {
			if (fail) error("bad");
			return v[0];
		});
		fail = true;
		const [ok] = pcall(() => g.set(s, 1));
		Assert.equal(ok, false);
		g.disposeNode(leaf);
		const other = g.computed([s], (v) => v[0]);
		g.set(s, 1);
		Assert.equal(other.value, 1);
		const child = g.computed([other], (v) => v[0]);
		g.set(s, 2);
		Assert.equal(child.value, 2);
		g.disposeNode(child);
		g.disposeNode(other);
		g.disposeNode(s);
		g.dispose();
	}
	@Test public batchedFailureRetry() {
		const g = new Graph();
		const s = g.source(0);
		let fail = false;
		const seen: number[] = [];
		const leaf = g.computed(
			[s],
			(v) => v[0],
			(v) => {
				seen.push(v as number);
				if (fail) error("bad");
			},
		);
		fail = true;
		const [ok] = pcall(() => g.transaction(() => g.set(s, 1)));
		Assert.equal(ok, false);
		fail = false;
		g.set(s, 1);
		Assert.equal(leaf.value, 1);
		Assert.equal(seen.join(","), "0,1,1");
		g.dispose();
	}
	@Test public failedLeafSinkSurvivesAddingAndRemovingSibling() {
		const g = new Graph();
		const s = g.source(0);
		let fail = false;
		const seen: number[] = [];
		const leaf = g.computed(
			[s],
			(v) => v[0],
			(v) => {
				seen.push(v as number);
				if (fail) error("sink");
			},
		);
		fail = true;
		const [ok] = pcall(() => g.set(s, 1));
		Assert.equal(ok, false);
		const sibling = g.computed([s], (v) => v[0]);
		fail = false;
		g.set(s, 1);
		Assert.equal(seen.join(","), "0,1,1");
		Assert.equal(sibling.value, 1);
		g.disposeNode(sibling);
		g.set(s, 2);
		Assert.equal(leaf.value, 2);
		Assert.equal(seen.join(","), "0,1,1,2");
		g.dispose();
	}
}
export = LeafEdgeTests;
