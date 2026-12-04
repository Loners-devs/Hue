// Internal
import { createCleanup } from "../scope";

// Reactive
import Graph from "./graph";

export default function createEffect<T>(
    read: Hue.Signal.Getter<T>,
    apply: (current: T, previous: T) => void | Hue.Scope.Cleanup,
) {
    const node = Graph.createNode("createEffect");

    let previous: T;

    let cleanup: Hue.Scope.Cleanup | void;

    function callback() {
        const value = Graph.run(node, read);
        cleanup?.();

        const result = apply(value, previous);
        if (result) cleanup = result;
        else cleanup = undefined;

        previous = value;
    }

    node.callback = callback;

    createCleanup(() => {
        Graph.dispose(node);
        cleanup?.();
    });

    callback();
}
