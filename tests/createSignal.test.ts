// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createMemo } from "./";
import Graph from "./graph";

class createSignalTests {
    @Test
    public queuesRepeatedWritesOncePerFlush() {
        const [health, setHealth] = createSignal(100);
        setHealth(90);
        setHealth(80);
        setHealth(70);

        // The final value alone can't reveal duplicate queue entries.
        const pendingCount = Graph["queued"].size();
        const beforeFlush = health();
        Hue.flush();
        Assert.equal(beforeFlush, 100);
        Assert.equal(health(), 70);
        Assert.equal(Graph["queued"].size(), 0);
        Assert.equal(pendingCount, 1);

        setHealth(60);
        Hue.flush();
        Assert.equal(health(), 60);
    }

    @Test
    public pendChangesUntilFlush() {
        const [value, setValue] = createSignal(0);

        setValue(1);
        Assert.equal(value(), 0);
        Hue.flush();
        Assert.equal(value(), 1);
    }
    @Test
    public deriveSignal() {
        const [price, setPrice] = createSignal(100);

        Hue.root(() => {
            const [discountPrice, setDiscountPrice] = createSignal(() => {
                const value = price();
                return value * (value >= 100 ? 0.5 : 0.75);
            });

            Assert.equal(discountPrice(), 50);

            setPrice(50);
            Hue.flush();

            Assert.equal(discountPrice(), 37.5);

            setDiscountPrice(100);
            Hue.flush();

            Assert.equal(discountPrice(), 100);
        });
    }
    @Test
    public memoizesDerivedSignalReads() {
        Hue.root(() => {
            const [price, setPrice] = createSignal(100);
            let derivationRuns = 0;

            const [halfPrice] = createSignal(() => {
                derivationRuns++;
                return price() / 2;
            });

            Assert.equal(derivationRuns, 1);
            Assert.equal(halfPrice(), 50);
            Assert.equal(halfPrice(), 50);
            Assert.equal(derivationRuns, 1);

            setPrice(50);
            Assert.equal(halfPrice(), 50);
            Assert.equal(derivationRuns, 1);

            Hue.flush();

            Assert.equal(derivationRuns, 2);
            Assert.equal(halfPrice(), 25);
            Assert.equal(halfPrice(), 25);
            Assert.equal(derivationRuns, 2);
        });
    }
    @Test
    public unObservedRunsOnUnObserved() {
        let unObservedRan = false;

        const [price] = createSignal(10, {
            unobserved: () => (unObservedRan = true),
        });

        const dispose = Hue.root(() => {
            createMemo(() => price() / 2);
        });

        dispose();

        Assert.equal(unObservedRan, true);
    }
}

export = createSignalTests;
