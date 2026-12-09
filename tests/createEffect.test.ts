// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createEffect } from "./";

class createEffectTests {
    @Test
    public recomputeOnSignalChange() {
        const [price, setPrice] = createSignal(100);
        const [discount, setDiscount] = createSignal(price() * 0.5);

        Hue.root(() => {
            createEffect(price, (current) => {
                setDiscount(current * 0.5);
            });
        });

        Assert.equal(discount(), 50);
        setPrice(50);
        Hue.flush();

        Assert.equal(discount(), 25);
    }
}

export = createEffectTests;
