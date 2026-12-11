# untrack

Read a value without adding a dependency.

```ts
import { untrack } from "@rbxts/hue";
```

## Type signature

```ts
function untrack<T>(accessor: Hue.Accessor<T>): T;
```

## Usage

The accessor runs immediately and returns its result. Hue restores tracking afterward. The current owner stays active.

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

See also [Reactivity](/reactivity) and [`root`](/api/root).
