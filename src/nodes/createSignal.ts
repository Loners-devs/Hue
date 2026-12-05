// Internal
import Graph from "../graph";

export default function createSignal<T>(initialValue: T | (() => T)): Hue.Signal<T> {
    const node = Graph.node("createSignal");

    const isDerived = typeIs(initialValue, "function");

    let value: T;
    if (isDerived) {
        value = Graph.run(node, initialValue);

        Graph.onCleanup(() => Graph.dispose(node));
    } else value = initialValue;

    let pendingValue = value;
    let pending = false;

    function flush() {
        if (node.disposed) return;

        let result: T;

        if (pending) {
            result = pendingValue;
            pending = false;
        } else if (isDerived) {
            result = Graph.run(node, initialValue);
        } else {
            return;
        }

        if (result === value) return;

        value = result;
        Graph.notify(node);
    }

    function getter(): T {
        Graph.track(node);

        return value;
    }

    function setter(newValue: T | ((previous: T) => T)): void {
        let previous = pending ? pendingValue : value;
        let result = typeIs(newValue, "function") ? newValue(previous) : newValue;

        if (result === previous) return;

        pendingValue = result;
        pending = true;

        Graph.queue(node);
    }

    node.flush = flush;
    return $tuple(getter, setter);
}
