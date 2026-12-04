// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createMemo from "../reactive/createMemo";
import createSignal from "../reactive/createSignal";
import root from "../scope";

class CreateMemo {
    @Test
    public supportsACustomEqualityComparator() {
        const [count, setCount] = createSignal(1);
        let applications = 0;
        const dispose = root(() => {
            const grouped = createMemo(() => ({ group: math.floor(count() / 10) }), {
                equals: (previous, current) => previous.group === current.group,
            });

            createEffect(grouped, () => {
                applications++;
            });
        });

        try {
            setCount(2);
            Graph.flush();
            Assert.equal(applications, 1);

            setCount(10);
            Graph.flush();
            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }

    @Test
    public customEqualityReplacesTheDefaultComparison() {
        const [count, setCount] = createSignal(0);
        let applications = 0;
        const dispose = root(() => {
            const alwaysChanged = createMemo(
                () => {
                    count();
                    return 1;
                },
                { equals: () => false },
            );

            createEffect(alwaysChanged, () => {
                applications++;
            });
        });

        try {
            setCount(1);
            Graph.flush();
            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }

    @Test
    public rejectsWritesInsideTheCalculation() {
        const [, setCount] = createSignal(0);

        const [succeeded] = pcall(() => {
            const dispose = root(() => {
                createMemo(() => {
                    setCount(1);
                    return 1;
                });
            });

            dispose();
        });

        Assert.equal(succeeded, false);
    }

    @Test
    public cachesReadsBetweenChanges() {
        const [count, setCount] = createSignal(1);
        let calculations = 0;
        const dispose = root(() => {
            const doubled = createMemo(() => {
                calculations++;
                return count() * 2;
            });

            Assert.equal(doubled(), 2);
            Assert.equal(doubled(), 2);
            Assert.equal(calculations, 1);

            setCount(2);
            Graph.flush();
            Assert.equal(doubled(), 4);
            Assert.equal(calculations, 2);
        });
        dispose();
    }

    @Test
    public doesNotNotifyEffectsWhenItsResultIsUnchanged() {
        const [count, setCount] = createSignal(1);
        let applications = 0;
        const dispose = root(() => {
            const odd = createMemo(() => count() % 2 === 1);
            createEffect(odd, () => {
                applications++;
            });
        });

        try {
            setCount(3);
            Graph.flush();
            Assert.equal(applications, 1);

            setCount(4);
            Graph.flush();
            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }

    @Test
    public replacesConditionalDependenciesWhenTheSelectedBranchChanges() {
        const [useFirst, setUseFirst] = createSignal(true);
        const [first, setFirst] = createSignal(1);
        const [second, setSecond] = createSignal(10);
        let calculations = 0;
        const dispose = root(() => {
            const selected = createMemo(() => {
                calculations++;
                return useFirst() ? first() : second();
            });

            Assert.equal(selected(), 1);
            Assert.equal(calculations, 1);

            setFirst(2);
            Graph.flush();
            Assert.equal(selected(), 2);
            Assert.equal(calculations, 2);

            setUseFirst(false);
            Graph.flush();
            Assert.equal(selected(), 10);
            Assert.equal(calculations, 3);

            setFirst(3);
            Graph.flush();
            Assert.equal(selected(), 10);
            Assert.equal(calculations, 3);

            setSecond(11);
            Graph.flush();
            Assert.equal(selected(), 11);
            Assert.equal(calculations, 4);
        });
        dispose();
    }

    @Test
    public evaluatesOnlyTheFinalBranchWhenSeveralSourcesChangeTogether() {
        const [useFirst, setUseFirst] = createSignal(true);
        const [first, setFirst] = createSignal(1);
        const [second, setSecond] = createSignal(10);
        let calculations = 0;
        const dispose = root(() => {
            const selected = createMemo(() => {
                calculations++;
                return useFirst() ? first() : second();
            });

            setFirst(2);
            setSecond(20);
            setUseFirst(false);
            Graph.flush();

            Assert.equal(selected(), 20);
            Assert.equal(calculations, 2);
        });
        dispose();
    }

    @Test
    public doesNotRecalculateAfterItsOwnerIsDisposed() {
        const [count, setCount] = createSignal(1);
        let calculations = 0;
        const dispose = root(() => {
            createMemo(() => {
                calculations++;
                return count() * 2;
            });
        });

        setCount(2);
        dispose();
        Graph.flush();

        Assert.equal(calculations, 1);

        setCount(3);
        Graph.flush();
        Assert.equal(calculations, 1);
    }
}

export = CreateMemo;
