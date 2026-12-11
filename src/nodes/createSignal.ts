// Internal
import { diagnostic } from "../diagnostics";
import Graph from "../graph";

function calculate<T>(node: Hue.Node, value: Hue.MaybeAccessor<T>) {
    if (typeIs(value, "function")) {
        return Graph.run(node, value);
    }

    return value;
}

export default function createSignal<T>(initialValue: Hue.MaybeAccessor<T>, options?: Hue.Signal.Options<T>): Hue.Signal<T> {
    const node = Graph.node("createSignal", options?.name);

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

        if (result === value) return;

        value = result;
        Graph.notify(node);
    }

    function getter(): T {
        if (!node.disposed) {
            Graph.track(node);
        }

        return value;
    }
    function setter(newValue: T | ((previous: T) => T)) {
        if (node.disposed) {
            warn(diagnostic(node, "cannot update a disposed signal."));
            return;
        }

        const previous = pending ? pendingValue : value;
        const result = typeIs(newValue, "function") ? newValue(previous) : newValue;
        if (options?.equals && options?.equals(result, previous)) return;
        else if (result === previous) return;

        pendingValue = result;
        pending = true;

        Graph.queue(node);
    }

    node.flush = flush;
    node.unobserved = options?.unobserved;

    if (Graph.currentScope) {
        Graph.onCleanup(() => Graph.dispose(node));
    }

    return $tuple(getter, setter);
}
