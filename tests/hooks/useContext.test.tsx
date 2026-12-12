// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createSignal, createContext, useContext } from "../../src";

class Effect {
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

            return <frame />;
        }

        const dispose = Hue.mount(() => (
            <frame>
                <PropsContext value={initialProps}>
                    <Test />
                </PropsContext>
            </frame>
        ));

        dispose();
        Assert.equal(rendered, true);
    }
}

export = Effect;
