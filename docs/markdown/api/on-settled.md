# onSettled

Run a callback once after pending reactive updates finish.

```ts
import { onSettled } from "@rbxts/hue";
```

## Type signature

```ts
function onSettled(callback: () => void | Hue.Scope.Cleanup): number | undefined;
```

## Usage

Registration schedules a flush. The callback runs untracked under its original owner unless that scope has been disposed. A returned cleanup belongs to that scope. The current implementation returns the queue length on registration and emits a warning and returns `undefined` without an owner. The number is not a cancellation handle.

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

See also [Reactivity](/reactivity) and [`root`](/api/root).
