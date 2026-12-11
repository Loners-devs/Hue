# getScope

Get the current owner.

## Check which scope owns setup

```ts
import Hue from "@rbxts/hue";

print(Hue.getScope()); // undefined at module scope
const dispose = Hue.root(() => {
    const parent = Hue.getScope();
    Hue.root(() => print(Hue.getScope() === parent)); // false
    print(Hue.getScope() === parent); // true
});
dispose();
```

Each nested root has its own owner. Leaving setup restores the previous one.

[Parameters and behavior](/api/get-scope)
