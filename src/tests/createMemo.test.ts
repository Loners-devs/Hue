import { Assert, Test } from "@rbxts/lunit";
import createMemo from "../reactive/createMemo";
import createSignal from "../reactive/createSignal";
import createEffect from "../reactive/createEffect";
import Graph from "../reactive/graph";
import root from "../scope";

class CreateMemoTests {
    @Test
    public cachesUnobservedReadsUntilTheGraphRevisionChanges() {
        const [source, setSource] = createSignal(2);
        let calculations = 0;
        const dispose = root(() => {
            const doubled = createMemo(() => { calculations++; return source() * 2; });
            Assert.equal(calculations, 0);
            Assert.equal(doubled(), 4);
            Assert.equal(doubled(), 4);
            Assert.equal(calculations, 1);
            setSource(3);
            Graph.flush();
            Assert.equal(doubled(), 6);
            Assert.equal(calculations, 2);
        });
        dispose();
    }

    @Test
    public observedMemoNotifiesOnlyWhenItsValueChanges() {
        const [source, setSource] = createSignal(1);
        const observer = Graph.createNode("observer");
        let notifications = 0;
        observer.callback = () => { notifications++; };
        const dispose = root(() => {
            const odd = createMemo(() => source() % 2 === 1);
            Assert.equal(Graph.run(observer, odd), true);
        });
        setSource(3);
        Graph.flush();
        Assert.equal(notifications, 0);
        setSource(4);
        Graph.flush();
        Assert.equal(notifications, 1);
        dispose();
        Graph.dispose(observer);
    }

    @Test
    public twoParentNodesAffectChildAccurately() {
        const [price, setPrice] = createSignal(10)
        const [discount, setDiscount] = createSignal(0.85)

        const dispose = root(() => {
            const discountPrice = createMemo(() => price() * discount())

            // The effect also runs on creation; derive the multiplier from price
            // rather than repeatedly multiplying the previous discount.
            createEffect(price, (currentPrice) => {
                setDiscount(currentPrice >= 100 ? 0.085 : 0.85)
            })
            Graph.flush();

            Assert.approximately(discountPrice(), 8.5)

            // Changing only the discount must invalidate the memo.
            setDiscount(0.5)
            Graph.flush();
            Assert.approximately(discountPrice(), 5)

            // Changing price also runs the effect, changing both parents.
            setPrice(100)
            Graph.flush();
            Assert.approximately(discount(), 0.085)
            Assert.approximately(discountPrice(), 8.5)

            setPrice(20)
            Graph.flush();
            Assert.approximately(discount(), 0.85)
            Assert.approximately(discountPrice(), 17)
        });
        dispose();
    }
}
export = CreateMemoTests;
