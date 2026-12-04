// Internal
import Graph from "../graph";

export default function root(setup: () => void): Hue.Scope.Cleanup {
    const scope = Graph.scope();
    const previous = Graph.owner;

    scope.parent = previous;
    previous?.children.push(scope);

    Graph.owner = scope;
    const [ok, message] = pcall(setup);
    Graph.owner = previous;

    if (!ok) {
        Graph.dispose(scope);
        error(message);
    }

    return () => Graph.dispose(scope);
}
