// Internal
import Graph from "../graph";

function calculate<T>(node: Hue.Node, value: T | (() => T)) {
    if (typeIs(value, "function")) {
        Graph.cleanup(() => Graph.dispose(node));

        return Graph.run(node, value);
    }

    return value;
}

export default function createSignal<T>(initialValue: T | (() => T)): Hue.Signal<T> {
    const node = Graph.node("createSignal");

    const derived = typeIs(initialValue, "function");
    let value = calculate(node, initialValue);

    let pendingValue = value;
    let pending = false;

    function flush() {
        if (node.disposed) return;

        let result;
        if (pending) {
            result = pendingValue;
            pending = false;
        } else if (derived) {
            result = calculate(node, initialValue);
        } else return;

        value = result;
        Graph.ping(node);
    }

    function getter(): T {
        if (!node.disposed) {
            Graph.bind(node);
        }

        return value;
    }
    function setter(newValue: T | ((previous: T) => T)) {
        if (node.disposed) return;

        const previous = pending ? pendingValue : value;
        const result = typeIs(newValue, "function") ? newValue(previous) : newValue;
        if (result === previous) return;

        pendingValue = result;
        pending = true;

        Graph.queue(node);
    }

    node.flush = flush;

    return $tuple(getter, setter);
}
