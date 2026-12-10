# createEffect

Run a computation when signals read by the first callback change. Hue also runs the computation immediately when the effect is created.

Use an effect for work that needs to happen because state changed, such as logging or synchronizing with an external API. Use [`createMemo`](/reference/create-memo) when the goal is to calculate a value.

## Example

::: code-group

```ts [TypeScript]
import Hue from "@rbxts/hue";

const dispose = Hue.root(() => {
    const [name, setName] = Hue.createSignal("Hue");

    Hue.createEffect(
        () => name(),
        (current, previous) => print(previous, "->", current),
    );

    setName("Hue UI");
    Hue.flush();
});
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

The first callback returns the value to watch. The second callback receives that value and its previous value. On the first run, `previous` is `undefined` at runtime. The setter queues another run, and `Hue.flush()` processes it immediately.

Keep effects inside an ownership scope when they need to be disposed. Cleanup behavior is incomplete in the current implementation; see the [`root` API](/api/root).

## See also

- [`createEffect` API](/api/create-effect)
- [`root` example](/reference/root)
