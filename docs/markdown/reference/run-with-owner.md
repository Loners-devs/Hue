# runWithOwner

Run a callback under a captured scope.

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

[Parameters and behavior](/api/run-with-owner)
