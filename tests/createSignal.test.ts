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
        Hue.flush();

        Assert.equal(discount(), 100);
        setPrice(50);
        Hue.flush();

        Assert.equal(discount(), 25);
    }
    @Test
    public multipleSubscribers() {
        const [vip, setVip] = createSignal(false);
        const [price, setPrice] = createSignal(100);
        const [discount, setDiscount] = createSignal(0.5);

        const [finalPrice, setFinalPrice] = createSignal(() => (vip() ? 0 : price() * discount()));

        Assert.equal(finalPrice(), 50);
        setFinalPrice(100);
        Hue.flush();

        Assert.equal(finalPrice(), 100);
        setVip(true);
        Hue.flush();

        Assert.equal(finalPrice(), 0);
        setVip(false);
        setPrice(50);
        Hue.flush();

        Assert.equal(finalPrice(), 25);
        setDiscount(0.75);
        setPrice(200);
        Hue.flush();

        Assert.equal(finalPrice(), 150);
    }
}

export = createSignalTests;
