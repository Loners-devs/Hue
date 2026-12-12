// Internal
import Diagnostic from "../diagnostics";
import Graph from "../graph";

type RenderItem = (index: number) => Hue.Instance.Child;

type Props = {
    count: number;
    fallback?: Hue.Instance.Child;
    children?: RenderItem | readonly RenderItem[];
};

export default function Repeat(props: Props) {
    const instances = new Array<Exclude<Hue.Instance.Child, undefined>>();

    const children = props.children;
    const renderItem = typeIs(children, "function") ? children : children?.[0];
    if (!renderItem) return instances;

    const scope = Graph.getScope();
    if (!scope) {
        warn(Diagnostic("Repeat", "tried to call outside of scope"));
        return instances;
    }

    for (const index of $range(1, props.count)) {
        const innerScope = Graph.scope(scope);

        const [success, result] = pcall(() => Graph.runWithOwner(innerScope, () => renderItem(index)));

        if (!success) {
            Graph.dispose(innerScope);
            error(Diagnostic("Repeat", `${result}`));
        }

        const child = result ?? props.fallback;
        if (child !== undefined) instances.push(child);
    }

    return instances;
}
