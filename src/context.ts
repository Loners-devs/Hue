// Internal
import { createChildScope, getOwner, runWithOwner } from "./scope";

const defaults = new Map<Hue.Context.Object<any>, Hue.Context.Value>();

export function useContext<T>(context: Hue.Context.Object<T>): T {
    let scope = getOwner();

    while (scope !== undefined) {
        const entry = scope.contextValues?.get(context);
        if (entry !== undefined) return entry.value as T;

        scope = scope.parent;
    }

    const fallback = defaults.get(context);
    assert(fallback !== undefined, "Expected a context created by createContext");

    return fallback.value as T;
}

export function createContext<T>(defaultValue: T): Hue.Context.Object<T> {
    function context({ value, children }: Hue.Context.Props<T>) {
        const instances = new Array<Hue.Instance.Allowed>();

        if (children) {
            const childScope = createChildScope();
            if (!childScope) return;

            childScope.contextValues?.set(context, { value });

            runWithOwner(childScope, () => {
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
