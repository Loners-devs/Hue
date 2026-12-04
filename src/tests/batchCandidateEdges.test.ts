import { Assert, Test } from "@rbxts/lunit";
import { Graph, type Node } from "../reactive/graph";

class BatchCandidateEdgesTests {
	@Test public batchedCallbacksObserveScheduledLeaves() {
		const g = new Graph();
		const source = g.source(0);
		let leaf: Node | undefined;
		let observed = false;
		leaf = g.computed([source], (v) => {
			if (leaf !== undefined) observed = leaf.scheduled;
			return v[0];
		});
		g.transaction(() => g.set(source, 1));
		Assert.equal(observed, true);
		Assert.equal(leaf.scheduled, false);
		g.dispose();
	}

	@Test public laterCalculationFailureRetriesWithoutRedeliveringEarlierLeaf() {
		const g = new Graph();
		const source = g.source(0);
		const events: string[] = [];
		let fail = true;
		g.computed([source], (v) => v[0], (v) => events.push(`a${v}`));
		g.computed([source], (v) => {
			if (v[0] === 1 && fail) { fail = false; error("calculate"); }
			return v[0];
		}, (v) => events.push(`b${v}`));
		const [ok] = pcall(() => g.transaction(() => g.set(source, 1)));
		Assert.equal(ok, false);
		g.set(source, 1);
		Assert.equal(events.join(","), "a0,b0,a1,b1");
		g.dispose();
	}

	@Test public failedSinkIsSupersededBeforeSiblingDelivery() {
		const g = new Graph();
		const source = g.source(0);
		const events: string[] = [];
		let fail = true;
		g.computed([source], (v) => v[0], (v) => {
			if (v !== 0) {
				events.push(`a${v}`);
				if (fail) { fail = false; error("sink"); }
			}
		});
		g.computed([source], (v) => v[0], (v) => { if (v !== 0) events.push(`b${v}`); });
		const [ok] = pcall(() => g.transaction(() => g.set(source, 1)));
		Assert.equal(ok, false);
		g.set(source, 2);
		Assert.equal(events.join(","), "a1,a2,b2");
		g.dispose();
	}

	@Test public callbackErrorFlushesAndNestedTransactionsRemainUsable() {
		const g = new Graph();
		const source = g.source(0);
		const events: number[] = [];
		let rejected = false;
		g.computed([source], (v) => v[0], (v) => {
			events.push(v as number);
			if (v === 1) {
				const [writeOk] = pcall(() => g.set(source, 2));
				const [disposeOk] = pcall(() => g.dispose());
				rejected = !writeOk && !disposeOk;
			}
		});
		const [ok] = pcall(() => g.transaction(() => { g.set(source, 1); error("callback"); }));
		Assert.equal(ok, false);
		Assert.equal(rejected, true);
		g.transaction(() => g.transaction(() => g.set(source, 3)));
		Assert.equal(events.join(","), "0,1,3");
		g.dispose();
	}
}
export = BatchCandidateEdgesTests;
