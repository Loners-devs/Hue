// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createSignal from "../reactive/createSignal";
import onSettled from "../reactive/onSettled";
import root, { createCleanup } from "../scope";

class OnSettled {
    @Test
    public runsOnceAfterTheGraphSettlesAndCleansUpWithItsOwner() {
        let calls = 0;
        let cleaned = false;
        const dispose = root(() => {
            onSettled(() => {
                calls++;
                return () => {
                    cleaned = true;
                };
            });

            Assert.equal(calls, 0);
        });

        Graph.flush();
        Assert.equal(calls, 1);
        Assert.equal(cleaned, false);

        dispose();
        Assert.equal(cleaned, true);
    }

    @Test
    public cancelsPendingWorkWhenItsOwnerIsDisposed() {
        let calls = 0;
        const dispose = root(() => {
            onSettled(() => {
                calls++;
            });
        });

        dispose();
        Graph.flush();

        Assert.equal(calls, 0);
    }

    @Test
    public automaticallyRunsAfterTheCurrentTask() {
        task.wait();

        let calls = 0;
        const dispose = root(() => {
            onSettled(() => {
                calls++;
            });
        });

        try {
            Assert.equal(calls, 0);
            task.wait();
            Assert.equal(calls, 1);
        } finally {
            dispose();
        }
    }

    @Test
    public settlesCallbackWritesBeforeFlushReturns() {
        const [value, setValue] = createSignal(0);
        const order = new Array<string>();
        const dispose = root(() => {
            createEffect(value, (current) => {
                order.push(`effect:${current}`);
            });

            onSettled(() => {
                order.push("settled:first");
                setValue(1);
            });
        });

        try {
            Graph.flush();
            Assert.equal(order.join(","), "effect:0,settled:first,effect:1");
        } finally {
            dispose();
        }
    }

    @Test
    public runsWithItsCapturedOwner() {
        let nestedCleaned = false;
        const dispose = root(() => {
            onSettled(() => {
                createCleanup(() => {
                    nestedCleaned = true;
                });
            });
        });

        Graph.flush();
        Assert.equal(nestedCleaned, false);

        dispose();
        Assert.equal(nestedCleaned, true);
    }

    @Test
    public doesNotTrackSignalsReadByTheCallback() {
        const [value, setValue] = createSignal(0);
        let calls = 0;
        const dispose = root(() => {
            onSettled(() => {
                value();
                calls++;
            });
        });

        try {
            Graph.flush();
            Assert.equal(calls, 1);

            setValue(1);
            Graph.flush();
            Assert.equal(calls, 1);
        } finally {
            dispose();
        }
    }
}

export = OnSettled;
