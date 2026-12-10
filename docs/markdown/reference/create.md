# create

For TypeScript UI, use JSX tags to create Roblox GUI Instances. The tag maps to a Roblox class, and TypeScript checks property names, values, and events against that class. `"textLabel"` maps to `TextLabel`; `"frame"` maps to `Frame`.

## Example

::: code-group

```tsx [TypeScript]
import Hue from "@rbxts/hue";

const panel = (
    <frame Size={new UDim2(0, 240, 0, 100)}>
        <textLabel Text="Hello from Hue" />
    </frame>
);
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau API and this example will be added when that wrapper is defined.
```

:::

Hue creates and parents the `TextLabel` to the `Frame`. JSX is compiled through `Hue.jsx`, which uses the lower-level `Hue.create(tag)` factory. For reactive properties, provide a getter; for Roblox events, provide a callback.

See [Quick start](/getting-started) for the JSX compiler options required by this example.

## See also

- [`create` API](/api/create)
- [Mounting example](/reference/mount)
