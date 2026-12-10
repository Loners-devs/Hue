# story

Wrap a build callback as a UI Labs story. The callback receives a target `Frame` and returns a Hue view.

Use `story` when presenting a component in UI Labs. The simple overload accepts a build callback; the controlled overload accepts story metadata and UI Labs control definitions.

## Example

::: code-group

```tsx [TypeScript]
import Hue from "@rbxts/hue";

export = Hue.story((target) => {
    return (
        <frame
            Size={new UDim2(1, 0, 1, 0)}
            BackgroundTransparency={1}
        />
    );
});
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

UI Labs passes its target `Frame` to the callback and Hue mounts the returned view there. The example returns a full-size transparent frame. For the controlled overload's options and type signature, see the [`story` API](/api/story).

This example uses JSX; configure Hue as the JSX factory as shown in [Quick start](/getting-started).

## See also

- [`story` API](/api/story)
- [`create` example](/reference/create)
