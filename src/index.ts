// Internal
import Graph from "./graph";

// Nodes
import createSignal from "./nodes/createSignal";
import createEffect from "./nodes/useEffect";
import createMemo from "./nodes/createMemo";

// Render
import jsx, { Fragment } from "./render/jsx";
import create from "./render/create";
import story from "./render/story";
import mount from "./render/mount";
import root from "./render/root";

const flush = () => Graph.flush();
const untrack = <T>(getter: () => T) => Graph.untrack(getter);

export { create, mount, story, untrack, flush, root, createSignal, createEffect, createMemo };
const runtime = {
    create,
    mount,
    story,

    untrack,
    flush,

    root,
    createSignal,
    createEffect,
    createMemo,

    jsx,
    Fragment,
};

const Hue: Omit<typeof runtime, "jsx" | "Fragment"> = runtime;
export default Hue;
