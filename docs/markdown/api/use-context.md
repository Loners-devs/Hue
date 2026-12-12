# useContext

Reads a value from the nearest ancestor scope that provides the given context.

```ts
import { useContext } from "@rbxts/hue";

function useContext<T>(context: Hue.Context<T>): T;
```

## Usage

Call `useContext` during component setup inside a mount, story, or root. A nested provider overrides the same context for its own descendants. If no scope supplies a defined value, Hue uses the default from [`createContext`](./create-context). Values such as `false` are valid. An `undefined` value is treated as absent.

Hue throws a `[Hue] useContext` error if you call it outside a scope or if neither a provider nor the default supplies a defined value. An active scope is required even when you supply a default.

The lookup returns the provided value directly. If it contains a signal getter, call that getter from a reactive property or computation to subscribe to changes.

See the [default and override example](/reference/use-context).
