// Reactive
import Graph from "./graph";

export default function createSignal<T>(initialValue: T) {
    const node = Graph.createNode("createSignal");
    const queued = Graph.queued;

    let pendingValue = initialValue;
    let value = initialValue;

    let pending = false;

    function callback() {
        value = pendingValue;
        pending = false;
        node.version++;
        Graph.revision++;

        for (const _child of node.children) {
            Graph.notify(node);
            break;
        }
    }

    function getter(): T {
        if (Graph.activeNode) Graph.track(node);

        return value;
    }

    function setter(newValue: T) {
        if (!pending) {
            if (queued[0] === undefined) queued[0] = callback;
            else queued.push(callback);
        }

        pendingValue = newValue;
        pending = true;
    }

    return $tuple(getter, setter);
}
