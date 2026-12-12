# runWithOwner

Run a callback under a captured scope.

```ts
import { runWithOwner } from "@rbxts/hue";
```

## Type signature

```ts
function runWithOwner<T>(scope: Hue.Scope, callback: () => T): T | undefined;
```

## Usage

The callback runs synchronously with tracking paused. Hue restores the previous owner afterward. Returns the callback result. If the scope has already been disposed, Hue emits a warning, skips the callback, and returns `undefined`.

## Own an effect created later

```ts
import Hue from "@rbxts/hue";

const [score, setScore] = Hue.createSignal(0);
const dispose = Hue.root(() => {
    const owner = Hue.getScope();
    if (!owner) return;

    task.defer(() => {
        Hue.runWithOwner(owner, () => {
            Hue.createEffect(score, (points) => print(points));
        });
    });
});

setScore(10);
// Call dispose() when the view closes.
```

The new effect tracks its own reads. If the view closes before the deferred callback runs, Hue skips setup.

See also [Reactivity](/reactivity) and [`root`](/api/root).
