# story

Wrap a build callback as a UI Labs story. The callback receives a target `Frame` and returns a Hue view.

Use `story` when presenting a component in UI Labs. The simple overload accepts a build callback; the controlled overload accepts story metadata and UI Labs control definitions.

## Example

```tsx
import Hue from "@rbxts/hue";

export = Hue.story((target) => {
    return (
        <frame
            Size={new UDim2(1, 0, 1, 0)}
            BackgroundTransparency={1}
        />
    );
});
```

UI Labs passes its target `Frame` to the callback and Hue mounts the view there. You can also return a component such as `Hue.story(() => <Preview />)` if it renders a single root Instance. The example returns a full-size transparent frame. For the controlled overload's options and type signature, see the [`story` API](/api/story).

This example uses JSX; configure Hue as the JSX factory as shown in [Quick start](/getting-started).

## Bind UI Labs controls

```tsx
import Hue from "@rbxts/hue";
import { Boolean } from "@rbxts/ui-labs";

export = Hue.story(
    { name: "Status", controls: { online: Boolean(true) } },
    ({ controls }) => {
        const [online, setOnline] = controls.online;
        return (
            <textButton
                Size={UDim2.fromOffset(160, 40)}
                Text={() => online() ? "Online" : "Offline"}
                Activated={() => setOnline((value) => !value)}
            />
        );
    },
);
```

Each control supplies a getter and setter. Changing the control in UI Labs updates the signal. Clicking the button changes the local value. Hue ignores unchanged entries in later control snapshots and unsubscribes when the story unmounts.

## See also

- [`story` API](/api/story)
- [`create` example](/reference/create)
