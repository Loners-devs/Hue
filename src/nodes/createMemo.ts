// Internal
import Graph from "../graph";

export default function createMemo<T>(callback: () => T, options?: Hue.Memo.Options<T>) {
    const node = Graph.node("createMemo", options?.name);

    let value: T;

    function flush() {
        if (node.disposed) return;

        const result = Graph.run(node, callback);
        if (options?.equals && options.equals(value, result)) return;
        else if (value === result) return;

        value = result;

        Graph.notify(node);
    }

    Graph.onCleanup(() => Graph.dispose(node));

    node.flush = flush;
    node.unobserved = options?.unobserved;
    flush();

    return () => {
        Graph.track(node);

        return value;
    };
}
