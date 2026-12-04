import { Assert, Test } from "@rbxts/lunit";
import create from "../renderer/create";
import mount from "../renderer/mount";
import root from "../scope";

declare const _G: { rendererInstances: Instance[] };
class RendererLifecycleTests {
    @Test public failedConstructionDestroysInstance() {
        const instances = _G.rendererInstances;
        const before = instances.size();
        const dispose = root(() => {
            const [ok] = pcall(() => create("frame")({ BadProperty: 1 } as never));
            Assert.equal(ok, false);
        });
        Assert.equal(instances.size(), before + 1);
        const [canReparent] = pcall(() => { instances[before].Parent = new Instance("Folder"); });
        Assert.equal(canReparent, false);
        dispose();
    }
    @Test public successfulMountCleansInstancesAndIsIdempotent() {
        let child: Frame | undefined;
        const target = new Instance("Folder");
        const dispose = mount(() => {
            child = create("frame")({});
            return child;
        }, target as never);
        Assert.equal(child!.Parent, target);
        dispose();
        dispose();
        const [canReparent] = pcall(() => { child!.Parent = target; });
        Assert.equal(canReparent, false);
    }
    @Test public failedMountDestroysPreviouslyCreatedInstances() {
        let child: Frame | undefined;
        const [ok] = pcall(() => mount(() => {
            child = create("frame")({});
            error("mount failed");
        }));
        Assert.equal(ok, false);
        Assert.equal(child !== undefined, true);
        const [canReparent] = pcall(() => { child!.Parent = new Instance("Folder"); });
        Assert.equal(canReparent, false);
    }
}
export = RendererLifecycleTests;
