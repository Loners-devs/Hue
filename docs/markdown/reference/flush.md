# flush

Call `flush` when pending reactive work needs to run synchronously before continuing.

Hue queues dependent computations when a signal changes and also schedules that queue with `task.defer`. A direct call to `Hue.flush()` processes the pending queue immediately, which is useful when the next line needs to observe an updated memo or effect.

## Example

```ts
import Hue from "@rbxts/hue";

const [count, setCount] = Hue.createSignal(0);

setCount(1);
Hue.flush();

print(count());
```

After the flush, `count()` returns the new value and dependent computations have had a chance to run. `flush` does not return a value.

## See also

- [`flush` API](/api/flush)
- [`createSignal` example](/reference/create-signal)
