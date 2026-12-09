// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal } from "./";

class createSignalTests {
    @Test
    public staticSetter() {
        const [price, setPrice] = createSignal(10);

        Assert.equal(price(), 10);
        setPrice(100);
        Hue.flush();

        Assert.equal(price(), 100);
    }
    @Test
    public derivedSetter() {
        const [price, setPrice] = createSignal(100);
        const [discount, setDiscount] = createSignal(() => price() * 0.5);

        Assert.equal(discount(), 50);
        setDiscount(100);

        Assert.equal(price(), 100);
        setPrice(50);
        Hue.flush();

        Assert.equal(discount(), 25);
    }
}

export = createSignalTests;
