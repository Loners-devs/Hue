# root

Use `root` to group reactive setup and receive a cleanup function for the scope.

Create signals, memos, and effects inside the callback to associate them with the scope. `root` returns a function that callers can use when the setup is no longer needed.

## Example

::: code-group

```ts [TypeScript]
import Hue from "@rbxts/hue";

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

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

Here, the effect reads `value()`, so it runs once during setup. The setter then queues another run, and `Hue.flush()` processes it. The returned function is the scope's cleanup handle.

Scope disposal is incomplete in the current graph implementation: registered cleanups and child scopes are not yet processed. Treat cleanup behavior as experimental.

## See also

- [`root` API](/api/root)
- [`createEffect` example](/reference/create-effect)
