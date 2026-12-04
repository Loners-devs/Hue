// Internal
import Graph from "../graph";

export default function createEffect<T>(read: () => T, callback: (current: T, previous: T) => void | Hue.Scope.Cleanup) {
    const node = Graph.node<T>("createEffect");

    let cleanup: Hue.Scope.Cleanup | undefined;
    let previous: T;

    function flush() {
        if (node.disposed) return;

        const value = Graph.run(node, read);
        cleanup?.();

        const newCleanup = callback(value, previous);
        if (newCleanup) cleanup = newCleanup;
        else cleanup = undefined;

        previous = value;
    }

    Graph.onCleanup(() => Graph.dispose(node));

    node.flush = flush;
    flush();
}
