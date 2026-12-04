// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createEffect } from "./";

class createEffectTests {
    @Test
    public updateSignalWhenReadUpdates() {
        const [inside, setInside] = createSignal(false);
        const [cold, setCold] = createSignal(false);

        Hue.root(() => {
            createEffect(inside, (current) => setCold(!current));

            setInside(true);
            Hue.flush();

            Assert.equal(cold(), false);
        });
    }
}

export = createEffectTests;
