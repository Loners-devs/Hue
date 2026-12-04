// Internal
import Graph from "./reactive/graph";

// Renderer
import jsx, { Fragment } from "./renderer/jsx";
import create from "./renderer/create";
import mount from "./renderer/mount";
import story from "./renderer/story";

// Reactive
import root, { createCleanup, getOwner, runWithOwner } from "./scope";
import createSignal from "./reactive/createSignal";
import createEffect from "./reactive/createEffect";
// import createSpring from "./reactive/createSpring";
// import createMemo from "./reactive/createMemo";
// import onSettled from "./reactive/onSettled";
import flush from "./reactive/flush";

// const untrack = <T>(getter: Hue.Signal.Getter<T>) => Graph.untrack(getter);

export { create, mount, story };
export {
    root,
    getOwner,
    runWithOwner,
    createCleanup,
    createSignal,
    createEffect,
    // createSpring,
    // createMemo,
    // onSettled,
};

export { flush };

const runtime = {
    create,
    mount,
    story,

    // untrack,
    flush,

    root,
    getOwner,
    runWithOwner,
    createSignal,
    createEffect,
    // createSpring,
    // createMemo,
    // onSettled,

    jsx,
    Fragment,
};

const Hue: Omit<typeof runtime, "jsx" | "Fragment"> = runtime;
export default Hue;
