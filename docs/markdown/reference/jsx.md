# jsx

Use JSX to describe Roblox UI trees in TypeScript. Hue's JSX factory turns intrinsic tags into Instances and calls component functions with their props.

Configure `jsxFactory` as `Hue.jsx` and `jsxFragmentFactory` as `Hue.Fragment` in `tsconfig.json`. The [Quick start](/getting-started) shows the complete setup.

## Example

::: code-group

```tsx [TypeScript]
import Hue from "@rbxts/hue";

function Greeting(props: { name: string }) {
    return <textLabel Text={`Hello, ${props.name}`} />;
}

const view = (
    <frame Size={new UDim2(0, 240, 0, 80)}>
        <Greeting name="Hue" />
    </frame>
);
```

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau element API and this example will be added when that wrapper is defined.
```

:::

The JSX expression creates a `Frame`, then creates a `TextLabel` from the component's returned element. Component functions receive ordinary typed props.

## See also

- [`jsx` API](/api/jsx)
- [`Fragment` example](/reference/fragment)
- [Building UI](/building-ui)
