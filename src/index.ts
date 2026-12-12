// Internal
import Graph from "./graph";

// Hooks
import useContext, { createContext } from "./hooks/useContext";

// Nodes
import createSignal from "./nodes/createSignal";
import createEffect from "./nodes/createEffect";
import createMemo from "./nodes/createMemo";

// Render
import jsx, { Fragment } from "./renderer/jsx";
import createRoot from "./renderer/root";
import render from "./renderer/render";
import create from "./renderer/create";
import apply from "./renderer/apply";
import story from "./renderer/story";

const flush = () => Graph.flush();
const untrack = <T>(accessor: Hue.Accessor<T>) => Graph.untrack(accessor);

const getScope = () => Graph.getScope();
const onCleanup = (callback: Hue.Scope.Cleanup) => Graph.onCleanup(callback);
const onSettled = (callback: () => void | Hue.Scope.Cleanup) => Graph.onSettled(callback);
const runWithOwner = <T>(scope: Hue.Scope, callback: () => T) => Graph.runWithOwner(scope, callback);

export { useContext, createContext };
export { flush, untrack, getScope, onCleanup, onSettled, runWithOwner };
export { createRoot, create, render, apply, story, createSignal, createEffect, createMemo };

const runtime = {
    createRoot,
    create,
    render,
    apply,
    story,

    useContext,
    createContext,

    flush,
    untrack,

    getScope,
    onCleanup,
    onSettled,
    runWithOwner,

    createSignal,
    createEffect,
    createMemo,

    jsx,
    Fragment,
};

const Hue: Omit<typeof runtime, "jsx" | "Fragment"> = runtime;
export default Hue;
