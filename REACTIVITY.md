# Reactive primitives

Hue exports `createSignal`, `createMemo`, `createEffect`, `batch` and `untrack`
as named exports and on the default Hue object. They are a synchronous,
Solid-inspired subset, not a complete Solid compatibility layer.

```ts
import { root, createSignal, createMemo, createEffect, createCleanup, batch } from "@rbxts/hue";

const dispose = root(() => {
    const [count, setCount] = createSignal(0);
    const doubled = createMemo(() => count() * 2);
    createEffect(() => {
        print(doubled());
        createCleanup(() => print("effect run cleaned up"));
    });
    batch(() => { setCount(1); setCount(n => n + 1); }); // prints 4 once
});
dispose();
```

- Signal getters track reads in the current effect or memo. Setters accept a
  value or updater, suppress equal (`===`) values, and run pending effects
  synchronously. Function-valued signals must be set using an updater that
  returns the function, because a function argument is treated as an updater.
- Memos compute immediately, then lazily on the next read after invalidation.
  Conditional reads replace dependencies on each run; `untrack` suppresses
  collection for its callback. Memo callbacks should be pure: writing signals
  from a memo is unsupported.
- Effects run immediately, then once per invalidation flush. Nested batches
  delay effects until the outermost batch exits; reads within a batch see current
  signal values and refresh dirty memos. Writes from effects queue subsequent
  runs, not reentrant Graph propagation. There is a cycle limit.
- Create effects and memos under `root` for disposal. Each run owns a child
  scope: its cleanups and children are disposed before rerun and on root
  disposal. Unowned computations have no automatic disposal. Signal setters
  remain usable after their owning root is disposed but no longer notify.
- A failing queued effect propagates its error and remains queued for a later
  flush; writes are not rolled back. A failed batch still flushes pending effects.
  If both the batch callback and flushing throw, the flush error wins.
- This subset does not offer Solid's equality options, async scheduling,
  resources, selectors, or full error-boundary semantics. Invalidating a memo
  invalidates downstream effects even if its eventual result compares equal.
  Setters with unchanged values do not trigger an error retry. Cleanup exceptions
  follow Hue scope behavior (warn and continue).

Implementation: each signal uses a private Graph source and fixed notification
node. Dynamic dependencies and effect scheduling live above Graph; notifications
only mark computations dirty while Graph is busy, and user effects run after
Graph returns. This keeps the existing public Graph API and its busy guards
unchanged, at the cost of one Graph per signal; it is not yet performance-tuned.

JSX properties do not automatically subscribe to signal getters: the renderer
only treats explicit `bind(graphNode)` values as reactive properties. Passing a
getter as a property is not a signal binding. Use an effect to update an
instance explicitly, or use the existing Graph and `bind` API for JSX.
