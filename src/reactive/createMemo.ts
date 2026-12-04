import { createCleanup } from "../scope";
import Graph from "./graph";

export default function createMemo<T>(calculate: () => T): Hue.Signal.Getter<T> {
    const node = Graph.createNode("createMemo");

    let value: T;
    let checkedAt = -1;
    let subscribed = false;

    function calculateTracked() {
        const previous = node.parents;
        node.parents = new Map();

        const [success, result] = pcall(() => Graph.run(node, calculate));

        const kept = success ? node.parents : previous;
        const dropped = success ? previous : node.parents;

        for (const [parent] of dropped) {
            if (!kept.has(parent)) parent.children.delete(node);
        }

        if (!success) {
            node.parents = previous;
            error(result);
        }

        return result;
    }

    node.callback = () => {
        const result = calculateTracked();
        if (result === value) return;

        value = result;
        node.version++;
        Graph.revision++;

        Graph.notify(node);
    };

    createCleanup(() => Graph.dispose(node));

    return () => {
        if (node.disposed) {
            assert(checkedAt !== -1 || subscribed, "Cannot initialize a disposed memo");
            return value;
        }

        if (Graph.activeNode) {
            if (!subscribed) {
                value = calculateTracked();
                subscribed = true;
            }

            Graph.track(node);
        } else if (!subscribed) {
            const revision = Graph.revision;
            if (checkedAt !== revision) {
                value = calculate();
                checkedAt = revision;
            }
        }

        return value;
    };
}
