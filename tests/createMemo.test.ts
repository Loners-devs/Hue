// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createMemo } from "./";

class createMemoTests {
    @Test
    public propagatesOnlyWhenMemoOutputChanges() {
        const [health, setHealth] = createSignal(95);
        let lowHealthRuns = 0;
        let labelRuns = 0;

        Hue.root(() => {
            const lowHealth = createMemo(() => {
                lowHealthRuns++;
                return health() < 20;
            });
            const label = createMemo(() => {
                labelRuns++;
                return lowHealth() ? "Low" : "OK";
            });

            Assert.equal(label(), "OK");
            Assert.equal(lowHealthRuns, 1);
            Assert.equal(labelRuns, 1);

            setHealth(94);
            Hue.flush();
            Assert.equal(label(), "OK");
            Assert.equal(lowHealthRuns, 2);
            Assert.equal(labelRuns, 1);

            setHealth(19);
            Hue.flush();
            Assert.equal(label(), "Low");
            Assert.equal(lowHealthRuns, 3);
            Assert.equal(labelRuns, 2);
        });
    }

    @Test
    public updateDeriveValueOnChildFlush() {
        const [price, setPrice] = createSignal(100);

        Hue.root(() => {
            const halfPrice = createMemo(() => price() / 2);

            Assert.equal(halfPrice(), 50);

            setPrice(50);
            Hue.flush();

            Assert.equal(halfPrice(), 25);
        });
    }
    @Test
    public updatesAChainOfDerivedValues() {
        const [price, setPrice] = createSignal(100);

        Hue.root(() => {
            const halfPrice = createMemo(() => price() / 2);
            const quarterPrice = createMemo(() => halfPrice() / 2);
            const eighthPrice = createMemo(() => quarterPrice() / 2);

            Assert.equal(halfPrice(), 50);
            Assert.equal(quarterPrice(), 25);
            Assert.equal(eighthPrice(), 12.5);

            setPrice(200);
            Hue.flush();

            Assert.equal(halfPrice(), 100);
            Assert.equal(quarterPrice(), 50);
            Assert.equal(eighthPrice(), 25);
        });
    }
    @Test
    public recomputesEachMemoOnce() {
        const [value, setValue] = createSignal(8);

        let firstRuns = 0;
        let secondRuns = 0;

        Hue.root(() => {
            const first = createMemo(() => {
                firstRuns++;
                return value() / 2;
            });

            const second = createMemo(() => {
                secondRuns++;
                return first() / 2;
            });

            Assert.equal(second(), 2);
            Assert.equal(firstRuns, 1);
            Assert.equal(secondRuns, 1);

            setValue(16);
            Hue.flush();

            Assert.equal(second(), 4);
            Assert.equal(firstRuns, 2);
            Assert.equal(secondRuns, 2);
        });
    }
    @Test
    public unObservedRunsOnUnObserved() {
        let unObservedRan = false;

        const [price] = createSignal(10);
        const [discount] = createSignal(0.9);

        Hue.root(() => {
            const discountPrice = createMemo(() => price() * discount(), { unobserved: () => (unObservedRan = true) });

            const dispose = Hue.root(() => {
                createMemo(() => discountPrice() / 2);
            });

            dispose();
        });

        Assert.equal(unObservedRan, true);
    }
}

export = createMemoTests;
