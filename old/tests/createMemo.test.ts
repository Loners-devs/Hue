// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Graph from "../reactive/graph";

// Reactive
import createEffect from "../reactive/createEffect";
import createMemo from "../reactive/createMemo";
import createSignal from "../reactive/createSignal";
import root from "../scope";

class CreateMemo {
    @Test
    public updatesDiscountAmountWhenPriceOrDiscountChanges() {
        const [price, setPrice] = createSignal(100);
        const [discount, setDiscount] = createSignal(0.15);
        const dispose = root(() => {
            const discountPrice = createMemo(() => price() * discount());

            Assert.equal(discountPrice(), 15);

            setPrice(200);
            Graph.flush();
            Assert.equal(discountPrice(), 30);

            setDiscount(0.25);
            Graph.flush();
            Assert.equal(discountPrice(), 50);

            setPrice(80);
            setDiscount(0.5);
            Graph.flush();
            Assert.equal(discountPrice(), 40);
        });
        dispose();
    }

    @Test
    public cachesReadsBetweenChanges() {
        const [count, setCount] = createSignal(1);
        let calculations = 0;
        const dispose = root(() => {
            const doubled = createMemo(() => {
                calculations++;
                return count() * 2;
            });

            Assert.equal(doubled(), 2);
            Assert.equal(doubled(), 2);
            Assert.equal(calculations, 1);

            setCount(2);
            Graph.flush();
            Assert.equal(doubled(), 4);
            Assert.equal(calculations, 2);
        });
        dispose();
    }

    @Test
    public doesNotNotifyEffectsWhenItsResultIsUnchanged() {
        const [count, setCount] = createSignal(1);
        let applications = 0;
        const dispose = root(() => {
            const odd = createMemo(() => count() % 2 === 1);
            createEffect(odd, () => {
                applications++;
            });
        });

        try {
            setCount(3);
            Graph.flush();
            Assert.equal(applications, 1);

            setCount(4);
            Graph.flush();
            Assert.equal(applications, 2);
        } finally {
            dispose();
        }
    }

    @Test
    public replacesConditionalDependenciesWhenTheSelectedBranchChanges() {
        const [useFirst, setUseFirst] = createSignal(true);
        const [first, setFirst] = createSignal(1);
        const [second, setSecond] = createSignal(10);
        let calculations = 0;
        const dispose = root(() => {
            const selected = createMemo(() => {
                calculations++;
                return useFirst() ? first() : second();
            });

            createEffect(selected, () => {});
            Assert.equal(selected(), 1);
            Assert.equal(calculations, 1);

            setFirst(2);
            Graph.flush();
            Assert.equal(selected(), 2);
            Assert.equal(calculations, 2);

            setUseFirst(false);
            Graph.flush();
            Assert.equal(selected(), 10);
            Assert.equal(calculations, 3);

            setFirst(3);
            Graph.flush();
            Assert.equal(selected(), 10);
            Assert.equal(calculations, 3);

            setSecond(11);
            Graph.flush();
            Assert.equal(selected(), 11);
            Assert.equal(calculations, 4);
        });
        dispose();
    }

    @Test
    public evaluatesOnlyTheFinalBranchWhenSeveralSourcesChangeTogether() {
        const [useFirst, setUseFirst] = createSignal(true);
        const [first, setFirst] = createSignal(1);
        const [second, setSecond] = createSignal(10);
        let calculations = 0;
        const dispose = root(() => {
            const selected = createMemo(() => {
                calculations++;
                return useFirst() ? first() : second();
            });

            createEffect(selected, () => {});
            setFirst(2);
            setSecond(20);
            setUseFirst(false);
            Graph.flush();

            Assert.equal(selected(), 20);
            Assert.equal(calculations, 2);
        });
        dispose();
    }

    @Test
    public doesNotRecalculateAfterItsOwnerIsDisposed() {
        const [count, setCount] = createSignal(1);
        let calculations = 0;
        const dispose = root(() => {
            const doubled = createMemo(() => {
                calculations++;
                return count() * 2;
            });
            createEffect(doubled, () => {});
        });

        setCount(2);
        dispose();
        Graph.flush();

        Assert.equal(calculations, 1);

        setCount(3);
        Graph.flush();
        Assert.equal(calculations, 1);
    }
}

export = CreateMemo;
