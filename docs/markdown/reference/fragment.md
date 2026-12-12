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

The fragment returns its children as an array. The frame resolves the component accessor and attaches each label. Mounts and stories can also return a fragment directly. Configure `jsxFragmentFactory` as `Hue.Fragment` in `tsconfig.json`.

## See also

- [`Fragment` API](/api/fragment)
- [`jsx` example](/reference/jsx)
- [Quick start](/getting-started)
