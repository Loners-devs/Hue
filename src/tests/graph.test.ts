import { Assert, Test } from "@rbxts/lunit";
import Graph from "../reactive/graph";

class GraphTests {
    @Test
    public tracksAndNotifiesAnObserverOncePerFlush() {
        const source = Graph.createNode("source");
        const observer = Graph.createNode("observer");
        let calls = 0;
        observer.callback = () => { calls++; };
        Graph.run(observer, () => Graph.track(source));
        Graph.notify(source);
        Graph.notify(source);
        Assert.equal(calls, 0);
        Graph.flush();
        Assert.equal(calls, 1);
        Graph.dispose(observer);
        Graph.notify(source);
        Graph.flush();
        Assert.equal(calls, 1);
    }

    @Test
    public restoresTheActiveNodeAfterAnError() {
        const outer = Graph.createNode();
        const inner = Graph.createNode();
        Graph.run(outer, () => {
            const [ok] = pcall(() => Graph.run(inner, (): void => { error("expected"); }));
            Assert.equal(ok, false);
            Assert.equal(Graph.activeNode, outer);
        });
        Assert.equal(Graph.activeNode, undefined);
    }
}
export = GraphTests;
