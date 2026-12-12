# Components and JSX

Hue's TypeScript renderer uses JSX to create Roblox GUI Instances. Configure `Hue.jsx` and `Hue.Fragment` as the JSX factories in `tsconfig.json`; see [Quick start](/getting-started).

## How JSX renders

Use the lower camel-case form of a Roblox GUI class as an intrinsic tag. For example, `frame` creates a `Frame`, and `textLabel` creates a `TextLabel`.

```tsx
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

The button's `Text` property uses a signal getter, so Hue updates it when `count` changes. `Activated` is a Roblox event callback; Hue connects it to the event.

## Children and composition

Use JSX children to create a parent and its descendants together:

```tsx
import Hue from "@rbxts/hue";

const view = (
    <frame Size={new UDim2(0, 240, 0, 100)}>
        <textLabel Text="Hello from Hue" />
    </frame>
);
```

Hue parents the `TextLabel` to the `Frame`. The `JSX.IntrinsicElements` type maps each tag to properties and events for its Roblox class.

### Deferred children

A component expression such as `<Counter />` produces an accessor. Hue calls it when it attaches the child or resolves the mounted root. You can also pass an accessor as a child yourself.

```tsx
const view = <frame>{() => <textLabel Text="Built during attachment" />}</frame>;
```

Child accessors run during attachment. To update a label after attachment, pass an accessor to its `Text` property.

## Context {#context}

Context shares a value with a subtree. [`createContext`](/api/create-context) returns a JSX provider, and [`useContext`](/api/use-context) reads the nearest value supplied for that context.

```tsx
import Hue, { createContext, useContext } from "@rbxts/hue";

const Theme = createContext("Light");

function ThemeLabel() {
    return <textLabel Text={useContext(Theme)} />;
}

export function mountTheme(target: GuiBase2d) {
    return Hue.mount(() => (
        <frame>
            <Theme value="Dark">
                {() => <ThemeLabel />}
            </Theme>
        </frame>
    ), target);
}
```

Here the label shows `Dark`. A label rendered inside the mount without a matching provider would read the `Light` default.

::: tip Share changing state
Pass a signal or accessor as part of the provider value. Read the getter from a reactive property to update the UI. See the [shared counter example](/reference/create-context).
:::

## Mounting

Pass a JSX view callback and an optional GUI parent to `Hue.mount`:

```tsx
import Hue from "@rbxts/hue";
import { Players } from "@rbxts/services";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const screen = new Instance("ScreenGui");
screen.Parent = playerGui;

const dispose = Hue.mount(() => <Counter />, screen);
```

`mount` returns a cleanup function for the mount scope. Hue resolves the component inside the mount scope. The result can contain multiple root Instances. Disposal destroys those Instances and runs the scope’s cleanups.

Hue also exposes the lower-level `create(tag)` factory. For its signature, see the [`create` API](/api/create). The [`story` API](/api/story) adapts views to UI Labs stories.
