# Building UI

Hue's TypeScript renderer uses JSX to create Roblox GUI Instances. Configure `Hue.jsx` and `Hue.Fragment` as the JSX factories in `tsconfig.json`; see [Quick start](/getting-started).

Use the lower camel-case form of a Roblox GUI class as an intrinsic tag: `frame` creates a `Frame`, and `textLabel` creates a `TextLabel`.

::: code-group

```tsx [TypeScript]
import Hue from "@rbxts/hue";

function Counter() {
    const [count, setCount] = Hue.createSignal(0);

    return (
        <textButton
            Text={() => `Count: ${count()}`}
            Activated={() => setCount((value) => value + 1)}
            Size={new UDim2(0, 160, 0, 40)}
        />
    );
}
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

The button's `Text` property uses a signal getter, so Hue updates it when `count` changes. `Activated` is a Roblox event callback; Hue connects it to the event.

## Nesting Instances

Use JSX children to create a parent and its descendants together:

::: code-group

```tsx [TypeScript]
import Hue from "@rbxts/hue";

const view = (
    <frame Size={new UDim2(0, 240, 0, 100)}>
        <textLabel Text="Hello from Hue" />
    </frame>
);
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

Hue parents the `TextLabel` to the `Frame`. The `JSX.IntrinsicElements` type maps each tag to properties and events for its Roblox class.

## Mounting

Pass a JSX view callback and an optional GUI parent to `Hue.mount`:

::: code-group

```tsx [TypeScript]
import Hue from "@rbxts/hue";
import { Players } from "@rbxts/services";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const screen = new Instance("ScreenGui");
screen.Parent = playerGui;

const dispose = Hue.mount(() => <Counter />, screen);
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

`mount` returns a cleanup function for the mount scope. Scope disposal is incomplete in the current implementation, so it may not release every owned Instance or event connection yet.

Hue also exposes the lower-level `create(tag)` factory. For its signature, see the [`create` API](/api/create). The [`story` API](/api/story) adapts views to UI Labs stories.
