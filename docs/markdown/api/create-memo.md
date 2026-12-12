# createMemo

Cache a read-only calculation.

```ts
import { createMemo } from "@rbxts/hue";
```

## Type signature

```ts
function createMemo<T>(compute: Hue.Accessor<T>): Hue.Accessor<T>;
```

## Usage

Hue evaluates the function immediately and tracks its reads. The getter returns the cached result. Recomputing an equal result (`===`) skips downstream updates. Use a scope to release subscriptions. Reading a disposed memo emits a warning and returns its last cached value.

## Calculate a discounted price

```ts
import Hue from "@rbxts/hue";

const [price, setPrice] = Hue.createSignal(100);
const dispose = Hue.root(() => {
    const halfPrice = Hue.createMemo(() => price() / 2);
    print(halfPrice()); // 50
    setPrice(60);
    Hue.flush();
    print(halfPrice()); // 30
});
dispose();
```

The shared price remains writable after disposal. The memo stops recomputing.

See also [Reactivity](/reactivity) and [`root`](/api/root).
