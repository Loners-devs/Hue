# API

Hue methods can be imported from the default object, by name, or through the module namespace.

## Default import

```ts
import Hue from "@rbxts/hue";

const [count, setCount] = Hue.createSignal(0);
```

## Named imports

```ts
import {
    create,
    createEffect,
    createMemo,
    createSignal,
    flush,
    mount,
    root,
    story,
} from "@rbxts/hue";

const [count, setCount] = createSignal(0);
```

## Combined default and named imports

```ts
import Hue, { createSignal } from "@rbxts/hue";

const [count, setCount] = createSignal(0);
const dispose = Hue.root(() => {
    const doubled = Hue.createMemo(() => count() * 2);
    print(doubled());
});
dispose();
```

## Namespace import

```ts
import * as HueApi from "@rbxts/hue";

const [count, setCount] = HueApi.createSignal(0);
```

## JSX setup

Import the default `Hue` object and configure the roblox-ts JSX factory in `tsconfig.json`:

```json
{
    "compilerOptions": {
        "jsx": "react",
        "jsxFactory": "Hue.jsx",
        "jsxFragmentFactory": "Hue.Fragment"
    }
}
```

## Language versions

The method pages document the current roblox-ts package. The planned Luau wrapper needs its own API and type reference because its import mechanism and type shapes may differ. See [Luau API (planned)](./luau).

## Default `Hue` API

| Export | Description |
| --- | --- |
| [`createContext`](./create-context) | Create a context provider. |
| [`useContext`](./use-context) | Read a context value from the active scope. |
| [`create`](./create) | Create a typed Roblox GUI Instance. |
| [`mount`](./mount) | Build a GUI Instance in an owned scope. |
| [`story`](./story) | Adapt a view to a UI Labs story. |
| [`root`](./root) | Create a reactive ownership scope. |
| [`createSignal`](./create-signal) | Create a reactive getter and setter. |
| [`createMemo`](./create-memo) | Create a derived reactive getter. |
| [`createEffect`](./create-effect) | Run a computation from tracked reads. |
| [`flush`](./flush) | Process pending reactive updates. |
| [`jsx`](./jsx) | Create elements for the JSX transform. |
| [`Fragment`](./fragment) | Group JSX children without creating an Instance. |
| [`untrack`](/api/untrack) | Read a value without adding a dependency. |
| [`getScope`](/api/get-scope) | Get the current owner. |
| [`onCleanup`](/api/on-cleanup) | Register a callback for scope disposal. |
| [`onSettled`](/api/on-settled) | Run a callback once after pending reactive updates finish. |
| [`runWithOwner`](/api/run-with-owner) | Run a callback under a captured scope. |

## Named exports

The named exports are `createContext`, `useContext`, `create`, `mount`, `story`, `root`, `createSignal`, `createMemo`, `createEffect`, `flush`, `untrack`, `getScope`, `onCleanup`, `onSettled`, and `runWithOwner`.

`jsx` and `Fragment` are properties of the default `Hue` object for the JSX transform. They are not named exports. TypeScript UI examples should use JSX; [`create`](./create) remains available as a low-level element factory.

## Types

Hue declares public types for signals, context, scopes, GUI tags and properties, plus the global `JSX` element types. See [Types](./types) for the full TypeScript list and [Luau API (planned)](./luau) for the Luau reference status.
