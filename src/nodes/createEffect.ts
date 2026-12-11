// Internal
import Graph from "../graph";

export default function createEffect<T>(read: Hue.Accessor<T>, compute: (current: T, previous: T) => void | Hue.Scope.Cleanup) {
    const node = Graph.node("createEffect");

    let cleanup: Hue.Scope.Cleanup | void;
    let previous: T;

    function flush() {
        if (node.disposed) return;

        const value = Graph.run(node, read);
        cleanup?.();

        const result = compute(value, previous);
        if (result) cleanup = result;
        else cleanup = undefined;

        previous = value;
    }

    Graph.onCleanup(() => {
        cleanup?.();

        Graph.dispose(node);
    });

    node.flush = flush;
    flush();
}
