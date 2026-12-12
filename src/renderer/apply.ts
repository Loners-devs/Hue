// Internal
import Graph from "../graph";

// Nodes
import createEffect from "../nodes/createEffect";

function attachChildren(parent: Instance, child: Hue.Instance.Child): void {
    if (child === undefined) return;

    if (typeIs(child, "Instance")) {
        child.Parent = parent;
    } else if (typeIs(child, "function")) {
        attachChildren(parent, child(parent));
    } else {
        const entries: readonly Hue.Instance.Child[] = child;
        for (const entry of entries) attachChildren(parent, entry);
    }
}

export default function apply<T extends Hue.Instance.Allowed>(instance: T, properties: Hue.Instance.ParentProps<Hue.Instance.ClassByAllowed<T>>) {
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
}
