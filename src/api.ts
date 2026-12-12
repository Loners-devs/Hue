// Internal
import Graph from "./graph";

// Hooks
export { default as useContext, createContext } from "./hooks/useContext";

// Nodes
export { default as createSignal } from "./nodes/createSignal";
export { default as createEffect } from "./nodes/createEffect";
export { default as createMemo } from "./nodes/createMemo";

// Render
export { default as createRoot } from "./renderer/root";
export { default as render } from "./renderer/render";
export { default as create } from "./renderer/create";
export { default as apply } from "./renderer/apply";
export { default as story } from "./renderer/story";

export const flush = () => Graph.flush();
export const untrack = <T>(accessor: Hue.Accessor<T>) => Graph.untrack(accessor);

export const getScope = () => Graph.getScope();
export const onCleanup = (callback: Hue.Scope.Cleanup) => Graph.onCleanup(callback);
export const onSettled = (callback: () => void | Hue.Scope.Cleanup) => Graph.onSettled(callback);
export const runWithOwner = <T>(scope: Hue.Scope, callback: () => T) => Graph.runWithOwner(scope, callback);
