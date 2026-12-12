# mount

Create a `ScreenGui`, build a Hue view, and parent the view to that screen.

`mount` is the entry point when you want Hue to create a view inside an existing GUI hierarchy. The callback runs inside a new root scope, and the resolved root Instance is parented to `screen`. You can also pass a component with `Hue.mount(() => <Counter />, screen)`.

## Example

```tsx
import Hue from "@rbxts/hue";
import { Players } from "@rbxts/services";

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
const screen = new Instance("ScreenGui");
screen.Name = "Counter";
screen.Parent = playerGui;

const dispose = Hue.mount(() => {
    const [count, setCount] = Hue.createSignal(0);

    return (
        <textButton
            Size={new UDim2(0, 180, 0, 44)}
            Text={() => `Count: ${count()}`}
            Activated={() => setCount((value) => value + 1)}
        />
    );
}, screen);
```

The button's `Text` property reads the `count` signal through a getter, so Hue updates it after each click. `Activated` is a Roblox event callback. The returned `dispose` value is the cleanup handle for the mount scope. Call `dispose()` to remove the button and stop its bindings. The screen remains available.

## See also

- [`mount` API](/api/mount)
- [`create` example](/reference/create)
