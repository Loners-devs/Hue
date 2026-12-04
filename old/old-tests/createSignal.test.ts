// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createMemo from "../reactive/createMemo";
import createSignal from "../reactive/createSignal";
import root from "../scope";

class CreateSignal {
    @Test
    public functionFormRejectsWritesInsideItsCalculation() {
        const [, setTarget] = createSignal(0);

        const [succeeded] = pcall(() =>
            root(() => {
                createSignal(() => {
                    setTarget(1);
                    return 1;
                });
            }),
        );

        Assert.equal(succeeded, false);
    }

    @Test
    public functionFormCreatesAWritableDerivedSignal() {
        const [source, setSource] = createSignal(1);
        let doubled!: Hue.Signal.Getter<number>;

        const dispose = root(() => {
            [doubled] = createSignal(() => source() * 2);
        });

        try {
            Assert.equal(doubled(), 2);

            setSource(3);
            Graph.flush();
            Assert.equal(doubled(), 6);
        } finally {
            dispose();
        }
    }

    @Test
    public functionFormStagesExplicitWritesAndNotifiesObservers() {
        const [source] = createSignal(1);
        const values = new Array<number>();
        let derived!: Hue.Signal.Getter<number>;
        let setDerived!: Hue.Signal.Setter<number>;

        const dispose = root(() => {
            [derived, setDerived] = createSignal(() => source() * 2) as unknown as Hue.Signal.Object<number>;
            createEffect(derived, (value) => {
                values.push(value);
            });
        });

        try {
            setDerived(10);
            Assert.equal(derived(), 2);

            Graph.flush();
            Assert.equal(derived(), 10);
            Assert.equal(values.join(","), "2,10");
        } finally {
            dispose();
        }
    }

    @Test
    public functionFormRecalculatesAfterAnExplicitWrite() {
        const [source, setSource] = createSignal(1);
        let derived!: Hue.Signal.Getter<number>;
        let setDerived!: Hue.Signal.Setter<number>;

        const dispose = root(() => {
            [derived, setDerived] = createSignal(() => source() * 2) as unknown as Hue.Signal.Object<number>;
        });

        try {
            setDerived(10);
            Graph.flush();
            Assert.equal(derived(), 10);

            setSource(3);
            Graph.flush();
            Assert.equal(derived(), 6);
        } finally {
            dispose();
        }
    }

    @Test
    public functionFormSettlesSimultaneousSourceAndExplicitWrites() {
        const [source, setSource] = createSignal(1);
        const values = new Array<number>();
        let setDerived!: Hue.Signal.Setter<number>;

        const dispose = root(() => {
            const [derived, writeDerived] = createSignal(() => source() * 2) as unknown as Hue.Signal.Object<number>;
            setDerived = writeDerived;
            createEffect(derived, (value) => {
                values.push(value);
            });
        });

        try {
            setDerived(10);
            setSource(3);
            Graph.flush();

            Assert.equal(values.join(","), "2,6");
        } finally {
            dispose();
        }
    }

    @Test
    public functionFormComposesUpdaterWritesAgainstItsPendingValue() {
        const [source] = createSignal(1);
        let derived!: Hue.Signal.Getter<number>;
        let setDerived!: Hue.Signal.Setter<number>;

        const dispose = root(() => {
            [derived, setDerived] = createSignal(() => source() * 2);
        });

        try {
            setDerived((value) => value + 1);
            setDerived((value) => value * 3);

            Assert.equal(derived(), 2);
            Graph.flush();
            Assert.equal(derived(), 9);
        } finally {
            dispose();
        }
    }

    @Test
    public functionFormStopsRecalculatingWhenItsOwnerIsDisposed() {
        const [source, setSource] = createSignal(1);
        let calculations = 0;
        const dispose = root(() => {
            createSignal(() => {
                calculations++;
                return source() * 2;
            });
        });

        dispose();
        setSource(2);
        Graph.flush();

        Assert.equal(calculations, 1);
    }

    @Test
    public rejectedWritesDoNotChangeThePendingValue() {
        const [count, setCount] = createSignal(0);

        pcall(() =>
            root(() => {
                createMemo(() => {
                    setCount(10);
                    return 0;
                });
            }),
        );

        setCount((value) => value + 1);
        Graph.flush();

        Assert.equal(count(), 1);
    }

    @Test
    public stagesWritesUntilFlush() {
        const [count, setCount] = createSignal(0);

        setCount(1);
        Assert.equal(count(), 0);

        Graph.flush();
        Assert.equal(count(), 1);
    }

    @Test
    public composesUpdaterFunctionsAgainstThePendingValue() {
        const [count, setCount] = createSignal(2);

        setCount((value) => value + 1);
        setCount((value) => value * 3);

        Assert.equal(count(), 2);
        Graph.flush();
        Assert.equal(count(), 9);
    }

    @Test
    public skipsPropagationWhenTheFinalWriteEqualsTheCommittedValue() {
        const [count, setCount] = createSignal(0);
        let applications = 0;
        const dispose = root(() => {
            createEffect(count, () => {
                applications++;
            });
        });

        try {
            setCount(1);
            setCount(0);
            Graph.flush();
            Assert.equal(applications, 1);
        } finally {
            dispose();
        }
    }
}

export = CreateSignal;
