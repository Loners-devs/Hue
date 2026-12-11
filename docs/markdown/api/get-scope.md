# getScope

Get the current owner.

```ts
import { getScope } from "@rbxts/hue";
```

## Type signature

```ts
function getScope(): Hue.Scope | undefined;
```

## Usage

Returns the scope active at the call site, or `undefined` outside a scope. Capture it during setup if a later callback needs to register cleanup.

## Check which scope owns setup

```ts
import Hue from "@rbxts/hue";

print(Hue.getScope()); // undefined at module scope
const dispose = Hue.root(() => {
    const parent = Hue.getScope();
    Hue.root(() => print(Hue.getScope() === parent)); // false
    print(Hue.getScope() === parent); // true
});
dispose();
```

Each nested root has its own owner. Leaving setup restores the previous one.

See also [Reactivity](/reactivity) and [`root`](/api/root).
