# untrack

Read a value without adding a dependency.

## Sample a multiplier when the score changes

```ts
import Hue from "@rbxts/hue";

const [score, setScore] = Hue.createSignal(5);
const [bonus, setBonus] = Hue.createSignal(2);
const dispose = Hue.root(() => {
    const total = Hue.createMemo(() => score() * Hue.untrack(bonus));
    setBonus(3);
    Hue.flush();
    print(total()); // 10
    setScore(6);
    Hue.flush();
    print(total()); // 18
});
dispose();
```

Changing the bonus alone leaves the cached total unchanged. The next score update samples the new bonus.

[Parameters and behavior](/api/untrack)
