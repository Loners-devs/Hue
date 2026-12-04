# Context and JSX

A context provider must be created inside an active `root` (including a `mount`
callback). Calling a provider without an active root raises `context provider needs
an active root`, even if its children are already constructed or absent. To
construct components under the provider, pass a **lazy** `children`
prop. The function runs synchronously with the provider's value and may return an
instance or nested arrays of children (including other lazy children).

```tsx
const Theme = createContext("light");
const Label = () => <textlabel Text={useContext(Theme)} />;

root(() => {
    <Theme value="dark" children={() => <Label />} />;
});
```

The configured JSX transform eagerly evaluates ordinary nested JSX before calling
the provider. Therefore `<Theme value="dark"><Label /></Theme>` **does not**
make `Label` see `"dark"`: it sees the outer context or the default. Already-built
instances can be passed as children, but a provider cannot retroactively change
what their components observed. Nest providers with lazy `children` at each
boundary. The value is scoped, not reactive; recreate the relevant subtree to use
a different value.

Instances created with Hue's `create`/intrinsic JSX while a root is active are
owned by that scope and destroyed on disposal, including when setup fails. A
successful `mount` also destroys its returned view on disposal, including a view
constructed outside the root. Instances created directly with `new Instance` are
not automatically owned unless returned by `mount` or parented to an owned view.

If lazy child construction fails, the provider immediately disposes its child scope
and its Hue-owned instances and cleanups, restores the previous owner, and
propagates the error. Already-constructed instances outside that scope are not
automatically destroyed by this failure.
