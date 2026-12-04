// Internal
import Graph from "../graph";

export default function createSignal<T>(initialValue: T): Hue.Signal<T> {
    const node = Graph.node<T>("createSignal");

    let pending = false;

    let pendingValue = initialValue;
    let value = initialValue;

    function flush() {
        if (node.disposed || !pending) return;

        value = pendingValue;
        pending = false;

        Graph.notify(node);
    }

    function getter(): T {
        Graph.track(node);

        return value;
    }

    function setter(newValue: T | ((previous: T) => T)): void {
        let result: T;

        if (typeIs(newValue, "function")) {
            result = newValue(value);
        } else result = newValue;

        pendingValue = result;
        pending = true;

        Graph.queue(node);
    }

    node.flush = flush;
    return $tuple(getter, setter);
}
