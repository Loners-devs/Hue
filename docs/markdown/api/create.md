# create

Creates a Roblox GUI Instance from a typed lower camel-case tag and a set of properties.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { create } from "@rbxts/hue";
```

## Type signature

```ts
function create<T extends Hue.Instance.Tag>(
    tag: T,
): (
    properties: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[T]>,
) => CreatableInstances[Hue.Instance.ClassByTag[T]];
```

## Parameters

### `tag`

A lower camel-case tag for a creatable Roblox GUI class, such as `"frame"` or `"textButton"`.

### `properties`

An object of writable Instance properties, event handlers, and optional children. Property values may be direct values or signal getter functions.

## Return value

Returns the created Roblox Instance, typed to the class represented by `tag`.

## Examples

TypeScript applications normally use JSX, which is compiled through `Hue.jsx` and calls this factory internally:

```tsx
const dispose = Hue.mount(() => (
    <textButton
        Text="Press me"
        Activated={() => print("Pressed")}
        Size={new UDim2(0, 160, 0, 40)}
    />
), screen);
```

## Caveats

- Event callbacks are connected to the matching Roblox event.
- Other function-valued properties are interpreted as reactive getters.
- Pass Instances, nested child arrays, or accessors through `children` or numeric child entries. Hue calls child accessors during attachment and recursively attaches their results. Signal reads in these accessors do not create a reactive child binding.
- Create bindings inside a mount or root so disposal disconnects events and stops property effects. A standalone `create` call leaves Instance destruction to the caller.

## Learn more

- [Building UI examples](/reference/create)
- [`Hue.Instance` types](/api/types#gui-types)

## Related types

- [`Hue.Instance.Tag`](/api/types#gui-types)
- [`Hue.Instance.ParentProps<T>`](/api/types#gui-types)
