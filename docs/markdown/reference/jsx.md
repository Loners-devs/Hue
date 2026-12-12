# jsx

Use JSX to describe Roblox UI trees in TypeScript. Hue's JSX factory creates Instances for intrinsic tags and wraps component calls in accessors.

Configure `jsxFactory` as `Hue.jsx` and `jsxFragmentFactory` as `Hue.Fragment` in `tsconfig.json`. The [Quick start](/getting-started) shows the complete setup.

## Example

```tsx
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

The frame resolves the accessor from `<Greeting />` while attaching children. That calls `Greeting` with its typed props and parents the returned label to the frame.

## See also

- [`jsx` API](/api/jsx)
- [`Fragment` example](/reference/fragment)
- [Building UI](/building-ui)
