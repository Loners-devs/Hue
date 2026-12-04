// Internal
import { createChildScope, disposeScope, getOwner, runWithOwner } from "./scope";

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
        assert(getOwner() !== undefined, "context provider needs an active root");
        const instances = new Array<Hue.Instance.Allowed>();

        if (children) {
            const childScope = createChildScope();
            assert(childScope !== undefined, "context provider needs an active root");

            childScope.contextValues?.set(context, { value });

            const [ok, message] = pcall(() => runWithOwner(childScope, () => {
                const append = (child: Hue.Context.Child): void => {
                    if (typeIs(child, "function")) append(child());
                    else if (typeIs(child, "Instance")) instances.push(child);
                    else if (child === undefined) return;
                    else for (const entry of child) append(entry);
                };
                append(children);
            }));
            if (!ok) {
                disposeScope(childScope);
                error(message);
            }
        }

        return instances;
    }

    defaults.set(context, { value: defaultValue });
    return context;
}
