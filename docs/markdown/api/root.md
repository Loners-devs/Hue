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

Disposal runs registered cleanups, then disposes child scopes. Calling the disposer again has no effect. If setup throws, Hue restores the previous owner, disposes the new scope, and propagates the error.

## Learn more

- [Scope examples](/reference/root)
- [`Hue.Scope` types](/api/types#scopes-and-nodes)

## Related types

- [`Hue.Scope`](/api/types#scopes-and-nodes)
- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)
