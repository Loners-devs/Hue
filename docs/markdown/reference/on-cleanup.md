# onCleanup

Register a callback for scope disposal.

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

[Parameters and behavior](/api/on-cleanup)
