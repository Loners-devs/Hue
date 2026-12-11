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

In a client script ending in `.client.tsx`, create a `ScreenGui` and mount a Hue view into it. Use the default `Hue` import as the JSX factory.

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

```tsx
import Hue from "@rbxts/hue";
import { Players } from "@rbxts/services";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const screen = new Instance("ScreenGui");
screen.Name = "Counter";
screen.Parent = playerGui;

const [count, setCount] = Hue.createSignal(0);

const dispose = Hue.mount(() => {
    return (
        <textButton
            Size={new UDim2(0, 180, 0, 44)}
            Text={() => `Count: ${count()}`}
            Activated={() => setCount((value) => value + 1)}
        />
    );
}, screen);
```

The signal getter supplies the button's `Text`, so Hue updates the property when the count changes. `mount` returns a cleanup function for the mount scope. Disposing a scope runs its registered cleanups and disposes nested scopes.

The counter lives outside the mount. Calling `dispose()` destroys the button and disconnects its handler, while `count` keeps its value. Move `createSignal` inside the callback to start each new view at zero. The caller owns `screen` and can destroy it after disposal.

Next, read [Reactivity](/reactivity) to understand signals, derived values, and effects, then [Building UI](/building-ui) for more on creating Roblox interfaces.
