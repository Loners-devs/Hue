// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createMemo from "../reactive/createMemo";
import createSignal from "../reactive/createSignal";
import root from "../scope";

class GraphScheduling {
    @Test
    public drainsCascadedApplyWritesBeforeReturning() {
        const [source, setSource] = createSignal(0);
        const [middle, setMiddle] = createSignal(0);
        const [target, setTarget] = createSignal(0);

        const dispose = root(() => {
            createEffect(source, (value) => {
                setMiddle(value + 1);
            });
            createEffect(middle, (value) => {
                setTarget(value + 1);
            });
        });

        try {
            setSource(5);
            Graph.flush();

            Assert.equal(middle(), 6);
            Assert.equal(target(), 7);
        } finally {
            dispose();
        }
    }

    @Test
    public settlesDerivedChainsBeforeEffects() {
        const [count, setCount] = createSignal(1);
        const values = new Array<number>();
        const dispose = root(() => {
            const plusOne = createMemo(() => count() + 1);
            const doubled = createMemo(() => plusOne() * 2);
            createEffect(doubled, (value) => {
                values.push(value);
            });

            Assert.equal(plusOne(), 2);
            Assert.equal(doubled(), 4);
        });

        try {
            setCount(3);
            Assert.equal(values.join(","), "4");
            Graph.flush();
            Assert.equal(values.join(","), "4,8");
        } finally {
            dispose();
        }
    }

    @Test
    public settlesDiamondDependenciesOnlyOnce() {
        const [count, setCount] = createSignal(1);
        let combinedCalculations = 0;
        let applications = 0;
        let latest = "";

        const dispose = root(() => {
            const plusOne = createMemo(() => count() + 1);
            const doubled = createMemo(() => count() * 2);
            const combined = createMemo(() => {
                combinedCalculations++;
                return `${plusOne()}:${doubled()}`;
            });

            createEffect(combined, (value) => {
                applications++;
                latest = value;
            });
        });

        try {
            setCount(3);
            Graph.flush();

            Assert.equal(latest, "4:6");
            Assert.equal(combinedCalculations, 2);
            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }

    @Test
    public disposingOneObserverDoesNotCancelItsSiblings() {
        const [count, setCount] = createSignal(0);
        let firstApplications = 0;
        let secondApplications = 0;

        const disposeFirst = root(() => {
            createEffect(count, () => {
                firstApplications++;
            });
        });
        const disposeSecond = root(() => {
            createEffect(count, () => {
                secondApplications++;
            });
        });

        try {
            setCount(1);
            disposeFirst();
            Graph.flush();

            Assert.equal(firstApplications, 1);
            Assert.equal(secondApplications, 2);
        } finally {
            disposeSecond();
        }
    }

    @Test
    public automaticallyFlushesStagedWritesAfterTheCurrentTask() {
        const [count, setCount] = createSignal(0);
        const values = new Array<number>();
        const dispose = root(() => {
            const doubled = createMemo(() => count() * 2);
            createEffect(doubled, (value) => {
                values.push(value);
            });
        });

        try {
            setCount(1);
            setCount(2);

            Assert.equal(count(), 0);
            Assert.equal(values.join(","), "0");

            task.wait();

            Assert.equal(count(), 2);
            Assert.equal(values.join(","), "0,4");
        } finally {
            dispose();
        }
    }

    @Test
    public doesNotApplyEffectsTwiceWhenManuallyFlushedBeforeTheDeferredFlush() {
        const [count, setCount] = createSignal(0);
        let applications = 0;
        const dispose = root(() => {
            createEffect(count, () => {
                applications++;
            });
        });

        try {
            setCount(1);
            Graph.flush();
            Assert.equal(applications, 2);

            task.wait();
            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }
}

export = GraphScheduling;
