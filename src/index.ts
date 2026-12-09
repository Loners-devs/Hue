// Internal
import Graph from "./graph";

// Nodes
import createSignal from "./nodes/createSignal";
import createEffect from "./nodes/createEffect";

// Render
import jsx, { Fragment } from "./render/jsx";
import create from "./render/create";
import story from "./render/story";
import mount from "./render/mount";
import root from "./render/root";

const flush = () => Graph.flush();

export { flush };
export { create, mount, story, root, createSignal, createEffect };

const runtime = {
    create,
    mount,
    story,

    flush,

    root,
    createSignal,
    createEffect,

    jsx,
    Fragment,
};

const Hue: Omit<typeof runtime, "jsx" | "Fragment"> = runtime;
export default Hue;
