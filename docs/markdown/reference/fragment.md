# Fragment

Use a Fragment when a component needs to return multiple children without adding a wrapper Instance.

## Example

```tsx
import Hue from "@rbxts/hue";

function Labels() {
    return (
        <>
            <textLabel Text="First" />
            <textLabel Text="Second" />
        </>
    );
}

const view = (
    <frame>
        <Labels />
    </frame>
);
```

The Fragment returns its children as a group; it does not create a Roblox Instance. Configure `jsxFragmentFactory` as `Hue.Fragment` in `tsconfig.json`.

## See also

- [`Fragment` API](/api/fragment)
- [`jsx` example](/reference/jsx)
- [Quick start](/getting-started)
