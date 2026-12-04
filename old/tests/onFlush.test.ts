// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createSignal from "../reactive/createSignal";
import onFlush from "../reactive/onFlush";
import root from "../scope";

class OnFlush {
    @Test
    public runsOnceAfterPendingWritesAndFlushesItsOwnWrites() {
        const [value, setValue] = createSignal(0);
        const values = new Array<number>();
        const dispose = root(() => {
            createEffect(value, (current) => {
                values.push(current);
            });
        });

        try {
            setValue(1);
            onFlush(() => {
                Assert.equal(value(), 1);
                setValue(2);
            });

            Assert.equal(value(), 0);
            Graph.flush();

            Assert.equal(value(), 2);
            Assert.equal(values.join(","), "0,1,2");
        } finally {
            dispose();
        }
    }
}

export = OnFlush;
