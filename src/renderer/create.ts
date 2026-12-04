// Reactive
import { isBinding, observeBinding } from "./binding";
import { createChildScope, createCleanup, disposeScope, getOwner, runWithOwner } from "../scope";

let classNames: Map<string, string> | undefined;
function getClassNames() {
    if (classNames !== undefined) return classNames;
    const names = new Map<string, string>();
    for (const entry of game.GetService("ReflectionService").GetClasses()) {
        const name = (entry as { Name: string }).Name;
        names.set(name.lower(), name);
    }
    classNames = names;
    return names;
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
    const name = getClassNames().get(tag);
    assert(name !== undefined, `Unknown Hue instance tag: ${tag}`);

    return (properties: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[T]>) => {
        const instance = new Instance(name as Hue.Instance.ClassByTag[T]);

        const scope = createChildScope();
        if (scope !== undefined) scope.cleanups.push(() => instance.Destroy());
        const setup = () => {
            const members = instance as unknown as Record<string, unknown>; // Hate this but don't know whatelse to do
            for (const [key, value] of pairs(properties)) {
                if (typeIs(key, "number") || key === "children") {
                    attachChildren(instance, value as Hue.Instance.Child);
                    continue;
                }
                if (!typeIs(key, "string")) continue;

                if (isBinding(value)) {
                    observeBinding(value, (result) => { members[key] = result; });
                    continue;
                }
                const member = members[key];
                if (typeIs(member, "RBXScriptSignal") && typeIs(value, "function")) {
                    assert(getOwner() !== undefined, "Event handlers require an active root");
                    const connection = member.Connect(value);
                    createCleanup(() => connection.Disconnect());
                    continue;
                }

                members[key] = value;
            }

        };
        const [ok, message] = pcall(() => {
            if (scope !== undefined) runWithOwner(scope, setup);
            else setup();
        });
        if (!ok) {
            if (scope !== undefined) disposeScope(scope);
            else instance.Destroy();
            error(message);
        }
        return instance;
    };
}
