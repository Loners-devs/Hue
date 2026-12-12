# useContext

Read the nearest provider's value. Supply a default when the same component should also work outside a provider.

```tsx
import Hue, { createContext, useContext } from "@rbxts/hue";

const ThemeContext = createContext("Light");

function ThemeLabel(props: { y: number }) {
    const theme = useContext(ThemeContext);
    return (
        <textLabel
            Position={UDim2.fromOffset(0, props.y)}
            Size={UDim2.fromOffset(180, 24)}
            Text={theme}
        />
    );
}

export function mountLabels(target: GuiBase2d) {
    return Hue.mount(() => (
        <frame Size={UDim2.fromOffset(180, 48)}>
            <ThemeLabel y={0} />
            <ThemeContext value="Dark">
                {() => <ThemeLabel y={24} />}
            </ThemeContext>
        </frame>
    ), target);
}
```

The first label shows `Light` from the default. The second shows `Dark` from its provider.

- [`useContext` API](/api/use-context)
- [Sharing signals through context](/reference/create-context)
