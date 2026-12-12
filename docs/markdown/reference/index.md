# Reference

Copyable examples for Hue's public methods. Each page focuses on using one method in a Roblox game project. Examples use the default `Hue` import. See [Luau support](/api/luau) for wrapper status.

## Reactivity

| Method | Example |
| --- | --- |
| [`createSignal`](/reference/create-signal) | Read and update a signal. |
| [`createMemo`](/reference/create-memo) | Derive a value from signals. |
| [`createEffect`](/reference/create-effect) | Run work when tracked values change. |
| [`root`](/reference/root) | Group reactive setup in a scope. |
| [`flush`](/reference/flush) | Process queued updates immediately. |
| [`untrack`](/reference/untrack) | Read a value without adding a dependency. |
| [`getScope`](/reference/get-scope) | Get the current owner. |
| [`onCleanup`](/reference/on-cleanup) | Register a callback for scope disposal. |
| [`onSettled`](/reference/on-settled) | Run a callback once after pending reactive updates finish. |
| [`runWithOwner`](/reference/run-with-owner) | Run a callback under a captured scope. |

## Context

| Method | Example |
| --- | --- |
| [`createContext`](/reference/create-context) | Share a signal across components. |
| [`useContext`](/reference/use-context) | Read a default or provider override. |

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
