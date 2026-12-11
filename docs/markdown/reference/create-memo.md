# createMemo

Cache a read-only calculation.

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

[Parameters and behavior](/api/create-memo)
