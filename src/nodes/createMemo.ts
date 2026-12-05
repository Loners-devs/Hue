// Internal
import Graph from "../graph";

export default function createMemo<T>(callback: () => T) {
    const node = Graph.node("createMemo");

    let value: T;

    function flush() {
        if (node.disposed) return;

        const result = Graph.run(node, callback);
        value = result;

        Graph.notify(node);
    }

    Graph.onCleanup(() => Graph.dispose(node));

    node.flush = flush;
    flush();

    return () => {
        Graph.track(node);

        return value;
    };
}
