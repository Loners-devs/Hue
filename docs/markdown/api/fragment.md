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

Use fragment syntax in TypeScript. The public object type omits the runtime factory value.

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

The Fragment factory collects the child values into an array. A parent GUI Instance can resolve and attach the array. Wrap a top-level fragment in a GUI Instance before returning it from `mount` or `story`.

## Learn more

- [JSX factory](/api/jsx)
- [Fragment examples](/reference/fragment)
