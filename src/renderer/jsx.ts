// Renderer
import create from "./create";

export const Fragment = { kind: "Fragment" } as const;

export default function jsx(
    tag: typeof Fragment,
    props: undefined,
    ...children: Hue.Instance.Child[]
): Hue.Instance.Child[];
export default function jsx<T extends Hue.Instance.Tag>(
    tag: T,
    props?: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[T]>,
    ...children: Hue.Instance.Child[]
): CreatableInstances[Hue.Instance.ClassByTag[T]];
export default function jsx<Props extends object, Result extends JSX.Element>(
    tag: (props: Props) => Result,
    props: Props,
    ...children: Hue.Instance.Child[]
): Result;
export default function jsx<T extends Hue.Instance.Tag>(
    tag: T | typeof Fragment | ((props: never) => JSX.Element),
    props?: object,
    ...children: Hue.Instance.Child[]
) {
    if (tag === Fragment) return children;

    const properties = props ?? {};
    const withChildren = children.size() > 0 ? { ...properties, children } : properties;

    if (typeIs(tag, "function")) {
        const component = tag as (props: object) => JSX.Element;
        return component(withChildren);
    }

    assert(typeIs(tag, "string"), "Expected a Hue instance tag, component, or Fragment");
    return create(tag as T)(withChildren as Hue.Instance.ParentProps<Hue.Instance.ClassByTag[T]>);
}
