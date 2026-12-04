// Packages
import { Assert, Test } from "@rbxts/lunit";

// Reactive
import root, { createCleanup, getOwner, runWithOwner } from "../scope";

class Scope {
    @Test
    public runsCleanupsOnceInReverseRegistrationOrder() {
        const calls = new Array<string>();
        const dispose = root(() => {
            createCleanup(() => calls.push("first"));
            createCleanup(() => calls.push("second"));
        });

        dispose();
        dispose();

        Assert.equal(calls.join(","), "second,first");
    }

    @Test
    public disposesChildrenBeforeParentCleanups() {
        const calls = new Array<string>();
        const dispose = root(() => {
            createCleanup(() => calls.push("parent"));
            root(() => {
                createCleanup(() => calls.push("child"));
            });
        });

        dispose();

        Assert.equal(calls.join(","), "child,parent");
    }

    @Test
    public disposesNestedRootsWithTheirParentOwner() {
        let innerCleaned = false;
        const disposeOuter = root(() => {
            root(() => {
                createCleanup(() => {
                    innerCleaned = true;
                });
            });
        });

        Assert.equal(innerCleaned, false);
        disposeOuter();
        Assert.equal(innerCleaned, true);
    }

    @Test
    public runWithOwnerAttachesWorkToTheCapturedScope() {
        let cleaned = false;
        let owner: ReturnType<typeof getOwner>;

        const dispose = root(() => {
            owner = getOwner();
        });

        runWithOwner(owner!, () => {
            createCleanup(() => {
                cleaned = true;
            });
        });

        Assert.equal(cleaned, false);
        dispose();
        Assert.equal(cleaned, true);
    }
}

export = Scope;
