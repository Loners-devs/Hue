# createContext

Creates a context that descendants can read with [`useContext`](./use-context). The returned function is itself the JSX provider.

```ts
import { createContext } from "@rbxts/hue";

function createContext<T>(defaultValue?: T): Hue.Context<T>;
```

## Usage

Declare the context at module scope and reuse that same context in the provider and its consumers. Creating the context requires no active scope. Rendering the provider requires a scope, such as the one created by [`mount`](./mount) or [`story`](./story).

```tsx
const ThemeContext = createContext("Light");

<ThemeContext value="Dark">
    <Settings />
</ThemeContext>
```

The provider creates a child scope and resolves its children there. It returns their Instances as a group without adding a wrapper Instance. Put the provider inside an intrinsic element if the mount or story needs a single root.

The optional default is used when no provider in the scope chain supplies a value. To share changing state, pass a signal, an accessor, or an object containing them as the provider value.

See the [shared counter example](/reference/create-context).
