# createSignal

Creates a reactive getter and setter pair.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { createSignal } from "@rbxts/hue";
```

## Type signature

```ts
function createSignal<T>(
    initialValue: T | (() => T),
    options?: Hue.Signal.Options<T>,
): Hue.Signal<T>;
```

## Parameters

### `initialValue`

The initial value, or a function that derives the signal's value from other signals. When a function is supplied, its reads are tracked and it is recalculated when queued updates flush.

### `options`

Optional [`Hue.Signal.Options<T>`](/api/types#signals) settings.

- `name` supplies a label for diagnostics such as `[Hue] createSignal "count"`.
- `equals`: compare the proposed value with the previous value. If it returns `true`, the write is skipped.
- `unobserved`: callback field stored on the reactive node. The current graph implementation does not invoke it yet.

## Return value

A `LuaTuple` with a getter `() => T` and setter `(value: T | ((previous: T) => T)) => void`. In roblox-ts, destructure it as a tuple:

```ts
const [count, setCount] = Hue.createSignal(0);

print(count());
setCount((previous) => previous + 1);
Hue.flush();
```

## Ownership

A plain signal can live outside a scope. Writing to a disposed signal emits a warning and leaves its value unchanged. Its getter retains the last committed value. Create function-initialized signals inside a scope so Hue can unsubscribe them from their sources.

## Caveats

Updaters run immediately against the latest pending value. Reads see the previous committed value until Hue flushes. The optional `equals` check applies to setter writes only. Strict equality still suppresses identical values.

When `initialValue` is a function, setting the signal provides the value for that queued update. After a dependency queues the signal again, a later flush recalculates the initial function unless another setter write is pending.

## Learn more

- [Signal examples](/reference/create-signal)
- [Reactivity](/reactivity)
- [Signal types](/api/types#signals)

## Related types

- [`Hue.Signal<T>`](/api/types#signals)
- [`Hue.Signal.Options<T>`](/api/types#signals)
