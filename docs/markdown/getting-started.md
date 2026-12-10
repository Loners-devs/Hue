# Quick start

Hue is a reactive UI package for Roblox projects written in roblox-ts. This guide assumes you already have a roblox-ts game project; for project setup, follow the [roblox-ts setup guide](https://roblox-ts.com/docs/setup-guide/).

## Install Hue

Install Hue in your game project:

```sh
npm install @rbxts/hue
```

Your project also needs the Roblox type declarations used by roblox-ts. If they are not already installed, add them and ensure `node_modules/@rbxts` is in `typeRoots` in your `tsconfig.json`:

```sh
npm install -D @rbxts/types
```

```json
{
  "compilerOptions": {
    "typeRoots": ["node_modules/@rbxts"]
  }
}
```

## Mount your first view

In a client script, create a `ScreenGui` and mount a Hue view into it. Use the default `Hue` import as the JSX factory.

Set the JSX options in `tsconfig.json`:

```json
{
    "compilerOptions": {
        "jsx": "react",
        "jsxFactory": "Hue.jsx",
        "jsxFragmentFactory": "Hue.Fragment"
    }
}
```

::: code-group

```tsx [TypeScript]
import Hue from "@rbxts/hue";
import { Players } from "@rbxts/services";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const screen = new Instance("ScreenGui");
screen.Name = "Counter";
screen.Parent = playerGui;

const dispose = Hue.mount(() => {
    const [count, setCount] = Hue.createSignal(0);

    return (
        <textButton
            Size={new UDim2(0, 180, 0, 44)}
            Text={() => `Count: ${count()}`}
            Activated={() => setCount((value) => value + 1)}
        />
    );
}, screen);
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

The signal getter supplies the button's `Text`, so Hue updates the property when the count changes. `mount` returns a cleanup function for the mount scope. Scope disposal is experimental and may not yet release every owned Instance or connection.

The Luau tabs are placeholders for the planned Luau wrapper. They will become working examples once its public API is defined.

Next, read [Reactivity](/reactivity) to understand signals, derived values, and effects, then [Building UI](/building-ui) for more on creating Roblox interfaces.
