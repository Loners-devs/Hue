# createSignal

Read a signal by calling its getter. Update it with a value or a function that receives the previous value.

The getter is a function because Hue tracks where signal values are read. Call it inside a memo, effect, or reactive Instance property to make that computation or property respond to changes.

## Example

::: code-group

```ts [TypeScript]
import Hue from "@rbxts/hue";

const [price, setPrice] = Hue.createSignal(100);

print(price());

setPrice(50);
Hue.flush();

print(price());
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

`price()` reads the current value. `setPrice(50)` queues a write, and `Hue.flush()` processes it before the final print. In game code, queued writes are also scheduled for a later task by Hue.

To update based on the current value, pass a function to the setter:

```ts
setPrice((previous) => previous + 10);
```

This form uses the latest value when queued writes are processed.

## See also

- [`createSignal` API](/api/create-signal)
- [Related reactivity examples](/reference/create-memo)
