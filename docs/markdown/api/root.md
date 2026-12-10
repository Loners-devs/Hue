# root

Runs a setup callback in a new reactive ownership scope.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { root } from "@rbxts/hue";
```

## Type signature

```ts
function root(setup: () => void): Hue.Scope.Cleanup;
```

## Parameters

### `setup`

A callback that creates reactive nodes owned by the new scope.

## Return value

Returns a `Hue.Scope.Cleanup` function for the scope.

## Examples

```ts
const dispose = Hue.root(() => {
    const [value, setValue] = Hue.createSignal(0);

    Hue.createEffect(
        () => value(),
        (current) => print(current),
    );

    setValue(1);
    Hue.flush();
});

dispose();
```

## Caveats

Scope disposal is incomplete in the current graph implementation. The returned function marks its scope disposed, but registered cleanups and child scopes are not yet processed.

## Luau equivalent

Not defined yet. The planned wrapper will have a separate signature and type mapping; see [Luau API (planned)](/api/luau).

## Learn more

- [Scope examples](/reference/root)
- [`Hue.Scope` types](/api/types#scopes-and-nodes)

## Related types

- [`Hue.Scope`](/api/types#scopes-and-nodes)
- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)
