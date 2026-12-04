import { Assert, Test } from "@rbxts/lunit";
import { createContext, useContext } from "../context";
import jsx from "../renderer/jsx";
import create from "../renderer/create";
import root, { createCleanup, getOwner } from "../scope";

class ContextLifecycleTests {
    @Test public providerOutsideRootRejectsConstructedChildren() {
        const Context = createContext("default");
        const child = new Instance("Frame");
        const [ok, message] = pcall(() => Context({ value: "provided", children: [child] }));
        Assert.equal(ok, false);
        Assert.equal(string.find(tostring(message), "context provider needs an active root", 1, true) !== undefined, true);
        child.Destroy();
    }
    @Test public providerOutsideRootRejectsEmptyAndLazyChildren() {
        const Context = createContext("default");
        let called = false;
        const [emptyOk, emptyMessage] = pcall(() => Context({ value: "provided" }));
        const [lazyOk, lazyMessage] = pcall(() => Context({ value: "provided", children: () => { called = true; return undefined; } }));
        Assert.equal(emptyOk, false);
        Assert.equal(lazyOk, false);
        Assert.equal(called, false);
        Assert.equal(string.find(tostring(emptyMessage), "context provider needs an active root", 1, true) !== undefined, true);
        Assert.equal(string.find(tostring(lazyMessage), "context provider needs an active root", 1, true) !== undefined, true);
    }
    @Test public failedProviderDestroysCreatedInstancesAndRestoresOwner() {
        const Context = createContext("default");
        let child: Frame | undefined;
        let cleanups = 0;
        const dispose = root(() => {
            const owner = getOwner()!;
            const [ok, message] = pcall(() => Context({ value: "provided", children: () => {
                child = create("frame")({});
                createCleanup(() => cleanups++);
                error("provider failure sentinel");
            } }));
            Assert.equal(ok, false);
            Assert.equal(string.find(tostring(message), "provider failure sentinel", 1, true) !== undefined, true);
            Assert.equal(cleanups, 1);
            Assert.equal(getOwner(), owner);
            Assert.equal(owner.children.size(), 0);
            Assert.equal(useContext(Context), "default");
            const [canReparent] = pcall(() => { child!.Parent = new Instance("Folder"); });
            Assert.equal(canReparent, false);
        });
        dispose();
        Assert.equal(cleanups, 1);
    }
    @Test public providerAcceptsConstructedJsxChildren() {
        const Context = createContext("default");
        const child = new Instance("Frame");
        let result: unknown;
        const dispose = root(() => { result = jsx(Context, { value: "provided" }, child); });
        Assert.equal((result as GuiBase2d[])[0], child);
        dispose();
    }
    @Test public providerPreservesNestedJsxChildren() {
        const Context = createContext("default");
        const child = new Instance("Frame");
        let result: unknown;
        const dispose = root(() => { result = jsx(Context, { value: "provided" }, [child]); });
        Assert.equal((result as GuiBase2d[])[0], child);
        dispose();
    }
    @Test public providerRunsLazyChildrenUnderContext() {
        const Context = createContext("default");
        let observed = "";
        const dispose = root(() => Context({ value: "provided", children: [() => { observed = useContext(Context); return new Instance("Frame"); }] }));
        Assert.equal(observed, "provided");
        dispose();
    }
    @Test public failedProviderDisposesChildScopeImmediately() {
        const Context = createContext("default");
        let cleaned = 0;
        const dispose = root(() => {
            const [ok] = pcall(() => Context({ value: "provided", children: [() => { createCleanup(() => cleaned++); error("failure"); }] }));
            Assert.equal(ok, false);
            Assert.equal(cleaned, 1);
        });
        dispose();
    }
    @Test public disposedNestedRootDetachesFromParent() {
        const dispose = root(() => {
            const parent = getOwner()!;
            const childDispose = root(() => {});
            childDispose();
            Assert.equal(parent.children.size(), 0);
        });
        dispose();
    }
}
export = ContextLifecycleTests;
