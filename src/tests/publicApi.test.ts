import { Assert, Test } from "@rbxts/lunit";
import { Graph } from "../index";

class PublicApiTests {
    @Test
    public graphExportPropagatesExplicitParents() {
        const graph = new Graph();
        const source = graph.source(2);
        const computed = graph.computed([source], (values) => (values[0] as number) * 3);
        graph.set(source, 4);
        Assert.equal(computed.value, 12);
        graph.dispose();
    }
}
export = PublicApiTests;
