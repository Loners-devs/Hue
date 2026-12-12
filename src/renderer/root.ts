// Internal
import Graph from "../graph";

export default function createRoot(setup: () => void): Hue.Scope.Cleanup {
    const scope = Graph.scope();
    const previous = Graph.currentScope;

    scope.parent = previous;
    previous?.children.add(scope);

    Graph.currentScope = scope;
    const [ok, message] = pcall(setup);
    Graph.currentScope = previous;

    if (!ok) {
        Graph.dispose(scope);
        error(message);
    }

    return () => Graph.dispose(scope);
}
