import { Assert, Test } from "@rbxts/lunit";
import { Graph } from "../reactive/graph";
import { bind, observeBinding } from "../renderer/binding";
import root from "../scope";

class UIBindingTests {
    @Test public bindingUpdatesAndStopsOnRootCleanup() {
        const graph = new Graph();
        const source = graph.source(1);
        const values: number[] = [];
        const dispose = root(() => observeBinding(bind(source), value => values.push(value as number)));
        Assert.equal(values.join(","), "1");
        graph.set(source, 2);
        Assert.equal(values.join(","), "1,2");
        dispose();
        dispose();
        graph.set(source, 3);
        Assert.equal(values.join(","), "1,2");
        graph.disposeNode(source);
        graph.dispose();
    }
}
export = UIBindingTests;
