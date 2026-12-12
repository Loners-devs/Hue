// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createEffect } from "../../src";

class Effect {
    @Test
    public recomputeOnSignalChange() {
        const [price, setPrice] = createSignal(100);
        const [discount, setDiscount] = createSignal(price() * 0.5);

        Hue.createRoot(() => {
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

export = Effect;
