// Internal
import Graph from "../graph";

export default function createSignal<T>(initialValue: T | (() => T)): Hue.Signal<T> {
    const node = Graph.node<T>("createSignal");

    const isDerived = typeIs(initialValue, "function");
    let pending = false;

    let solved: T;
    if (isDerived) {
        solved = Graph.run(node, initialValue);

        Graph.onCleanup(() => Graph.dispose(node));
    } else solved = initialValue;

    let pendingValue = solved;
    let value = solved;

    function flush() {
        if (node.disposed) return;

        if (isDerived && !pending) {
            const result = Graph.run(node, initialValue);
            if (result === value) return;

            value = result;
        } else if (pending) {
            value = pendingValue;
            pending = false;
        }

        Graph.notify(node);
    }

    function getter(): T {
        Graph.track(node);

        return value;
    }

    function setter(newValue: T | ((previous: T) => T)): void {
        let result: T;

        if (typeIs(newValue, "function")) {
            const previous = pending ? pendingValue : value;
            result = newValue(previous);
        } else result = newValue;

        pendingValue = result;
        pending = true;

        Graph.queue(node);
    }

    node.flush = flush;
    return $tuple(getter, setter);
}
