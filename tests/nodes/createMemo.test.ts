// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createMemo } from "../../src";

class Memo {
    @Test
    public recomputeOnSignalChange() {
        const [price, setPrice] = createSignal(100, { name: "price" });
        const [discount, setDiscount] = createSignal(0.5, { name: "discount" });

        Hue.createRoot(() => {
            const discountPrice = createMemo(() => price() * discount());

            Assert.equal(discountPrice(), 50);
            setPrice(50);
            Hue.flush();

            Assert.equal(discountPrice(), 25);
            setDiscount(0.75);
            setPrice(100);
            Hue.flush();

            Assert.equal(discountPrice(), 75);
        });
    }
}

export = Memo;
