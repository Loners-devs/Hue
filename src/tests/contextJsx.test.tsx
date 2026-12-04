/** @jsx HueRuntime.jsx */
import { Assert, Test } from "@rbxts/lunit";
import { createContext, useContext } from "../context";
import root from "../scope";
import jsx, { Fragment } from "../renderer/jsx";
const HueRuntime = { jsx, Fragment };

class ContextJsxTests {
    @Test public lazyJsxChildReadsProvidedValue() {
        const Context = createContext("default");
        let observed = "";
        const Child = () => { observed = useContext(Context); return <frame />; };
        const dispose = root(() => { <Context value="provided" children={() => <Child />} />; });
        Assert.equal(observed, "provided");
        dispose();
    }
    @Test public nestedLazyProvidersRestoreOuterValue() {
        const Context = createContext("default");
        const seen: string[] = [];
        const Child = () => { seen.push(useContext(Context)); return <frame />; };
        const dispose = root(() => {
            <Context value="outer" children={() => [
                <Child />,
                <Context value="inner" children={() => <Child />} />,
                <Child />,
            ]} />;
        });
        Assert.equal(seen.join(","), "outer,inner,outer");
        dispose();
    }
    @Test public eagerJsxChildReadsOuterContext() {
        const Context = createContext("default");
        let observed = "";
        const Child = () => { observed = useContext(Context); return <frame />; };
        const dispose = root(() => { <Context value="provided"><Child /></Context>; });
        Assert.equal(observed, "default");
        dispose();
    }
}
export = ContextJsxTests;
