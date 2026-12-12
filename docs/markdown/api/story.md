# story

Adapts a Hue view to a UI Labs story.

## Import

```ts
import Hue from "@rbxts/hue";
```

Or import the method directly:

```ts
import { story } from "@rbxts/hue";
```

## Type signatures

```ts
import type { FunctionStory, GenericStory } from "@rbxts/ui-labs";
import type { ReturnControls } from "@rbxts/ui-labs/src/ControlTypings/Typing";

type Build = (target: Frame) => JSX.Element;
type StoryOptions<Controls> = {
    name?: string;
    summary?: string;
    controls: Controls;
};
type ControlledBuild<Controls extends ReturnControls> = (props: StoryProps<Controls>) => JSX.Element;

function story(build: Build): FunctionStory;

function story<Controls extends ReturnControls>(
    options: StoryOptions<Controls>,
    build: ControlledBuild<Controls>,
): GenericStory<StoryOptions<Controls>>;
```

`StoryProps` and `ReturnControls` are inferred with types from `@rbxts/ui-labs`; Hue does not export those internal helper types.

## Parameters

### `build`

For the simple overload, a callback that receives the story's target `Frame` and returns a JSX element that resolves to one GUI Instance.

For the controls overload, a callback that receives UI Labs story props, including signal-backed controls, and returns a JSX element that resolves to one GUI Instance.

### `options`

Controls overload only. Accepts an optional `name`, optional `summary`, and required UI Labs `controls` definition.

## Return value

Returns a UI Labs `FunctionStory` or `GenericStory`, depending on the overload used.

## Caveats

`story` depends on the public types from `@rbxts/ui-labs`. Both overloads use [`mount`](./mount) to resolve component accessors in the story scope. Return a fragment to mount sibling elements directly into the story target.

## Learn more

- [Building UI examples](/reference/create)
- [UI Labs story examples](/reference/story)

## Related types

- [`JSX.Element`](/api/types#jsx-types)
- [`Hue.Signal.Getter<T>`](/api/types#signals)
- [`Hue.Signal.Setter<T>`](/api/types#signals)
