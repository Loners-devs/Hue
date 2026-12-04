// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createSignal from "../reactive/createSignal";
import root from "../scope";

class CreateEffect {
    @Test
    public deferSkipsInitialApplyButTracksTheCompute() {
        const [count, setCount] = createSignal(0);
        const calls = new Array<string>();
        const dispose = root(() => {
            createEffect(
                count,
                (value, previous) => {
                    calls.push(`${value}:${previous ?? "none"}`);
                },
                { defer: true },
            );
        });

        try {
            Assert.equal(calls.size(), 0);

            setCount(1);
            Graph.flush();
            Assert.equal(calls.join(","), "1:0");
        } finally {
            dispose();
        }
    }

    @Test
    public passesThePreviousComputedValueToApply() {
        const [count, setCount] = createSignal(1);
        const calls = new Array<string>();
        const dispose = root(() => {
            createEffect(count, (value, previous) => {
                calls.push(`${value}:${previous ?? "none"}`);
            });
        });

        try {
            setCount(2);
            Graph.flush();
            setCount(3);
            Graph.flush();

            Assert.equal(calls.join(","), "1:none,2:1,3:2");
        } finally {
            dispose();
        }
    }

    @Test
    public passesThePreviousComputedValueToCompute() {
        const [count, setCount] = createSignal(1);
        const previousValues = new Array<string>();
        const dispose = root(() => {
            createEffect(
                (previous) => {
                    previousValues.push(previous === undefined ? "none" : tostring(previous));
                    return count();
                },
                () => {},
            );
        });

        try {
            setCount(2);
            Graph.flush();
            setCount(3);
            Graph.flush();

            Assert.equal(previousValues.join(","), "none,1,2");
        } finally {
            dispose();
        }
    }

    @Test
    public rejectsWritesInsideTheComputeFunction() {
        const [, setCount] = createSignal(0);

        const [succeeded] = pcall(() =>
            root(() => {
                createEffect(
                    () => {
                        setCount(1);
                        return 1;
                    },
                    () => {},
                );
            }),
        );

        Assert.equal(succeeded, false);
    }

    @Test
    public allowsWritesInsideTheApplyFunction() {
        const [source, setSource] = createSignal(0);
        const [target, setTarget] = createSignal(0);
        const dispose = root(() => {
            createEffect(source, (value) => {
                setTarget(value);
            });
        });

        try {
            setSource(1);
            Graph.flush();

            Assert.equal(target(), 1);
        } finally {
            dispose();
        }
    }

    @Test
    public doesNotTrackReactiveReadsFromTheApplyFunction() {
        const [source, setSource] = createSignal(0);
        const [ignored, setIgnored] = createSignal(0);
        let applications = 0;
        const dispose = root(() => {
            createEffect(source, () => {
                ignored();
                applications++;
            });
        });

        try {
            setIgnored(1);
            Graph.flush();
            Assert.equal(applications, 1);

            setSource(1);
            Graph.flush();
            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }

    @Test
    public cleansUpBeforeReapplyingAndWhenDisposed() {
        const [count, setCount] = createSignal(0);
        const calls = new Array<string>();
        const dispose = root(() => {
            createEffect(count, (value) => {
                calls.push(`apply ${value}`);
                return () => calls.push(`cleanup ${value}`);
            });
        });

        setCount(1);
        Graph.flush();
        dispose();

        Assert.equal(calls.join(","), "apply 0,cleanup 0,apply 1,cleanup 1");
    }

    @Test
    public reappliesWhenTheComputeResultIsEqual() {
        const [count, setCount] = createSignal(1);
        let applications = 0;
        const dispose = root(() => {
            createEffect(
                () => count() % 2,
                () => {
                    applications++;
                },
            );
        });

        try {
            setCount(3);
            Graph.flush();

            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }

    @Test
    public cancelsPendingAndFutureApplicationsWhenDisposed() {
        const [count, setCount] = createSignal(0);
        let applications = 0;
        let cleanups = 0;
        const dispose = root(() => {
            createEffect(count, () => {
                applications++;
                return () => {
                    cleanups++;
                };
            });
        });

        setCount(1);
        dispose();
        dispose();
        Graph.flush();

        setCount(2);
        Graph.flush();

        Assert.equal(applications, 1);
        Assert.equal(cleanups, 1);
    }
}

export = CreateEffect;
