# Reactivity

A signal stores a value. A derived value answers a question about that state. An effect uses the answer to do something outside Hue, like update a Roblox Instance.

## Signals

Create a signal at module scope when several views share the same data. You can read and write it without a root.

```ts
import { createSignal, flush } from "@rbxts/hue";

const [score, setScore] = createSignal(0);
export { score, setScore };
setScore(10);
setScore((points) => points + 5);
print(score()); // 0
flush();
print(score()); // 15
```

Each updater receives the latest pending value. The getter returns the last committed value. Hue schedules a flush with `task.defer`, so most UI code can leave out [`flush()`](/api/flush).

## Derived values

For a simple calculation, use a function like `() => score() * 2`. Calling it inside a tracked read makes the caller depend on `score`. The function itself owns no subscriptions.

Use [`createMemo`](/api/create-memo) to cache a result, or pass a function to [`createSignal`](/api/create-signal) when the user can override a default.

```ts
import { createMemo, createSignal, flush, root } from "@rbxts/hue";

const [level, setLevel] = createSignal(1);
const dispose = root(() => {
    const reward = createMemo(() => level() * 100);
    const [offer, setOffer] = createSignal(() => reward());

    setOffer(75);
    flush();
    print(offer()); // 75

    setLevel(2);
    flush();
    print(offer()); // 200
});
dispose();
```

Both computations run immediately. Each run replaces the previous dependencies with the signals actually read. If the memo returns the same value, its subscribers stay idle.

## Effects

[`createEffect`](/api/create-effect) separates the tracked read from the action. Read the values that should trigger updates in the first function. Return a cleanup from the second function to release resources from that run.

```ts
import { createEffect, createSignal, flush, root } from "@rbxts/hue";

const [room, setRoom] = createSignal("Lobby");
const dispose = root(() => {
    createEffect(room, (name) => {
        print("Enter", name);
        return () => print("Leave", name);
    });
});

setRoom("Shop");
flush();   // Leave Lobby, Enter Shop
dispose(); // Leave Shop
```

## Ownership and cleanup

Tracking determines **what updates**. Ownership determines **when updates stop**. Reading a shared signal from a root leaves its lifetime unchanged.

| Value | Where to create it |
| --- | --- |
| Shared state | At module scope, outside any active owner |
| State local to one view | Inside [`mount`](/api/mount) or a component it builds |
| Memo, writable derivation, or effect | Inside [`root`](/api/root), a mount, or a story for automatic cleanup |

Hue accepts ownerless computations. Creating an ownerless memo or effect emits an `onCleanup` warning because Hue cannot register its disposer. A long-lived source can keep those computations subscribed after a view closes. Create them under an owner when they need to stop.

Use [`onCleanup`](/api/on-cleanup) for resources that live for the whole scope. For deferred setup, capture [`getScope()`](/api/get-scope) and restore it with [`runWithOwner`](/api/run-with-owner). Use [`onSettled`](/api/on-settled) for a one-time action after pending updates.

Next, [bind a signal to a Roblox property](/building-ui).
