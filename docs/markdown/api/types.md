# Types

Hue's declarations add the `Hue` namespace and global `JSX` namespace to roblox-ts projects. These types are available alongside the default package import.

## Signals

| Type | Meaning |
| --- | --- |
| `Hue.Accessor<T>` | A function returning `T`. |
| `Hue.MaybeAccessor<T>` | A value or an accessor returning it. |
| `Hue.Signal<T>` | `LuaTuple` containing a getter and setter for `T`. |
| `Hue.Signal.Getter<T>` | `() => T`, a signal read function. |
| `Hue.Signal.Setter<T>` | Accepts `T` or `(previous: T) => T`. |
| `Hue.Signal.Options<T>` | Optional `name`, `equals`, and `unobserved` settings for `createSignal`. |

## Context

| Type | Meaning |
| --- | --- |
| `Hue.Context<T>` | A provider component that takes `Hue.Context.Props<T>` and returns `Hue.Instance.Allowed[]`. |
| `Hue.Context.Props<T>` | `{ value: T; children?: Hue.Instance.Child[] }`. |

See [`createContext`](./create-context) and [`useContext`](./use-context).

## Scopes and nodes

| Type | Meaning |
| --- | --- |
| `Hue.Scope` | The reactive ownership scope type. |
| `Hue.Scope.Cleanup` | `() => void`, used as a cleanup function. |
| `Hue.Node` | The reactive graph node type used by Hue's declarations. This is an implementation-level type. |

## GUI types

| Type | Meaning |
| --- | --- |
| `Hue.Instance.Allowed` | `GuiBase2d`, the Instance type accepted as a Hue view or mount target. |
| `Hue.Instance.Child` | `Allowed | Accessor<Child> | readonly Child[] | undefined`. |
| `Hue.Instance.Name` | Creatable Roblox class names assignable to `GuiBase2d`. |
| `Hue.Instance.Tag` | Lower camel-case tags mapped from `Hue.Instance.Name`. |
| `Hue.Instance.ClassByTag` | Mapping from a Hue tag to its Roblox class name. |
| `Hue.Instance.Events<I>` | Event callback properties for an Instance type. |
| `Hue.Instance.PropsFor<P>` | Optional properties whose values may be direct values or signal getters. |
| `Hue.Instance.Properties<T>` | Writable properties and event callbacks for a creatable GUI class. |
| `Hue.Instance.ParentProps<T>` | `Properties<T>` plus `children` and numeric child entries. |

## JSX types

| Type | Meaning |
| --- | --- |
| `JSX.Element` | `Hue.Instance.Allowed | readonly Hue.Instance.Child[] | Hue.Accessor<Hue.Instance.Child>`. |
| `JSX.IntrinsicElements` | Tag-to-props mapping used by TypeScript to type-check JSX tags. |

The runtime supplies `jsx` and `Fragment` for the JSX transform. Both are omitted from the public TypeScript object type. Configure `jsxFactory` and `jsxFragmentFactory` as `Hue.jsx` and `Hue.Fragment` in `tsconfig.json`.

## Luau types (planned)

The Luau wrapper is not defined yet, so it has no stable type reference. Its types will be documented separately from these TypeScript declarations. See [Luau API (planned)](/api/luau).
