// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createSignal from "../reactive/createSignal";
import root from "../scope";

class Untrack {
    @Test
    public excludesReadsFromTheCurrentDependencyList() {
        const [count, setCount] = createSignal(0);
        const [name, setName] = createSignal("Alex");
        const values = new Array<string>();
        const dispose = root(() => {
            createEffect(
                () => `${count()}:${Graph.untrack(name)}`,
                (value) => {
                    values.push(value);
                },
            );
        });

        try {
            setName("Jamie");
            Graph.flush();
            Assert.equal(values.join(","), "0:Alex");

            setCount(1);
            Graph.flush();
            Assert.equal(values.join(","), "0:Alex,1:Jamie");
        } finally {
            dispose();
        }
    }

    @Test
    public restoresTrackingAfterAnUntrackedCallbackThrows() {
        const [count, setCount] = createSignal(0);
        const values = new Array<number>();
        const dispose = root(() => {
            createEffect(
                () => {
                    const [success] = pcall(() =>
                        Graph.untrack<void>(() => {
                            error("expected failure");
                        }),
                    );
                    Assert.equal(success, false);
                    return count();
                },
                (value) => {
                    values.push(value);
                },
            );
        });

        try {
            setCount(1);
            Graph.flush();
            Assert.equal(values.join(","), "0,1");
        } finally {
            dispose();
        }
    }
}

export = Untrack;
