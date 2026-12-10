# jsx

The JSX factory on the default `Hue` object. The roblox-ts JSX transform calls it to turn intrinsic tags and components into Hue elements.

## Import

```ts
import Hue from "@rbxts/hue";
```

`jsx` is available as `Hue.jsx`. It is not a named module export.

## Type signatures

```ts
function jsx(
    tag: typeof Hue.Fragment,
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
): Result;
```

## Parameters

### `tag`

A `Hue.Fragment` value, an intrinsic Roblox GUI tag, or a component function.

### `props`

Optional typed Instance properties for intrinsic tags, or the component's props for component functions. The Fragment overload takes `undefined`.

### `children`

Zero or more child values. Intrinsic element children are parented to the created Instance.

## Return value

Returns a GUI Instance for an intrinsic tag, the component's return value for a component function, or a child array for a Fragment.

## Examples

Configure `Hue.jsx` as the JSX factory, then write UI in JSX:

```tsx
const view = (
    <frame>
        <textLabel Text="Hello from Hue" />
    </frame>
);
```

## Luau equivalent

The Luau wrapper and its element-construction API are planned. See [Luau API (planned)](/api/luau).

## Learn more

- [JSX examples](/reference/jsx)
- [Quick start JSX setup](/getting-started)
- [JSX setup](/api/)
- [`Hue.Instance` types](/api/types#gui-types)
