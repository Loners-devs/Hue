# flush

Synchronously processes the reactive nodes currently queued for an update.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { flush } from "@rbxts/hue";
```

## Type signature

```ts
function flush(): void;
```

## Parameters

None.

## Return value

Returns `void`.

## Examples

```ts
const [count, setCount] = Hue.createSignal(0);

setCount(1);
Hue.flush();

print(count());
```

Hue processes queued dependencies before their subscribers, then runs [`onSettled`](./on-settled) callbacks. A nested flush during queue processing returns immediately.

## Caveats

Hue also schedules queued work with `task.defer`. Call `Hue.flush()` when code needs pending reactive updates to run synchronously, such as immediately after a setter in a test or imperative sequence.

## Learn more

- [Signal examples](/reference/create-signal)
- [Reactivity](/reactivity)

## Related methods

- [`createSignal`](/api/create-signal)
- [`createMemo`](/api/create-memo)
- [`createEffect`](/api/create-effect)
