// Packages
import { Assert, Test } from "@rbxts/lunit";

// Reactive
import createEffect from "../old/reactive/createEffect";
import createMemo from "../old/reactive/createMemo";
import createSignal from "../old/reactive/createSignal";
import flush from "../old/reactive/flush";
import root from "../old/scope";

class Flush {
    @Test
    public commitsStagedWritesSynchronously() {
        const [count, setCount] = createSignal(0);

        setCount(1);
        Assert.equal(count(), 0);

        flush();
        Assert.equal(count(), 1);
    }

    @Test
    public returnsTheCallbackResultAfterDrainingItsWrites() {
        const [count, setCount] = createSignal(0);

        const result = flush(() => {
            setCount(2);
            return "finished";
        });

        Assert.equal(result, "finished");
        Assert.equal(count(), 2);
    }

    @Test
    public nestedFlushesDrainAtTheInnerBoundary() {
        const [count, setCount] = createSignal(0);
        let valueAfterInner = -1;

        flush(() => {
            setCount(1);
            flush(() => setCount(2));
            valueAfterInner = count();
            setCount(3);
        });

        Assert.equal(valueAfterInner, 2);
        Assert.equal(count(), 3);
    }

    @Test
    public settlesSeveralSignalWritesInOneDrain() {
        const [first, setFirst] = createSignal(0);
        const [second, setSecond] = createSignal(0);
        const values = new Array<string>();
        const dispose = root(() => {
            const combined = createMemo(() => `${first()}:${second()}`);
            createEffect(combined, (value) => {
                values.push(value);
            });
        });

        try {
            setFirst(1);
            setSecond(2);
            flush();
            Assert.equal(values.join(","), "0:0,1:2");
        } finally {
            dispose();
        }
    }

    @Test
    public doesNothingWhenNoWorkIsPending() {
        flush();
        flush();
    }
}

export = Flush;
