// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createMemo } from "./";

class createSignalTests {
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
}

export = createSignalTests;
