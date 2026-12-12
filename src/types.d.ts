declare namespace Hue {
    type Accessor<T> = () => T;
    type MaybeAccessor<T> = T | Hue.Accessor<T>;

    type Signal<T> = LuaTuple<[Hue.Signal.Getter<T>, Hue.Signal.Setter<T>]>;
    namespace Signal {
        type Options<T> = {
            name?: string;

            equals?: (current: T, previous: T) => boolean;
            unobserved?: () => void;
        };

        type Setter<T> = (newValue: T | ((previous: T) => T)) => void;
        type Getter<T> = Hue.Accessor<T>;
    }

    type Context<T> = (props: Hue.Context.Props<T>) => Hue.Instance.Allowed[];
    namespace Context {
        type Props<T> = { value: T; children?: Hue.Instance.Child };
    }

    type Node = import("./graph").Node;
    type Scope = import("./graph").Scope;
    namespace Scope {
        type Cleanup = () => void;
    }

    namespace Instance {
        type Allowed = GuiBase2d;
        type Child = Allowed | ((parent: Instance) => Child) | readonly Child[] | undefined;

        type ClassByAllowed<T extends Allowed> = ExtractKeys<Pick<CreatableInstances, Name>, T>;
        type ClassByTag = {
            [K in Name as Uncapitalize<K>]: K;
        };

        type Tag = keyof ClassByTag;
        type Name = ExtractKeys<CreatableInstances, Allowed>;

        type Events<I extends Instance> = {
            [K in InstanceEventNames<I>]?: I[K] extends RBXScriptSignal<infer Handler> ? Handler : never;
        };

        type MaybeSignal<T> = T | Signal.Getter<T>;
        type PropsFor<P> = { [K in keyof P]?: MaybeSignal<P[K]> };
        type Properties<T extends Name> = PropsFor<WritableInstanceProperties<CreatableInstances[T]>> & Events<CreatableInstances[T]>;
        type ParentProps<T extends Name> = Properties<T> & {
            children?: Child;
            [index: number]: Child;
        };
    }
}

declare namespace JSX {
    type Element = Hue.Instance.Allowed | readonly Hue.Instance.Child[] | Hue.Accessor<Hue.Instance.Child>;

    interface ElementChildrenAttribute {
        children: unknown;
    }

    type IntrinsicElements = {
        [Tag in Hue.Instance.Tag]: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[Tag]>;
    };
}
