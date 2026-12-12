# jsx

The JSX factory on the default `Hue` object. The roblox-ts JSX transform calls it to turn intrinsic tags and components into Hue elements.

## Import

```ts
import Hue from "@rbxts/hue";
```

The compiler uses `Hue.jsx` at runtime. Use JSX syntax in TypeScript because the public object type omits this helper.

## Type signatures

```ts
function jsx(
    tag: typeof Fragment,
    props: undefined,
    ...children: Hue.Instance.Child[]
): Hue.Instance.Child[];

function jsx<T extends Hue.Instance.Tag>(
    tag: T,
    props?: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[T]>,
    ...children: Hue.Instance.Child[]
): CreatableInstances[Hue.Instance.ClassByTag[T]];

function jsx<Props extends object, Result extends JSX.Element>(
    tag: (props: Props) => Result,
    props: Props,
    ...children: Hue.Instance.Child[]
): Hue.Accessor<Result>;
```

## Parameters

### `tag`

A `Hue.Fragment` value, an intrinsic Roblox GUI tag, or a component function.

### `props`

Optional typed Instance properties for intrinsic tags, or the component's props for component functions. The Fragment overload takes `undefined`.

### `children`

Zero or more child values. Intrinsic elements resolve child accessors and nested arrays during attachment and parent the resulting Instances.

## Return value

Returns a GUI Instance for an intrinsic tag, an accessor that calls the component with its props when resolved, or a child array for a Fragment.

## Component timing

A component expression such as `<Counter />` creates an accessor. Hue calls it when an intrinsic element attaches it, a context provider resolves its children, or `mount` resolves the root. This lets a component run under the scope that renders it.

## Examples

Configure `Hue.jsx` as the JSX factory, then write UI in JSX:

```tsx
const view = (
    <frame>
        <textLabel Text="Hello from Hue" />
    </frame>
);
```

## Learn more

- [JSX examples](/reference/jsx)
- [Quick start JSX setup](/getting-started)
- [JSX setup](/api/)
- [`Hue.Instance` types](/api/types#gui-types)
