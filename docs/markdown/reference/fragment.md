# Fragment

Use a Fragment when a component needs to return multiple children without adding a wrapper Instance.

## Example

::: code-group

```tsx [TypeScript]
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

```lua [Luau (planned)]
-- A Hue Luau wrapper is planned.
-- The Luau child-grouping API and this example will be added when that wrapper is defined.
```

:::

The Fragment returns its children as a group; it does not create a Roblox Instance. Configure `jsxFragmentFactory` as `Hue.Fragment` in `tsconfig.json`.

## See also

- [`Fragment` API](/api/fragment)
- [`jsx` example](/reference/jsx)
- [Quick start](/getting-started)
