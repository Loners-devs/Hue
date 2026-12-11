# onSettled

Run a callback once after pending reactive updates finish.

## Read committed state after setup

```ts
import Hue from "@rbxts/hue";

const dispose = Hue.root(() => {
    const [ready, setReady] = Hue.createSignal(false);
    Hue.onSettled(() => {
        print(ready()); // true
        return () => print("Closed");
    });
    setReady(true);
});
Hue.flush();
dispose(); // Closed
```

Later writes do not repeat the callback. A callback registered during this phase waits for another flush.

[Parameters and behavior](/api/on-settled)
