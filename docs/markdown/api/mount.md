# mount

Builds a GUI Instance in a new root scope and optionally parents it to a target Instance.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { mount } from "@rbxts/hue";
```

## Type signature

```ts
function mount(
    callback: () => Hue.Instance.Allowed,
    target?: Hue.Instance.Allowed,
): Hue.Scope.Cleanup;
```

## Parameters

### `callback`

Builds and returns one Roblox GUI Instance. The callback runs inside the scope created by `mount`.

### `target`

Optional GUI Instance to parent the returned view to.

## Return value

Returns a `Hue.Scope.Cleanup` function for the mount scope.

## Examples

```ts
const dispose = Hue.mount(() => button, screen);
```

## Caveats

The callback must return one Instance assignable to `GuiBase2d`; returning an array or a non-GUI Instance triggers an assertion. Scope disposal is incomplete in the current graph implementation.

## Luau equivalent

Not defined yet. The planned wrapper will have a separate signature and type mapping; see [Luau API (planned)](/api/luau).

## Learn more

- [Mounting examples](/reference/mount)
- [`Hue.Instance.Allowed`](/api/types#gui-types)
- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)

## Related types

- [`Hue.Instance.Allowed`](/api/types#gui-types)
- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)
