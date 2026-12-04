// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createSignal from "../reactive/createSignal";

class CreateSignal {
    @Test
    public stagesWritesUntilFlush() {
        const [count, setCount] = createSignal(0);

        setCount(1);
        Assert.equal(count(), 0);

        Graph.flush();
        Assert.equal(count(), 1);
    }
}

export = CreateSignal;
