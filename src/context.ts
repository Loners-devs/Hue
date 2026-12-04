// Internal
import Graph from "./graph";

const defaults = new Map<Hue.Context.Key, Hue.Context.Value>();

export function useContext<T>(context: Hue.Context<T>): T {
    let scope = Graph.owner;

    while (scope !== undefined) {
        const entry = scope.contextValues?.get(context);
        if (entry !== undefined) return entry.value as T;

        scope = scope.parent;
    }

    const fallback = defaults.get(context);
    assert(
        fallback !== undefined,
        "Expected a context created by createContext",
    );

    return fallback.value as T;
}

export function createContext<T>(defaultValue: T): Hue.Context<T> {
    function context({ value, children }: Hue.Context.Props<T>) {
        const instances: Hue.Instance.Allowed[] = [];

        if (children) {
            const childScope = Graph.scope(true);
            if (!childScope) return;

            childScope.contextValues?.set(context, { value });

            Graph.runWithOwner(childScope, () => {
                for (const buildChild of children) {
                    instances.push(buildChild());
                }
            });
        }

        return instances;
    }

    defaults.set(context, { value: defaultValue });
    return context;
}
