# createMemo

Creates a read-only derived signal. The memo computes once immediately, tracks signal reads made by its compute function, and recomputes when those dependencies change.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { createMemo } from "@rbxts/hue";
```

## Type signature

```ts
function createMemo<T>(compute: () => T): Hue.Signal.Getter<T>;
```

## Parameters

### `compute`

A function that returns the memo's value. Any signals read inside the function become dependencies.

## Return value

A getter that returns the current memo value. Calling the getter inside another reactive computation tracks that computation as a subscriber.

## Examples

```ts
const [price, setPrice] = Hue.createSignal(100);
const [discount, setDiscount] = Hue.createSignal(0.5);

const finalPrice = Hue.createMemo(() => price() * discount());

print(finalPrice());
setPrice(50);
Hue.flush();
print(finalPrice());
```

## Caveats

- The memo only notifies subscribers when its value changes by strict equality (`===`).
- Create memos inside `Hue.root` when they need to be owned by a scope. Memos created without a current scope are not registered for scope cleanup.

## Luau equivalent

Not defined yet. The planned wrapper will have a separate signature and type mapping; see [Luau API (planned)](/api/luau).

## Learn more

- [Derived value examples](/reference/create-memo)
- [Reactivity](/reactivity)
- [Signal getter type](/api/types#signals)

## Related types

- [`Hue.Signal.Getter<T>`](/api/types#signals)
