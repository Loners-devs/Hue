# Fragment

`Hue.Fragment` is the fragment factory value used by the JSX transform for `<>...</>` syntax. It groups multiple children without creating a Roblox Instance.

## Import

```ts
import Hue from "@rbxts/hue";
```

Set `jsxFragmentFactory` to `Hue.Fragment` in `tsconfig.json`.

## Type

```ts
const Fragment: {
    readonly kind: "Fragment";
};
```

`Fragment` is available as `Hue.Fragment` on the default object. It is not a named module export.

## Example

```tsx
const children = (
    <>
        <textLabel Text="First" />
        <textLabel Text="Second" />
    </>
);
```

## Return value

The Fragment factory collects the child values into an array. The children can then be passed to a parent GUI Instance.

## Luau equivalent

The Luau wrapper and its child-grouping API are planned. See [Luau API (planned)](/api/luau).

## Learn more

- [JSX factory](/api/jsx)
- [Fragment examples](/reference/fragment)
