# createContext

Use context when several components need the same state and can share a provider.

## Share a counter

```tsx
import Hue, { createContext, createSignal, useContext } from "@rbxts/hue";

const CounterContext = createContext<{ count: Hue.Signal<number> }>();

function CounterButton() {
    const { count: counter } = useContext(CounterContext);
    const [count, setCount] = counter;
    return (
        <textButton
            Size={UDim2.fromOffset(180, 44)}
            Text={() => `Count: ${count()}`}
            Activated={() => setCount((value) => value + 1)}
        />
    );
}

export function mountCounter(target: GuiBase2d) {
    return Hue.mount(() => {
        const counter = { count: createSignal(0) };
        return (
            <frame Size={UDim2.fromOffset(180, 44)}>
                <CounterContext value={counter}>
                    {() => <CounterButton />}
                </CounterContext>
            </frame>
        );
    }, target);
}
```

Each mount has its own signal. The button resolves inside the provider scope, and its `Text` accessor keeps the label up to date. Call the returned disposer when the view closes.

- [`createContext` API](/api/create-context)
- [`useContext` API](/api/use-context)
