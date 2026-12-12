// Intenral
import Diagnostic from "../diagnostics";
import Graph from "../graph";

const defaults = new Map<Hue.Context<any>, unknown>();

export function createContext<T>(defaultValue?: T): Hue.Context<T> {
    function context({ value, children }: Hue.Context.Props<T>) {
        const scope = Graph.getScope();
        if (!scope) error(Diagnostic("Context", "tried to call outside a scope"));

        const instances = new Array<Hue.Instance.Allowed>();

        if (children) {
            const childScope = Graph.scope(scope);
            scope.children.add(childScope);
            childScope.contexts.set(context, value);

            const [success, message] = pcall(() =>
                Graph.runWithOwner(childScope, () => {
                    const append = (child: Hue.Instance.Child): void => {
                        if (typeIs(child, "function")) append(child());
                        else if (typeIs(child, "Instance")) instances.push(child as Hue.Instance.Allowed);
                        else if (child !== undefined) {
                            const entries: readonly Hue.Instance.Child[] = child;
                            for (const entry of entries) append(entry);
                        }
                    };

                    append(children);
                }),
            );

            if (!success) {
                Graph.dispose(childScope);
                error(Diagnostic("Context", `${message}`));
            }
        }

        return instances;
    }

    defaults.set(context, defaultValue);
    return context;
}

export default function useContext<T>(context: Hue.Context<T>): T {
    let scope = Graph.getScope();
    if (!scope) error(Diagnostic("useContext", "tried to call outside a scope"));

    while (scope) {
        const value = scope.contexts?.get(context);
        if (value !== undefined) return value as T;

        scope = scope.parent;
    }

    const initial = defaults.get(context);
    if (initial === undefined) error(Diagnostic("useContext", "fallback was undefined"));
    return initial as T;
}
