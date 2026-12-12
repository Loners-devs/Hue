# onCleanup

Register a callback for scope disposal.

```ts
import { onCleanup } from "@rbxts/hue";
```

## Type signature

```ts
function onCleanup(callback: Hue.Scope.Cleanup): void;
```

## Usage

The callback runs once when the current scope is disposed. Registration without a live scope emits a warning and skips the callback. For cleanup on each effect update, return a function from the effect action.

## Disconnect a Roblox event

```ts
import Hue from "@rbxts/hue";

const dispose = Hue.root(() => {
    const players = game.GetService("Players");
    const connection = players.PlayerAdded.Connect((player) => print(player.Name));
    Hue.onCleanup(() => connection.Disconnect());
});

dispose();
```

Keep the disposer until the listener is no longer needed. Calling it twice is safe.

See also [Reactivity](/reactivity) and [`root`](/api/root).
