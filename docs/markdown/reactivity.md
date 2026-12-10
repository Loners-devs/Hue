# Reactivity

Hue tracks signal reads while a memo or effect is running. When a tracked signal changes, Hue schedules its dependent computations. A signal is a getter and setter pair.

::: code-group

```ts [TypeScript]
import Hue from "@rbxts/hue";

const [count, setCount] = Hue.createSignal(0);

print(count()); // 0
setCount(1);
setCount((previous) => previous + 1);
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

The setter accepts a value or an updater function. Reassigning the current value does not schedule an update. A signal can also be initialized from a function; that function is recalculated when `Hue.flush()` processes queued updates.

## Derived values

Use `Hue.createMemo` for a value derived from signals. Reads made inside the computation are tracked:

::: code-group

```ts [TypeScript]
const [count, setCount] = Hue.createSignal(1);
const doubled = Hue.createMemo(() => count() * 2);

print(doubled()); // 2
setCount(3);
Hue.flush();
print(doubled()); // 6
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

## Effects

`Hue.createEffect` takes a read function and a computation. The computation runs initially and again when a signal read by `read` changes. It receives the current and previous read values, and can return a cleanup callback:

::: code-group

```ts [TypeScript]
const [name, setName] = Hue.createSignal("Hue");

Hue.createEffect(
  () => name(),
  (current, previous) => {
    print(previous, "->", current);
  },
);
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

Hue's reactive graph batches work until `Hue.flush()` runs. Code that needs queued updates to be processed synchronously can call `Hue.flush()`.

## Scopes and cleanup

`Hue.root` creates an ownership scope and returns a function that disposes it. Nodes created inside that scope are disposed with it. `Hue.mount` creates a root for a UI tree and destroys the mounted view when its owner is disposed.

::: code-group

```ts [TypeScript]
const dispose = Hue.root(() => {
  const [value, setValue] = Hue.createSignal(0);
  Hue.createEffect(() => value(), (current) => print(current));
});

dispose();
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

These APIs are experimental; scheduling and cleanup behavior may change.
