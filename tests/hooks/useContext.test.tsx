// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createContext, useContext } from "../../src";

class Context {
    @Test
    public passSignalsAsProps() {
        const initialProps = {
            price: createSignal(100),
        };

        const PropsContext = createContext<typeof initialProps>();
        let rendered = false;

        function Test() {
            const props = useContext(PropsContext);

            const [price, setPrice] = props.price;

            Assert.equal(price(), 100);
            setPrice(50);
            Hue.flush();

            Assert.equal(price(), 50);
            rendered = true;

            const frame = new Instance("Frame");
            Hue.onCleanup(() => frame.Destroy());
            return frame;
        }

        const dispose = Hue.createRoot(() => {
            <PropsContext value={initialProps}>
                {() => <Test />}
            </PropsContext>;
        });

        dispose();
        Assert.equal(rendered, true);
    }
}

export = Context;
