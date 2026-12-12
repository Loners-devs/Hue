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
    callback: () => JSX.Element,
    target?: Hue.Instance.Allowed,
): Hue.Scope.Cleanup;
```

## Parameters

### `callback`

Returns a JSX element. The callback runs inside the new scope. If it returns an accessor, Hue calls it and repeats until it reaches a concrete result.

### `target`

Optional GUI Instance to parent the returned view to.

## Return value

Returns a `Hue.Scope.Cleanup` function for the mount scope.

## Examples

```ts
const dispose = Hue.mount(() => Hue.create("textButton")({ Text: "Play" }), screen);
```

## Caveats

You can return an intrinsic element, a component, a fragment, or a context provider. Hue resolves the result and parents each root Instance to the target. Disposal destroys those Instances and their descendants, leaving the target intact. Build reactive properties inside the callback so the mount owns their effects.

## Learn more

- [Mounting examples](/reference/mount)
- [`Hue.Instance.Allowed`](/api/types#gui-types)
- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)

## Related types

- [`Hue.Instance.Allowed`](/api/types#gui-types)
- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)
