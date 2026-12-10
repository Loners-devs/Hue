# Reference

Copyable examples for Hue's public methods. Each page focuses on using one method in a Roblox game project. TypeScript snippets use the default `Hue` import and the project code style; Luau tabs are placeholders for the planned wrapper API.

## Reactivity

| Method | Example |
| --- | --- |
| [`createSignal`](/reference/create-signal) | Read and update a signal. |
| [`createMemo`](/reference/create-memo) | Derive a value from signals. |
| [`createEffect`](/reference/create-effect) | Run work when tracked values change. |
| [`root`](/reference/root) | Group reactive setup in a scope. |
| [`flush`](/reference/flush) | Process queued updates immediately. |

## Rendering

| Method | Example |
| --- | --- |
| [`create`](/reference/create) | Create a typed Roblox GUI Instance. |
| [`mount`](/reference/mount) | Mount a view under a GUI parent. |
| [`story`](/reference/story) | Create a UI Labs story. |

## JSX

| Export | Example |
| --- | --- |
| [`jsx`](/reference/jsx) | Use tags and components to build a UI tree. |
| [`Fragment`](/reference/fragment) | Group children without an extra Instance. |

For signatures, parameter descriptions, and return types, see the [API](/api/).
