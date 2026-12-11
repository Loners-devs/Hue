# createEffect

Synchronize an external resource with a tracked value.

```ts
import { createEffect } from "@rbxts/hue";
```

## Type signature

```ts
function createEffect<T>(
    read: Hue.Accessor<T>,
    compute: (current: T, previous: T) => void | Hue.Scope.Cleanup,
): void;
```

## Usage

Hue runs both callbacks immediately. Only reads in `read` subscribe this effect. The action receives the new result and the previous result. On the first run, `previous` is `undefined` at runtime despite its declared type.

On updates, Hue evaluates `read`, runs the previous cleanup, then calls `compute`. Disposing the owner runs the last cleanup and unsubscribes the effect.

## Switch event listeners

```ts
import Hue from "@rbxts/hue";

const [button, setButton] = Hue.createSignal(new Instance("TextButton"));
const dispose = Hue.root(() => {
    Hue.createEffect(button, (current) => {
        const connection = current.Activated.Connect(() => print("Pressed"));
        return () => connection.Disconnect();
    });
});

const first = button();
setButton(new Instance("TextButton"));
Hue.flush();
first.Destroy();
dispose();
button().Destroy();
```

Changing the button disconnects the first listener. Disposing the root disconnects the second. The caller owns both buttons.

See also [Reactivity](/reactivity) and [`root`](/api/root).
