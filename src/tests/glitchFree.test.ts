import { Assert, Test } from "@rbxts/lunit";
import createEffect from "../reactive/createEffect";
import createMemo from "../reactive/createMemo";
import createSignal from "../reactive/createSignal";
import Graph from "../reactive/graph";
import root from "../scope";

class GlitchFreeTests {
    @Test
    public diamondEffectNeverSeesOldMemoWithNewSource() {
        // Graph traversal order can vary, so exercise multiple independent graphs.
        for (let attempt = 0; attempt < 100; attempt++) {
            const [source, setSource] = createSignal(1);
            const observed = new Array<string>();
            const dispose = root(() => {
                const doubled = createMemo(() => source() * 2);
                createEffect(() => `${source()},${doubled()}`, value => { observed.push(value); });
            });

            setSource(2);
            Graph.flush();
            dispose();

            // A glitch such as "1,2 | 2,2 | 2,4" must not be hidden
            // by merely checking that the final value eventually becomes correct.
            Assert.equal(observed.join(" | "), "1,2 | 2,4");
        }
    }

    @Test
    public effectNeverSeesPartiallyUpdatedFiveParentMemos() {
        for (let attempt = 0; attempt < 100; attempt++) {
            const [source, setSource] = createSignal(1);
            const observed = new Array<string>();
            const dispose = root(() => {
                const twice = createMemo(() => source() * 2);
                const triple = createMemo(() => source() * 3);
                const quadruple = createMemo(() => source() * 4);
                const quintuple = createMemo(() => source() * 5);
                const sextuple = createMemo(() => source() * 6);
                createEffect(
                    () => `${source()},${twice()},${triple()},${quadruple()},${quintuple()},${sextuple()}`,
                    value => { observed.push(value); },
                );
            });

            setSource(2);
            Graph.flush();
            dispose();

            Assert.equal(observed.join(" | "), "1,2,3,4,5,6 | 2,4,6,8,10,12");
        }
    }
}

export = GlitchFreeTests;
