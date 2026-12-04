// Internal
import Graph from "../graph";

// Nodes
import createEffect from "../nodes/useEffect";

const cachedClassNames = new Map<string, string>();
function buildClassNames() {
    if (cachedClassNames.size() > 0) {
        for (const entry of game.GetService("ReflectionService").GetClasses()) {
            const name = (entry as { Name: string }).Name;
            cachedClassNames.set(name.lower(), name);
        }
    }

    return cachedClassNames;
}

function attachChildren(parent: Instance, child: Hue.Instance.Child): void {
    if (child === undefined) return;

    if (typeIs(child, "Instance")) {
        child.Parent = parent;
    } else {
        for (const entry of child) attachChildren(parent, entry);
    }
}

export default function create<T extends Hue.Instance.Tag>(tag: T) {
    const name = buildClassNames().get(tag);
    assert(name !== undefined, `Unknown Hue instance tag: ${tag}`);

    return (properties: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[T]>) => {
        const instance = new Instance(name as Hue.Instance.ClassByTag[T]);

        const members = instance as unknown as Record<string, unknown>; // Hate this but don't know whatelse to do
        for (const [key, value] of pairs(properties)) {
            if (typeIs(key, "number") || key === "children") {
                attachChildren(instance, value as Hue.Instance.Child);
                continue;
            }
            if (!typeIs(key, "string")) continue;

            if (typeIs(value, "function")) {
                const member = members[key];

                if (typeIs(member, "RBXScriptSignal") && typeIs(value, "function")) {
                    const connection = member.Connect(value);
                    Graph.onCleanup(() => connection.Disconnect());

                    continue;
                } else {
                    createEffect<unknown>(value, (result) => {
                        members[key] = result;
                    });

                    continue;
                }
            }

            members[key] = value;
        }

        return instance;
    };
}
