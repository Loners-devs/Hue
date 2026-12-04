import { Assert, Test } from "@rbxts/lunit";
import { Graph } from "../reactive/graph";

class DeepPropagationTests {
	@Test public depthFirstDiamondOrder() {
		const g = new Graph(); const root = g.source(0); const events: string[] = [];
		const a = g.computed([root], v => { events.push(`calc-a:${v[0]}`); return (v[0] as number) + 1; }, v => events.push(`sink-a:${v}`));
		const b = g.computed([root], v => { events.push(`calc-b:${v[0]}`); return (v[0] as number) * 10; }, v => events.push(`sink-b:${v}`));
		const c = g.computed([a,b], v => { events.push(`calc-c:${v[0]}:${v[1]}`); return (v[0] as number) + (v[1] as number); }, v => events.push(`sink-c:${v}`));
		g.computed([c], v => { events.push(`calc-d:${v[0]}`); return v[0]; }, v => events.push(`sink-d:${v}`));
		events.clear(); g.set(root, 1);
		Assert.equal(events.join(","), "calc-a:1,sink-a:2,calc-c:2:0,sink-c:2,calc-d:2,sink-d:2,calc-b:1,sink-b:10,calc-c:2:10,sink-c:12,calc-d:12,sink-d:12");
		g.dispose();
	}

	@Test public depthFirstDiamondOrderAfterLongChain() {
		const g = new Graph(); const root = g.source(0); let parent = root; const events: string[] = [];
		for (let i = 0; i < 100; i++) parent = g.computed([parent], v => v[0]);
		const a = g.computed([parent], v => (v[0] as number) + 1, v => events.push(`a:${v}`));
		const b = g.computed([parent], v => (v[0] as number) * 10, v => events.push(`b:${v}`));
		const c = g.computed([a, b], v => (v[0] as number) + (v[1] as number), v => events.push(`c:${v}`));
		g.computed([c], v => v[0], v => events.push(`d:${v}`));
		events.clear(); g.set(root, 1);
		Assert.equal(events.join(","), "a:2,c:2,d:2,b:10,c:12,d:12");
		g.dispose();
	}

	@Test public deepSinkFailureRetries() {
		const g = new Graph(); const root = g.source(0); let node = root; let fail = false; const seen: number[] = [];
		for (let i = 0; i < 100; i++) node = g.computed([node], v => v[0]);
		const last = g.computed([node], v => v[0], v => { seen.push(v as number); if (fail) error("sink failure"); });
		fail = true; const [ok] = pcall(() => g.set(root, 1)); Assert.equal(ok, false);
		fail = false; g.set(root, 1); Assert.equal(last.value, 1); Assert.equal(seen.join(","), "0,1,1"); g.dispose();
	}

}
export = DeepPropagationTests;
