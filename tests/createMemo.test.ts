// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createMemo } from "./";

class createMemoTests {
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
}

export = createMemoTests;
