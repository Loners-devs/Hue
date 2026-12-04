// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import createSignal from "./nodes/createSignal";
import Graph from "./graph";

class createSignalTests {
    @Test
    public stagesWritesUntilFlush() {
        const [value, setValue] = createSignal(0);

        setValue(1);
        Assert.equal(value(), 0);
        Graph.flush();
        Assert.equal(value(), 1);
    }
}

export = createSignalTests;
