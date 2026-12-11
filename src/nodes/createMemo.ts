// Internal
import { diagnostic } from "../diagnostics";
import Graph from "../graph";

export default function createMemo<T>(compute: Hue.Accessor<T>): Hue.Accessor<T> {
    const node = Graph.node("createMemo");

    let value = Graph.run(node, compute);

    function flush() {
        if (node.disposed) return;

        const result = Graph.run(node, compute);
        if (result === value) return;

        value = result;
        Graph.notify(node);
    }

    node.flush = flush;
    Graph.onCleanup(() => Graph.dispose(node));

    return () => {
        if (node.disposed) warn(diagnostic(node, "This memo has been disposed and may return a stale value"));
        else Graph.track(node);

        return value;
    };
}
