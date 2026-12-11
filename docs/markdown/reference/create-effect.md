# createEffect

Synchronize an external resource with a tracked value.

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

[Parameters and behavior](/api/create-effect)
