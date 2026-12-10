# createMemo

Derive a value from signals. Hue tracks reads in the memo callback and updates the memo when one of those signals changes.

Use a memo for a value that can be calculated from other state. This keeps the derivation in one place and avoids manually copying each source update into another signal.

## Example

::: code-group

```ts [TypeScript]
import Hue from "@rbxts/hue";

const dispose = Hue.root(() => {
    const [price, setPrice] = Hue.createSignal(100);
    const [discount, setDiscount] = Hue.createSignal(0.5);
    const finalPrice = Hue.createMemo(() => price() * discount());

    print(finalPrice());

    setPrice(50);
    Hue.flush();

    print(finalPrice());
});
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

The first print reads the initial price multiplied by the discount. After `setPrice` and `Hue.flush()`, the memo recalculates from the new price. Reads inside `finalPrice` are tracked; reads made by the caller are tracked by the caller instead.

Memos should be created inside `Hue.root` when they need a reactive owner. Scope cleanup is still experimental; see the [`root` API](/api/root).

## See also

- [`createMemo` API](/api/create-memo)
- [`createSignal` example](/reference/create-signal)
