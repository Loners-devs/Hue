# createEffect

Runs a computation immediately and again after its tracked reads change.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { createEffect } from "@rbxts/hue";
```

## Type signature

```ts
function createEffect<T>(
    read: () => T,
    compute: (current: T, previous: T) => void | Hue.Scope.Cleanup,
): void;
```

## Parameters

### `read`

Returns the value passed to `compute`. Signals read by this function are tracked as effect dependencies.

### `compute`

Receives the current value from `read` and the value from the previous run. On the initial run, `previous` is `undefined` at runtime.

## Return value

Returns `void`.

## Examples

```ts
const [name, setName] = Hue.createSignal("Hue");

Hue.createEffect(
    () => name(),
    (current, previous) => print(previous, current),
);

setName("Hue UI");
Hue.flush();
```

## Caveats

The signature permits `compute` to return a cleanup function. In the current implementation, a returned function is called immediately after `compute`; it is not retained until the next run or scope disposal.

## Luau equivalent

Not defined yet. The planned wrapper will have a separate signature and type mapping; see [Luau API (planned)](/api/luau).

## Learn more

- [Effect examples](/reference/create-effect)
- [Reactivity](/reactivity)
- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)

## Related types

- [`Hue.Scope.Cleanup`](/api/types#scopes-and-nodes)
