// Packages
import { Assert, DisplayName, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal } from "./";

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
}

export = createSignalTests;
