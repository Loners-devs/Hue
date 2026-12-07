declare namespace Hue {
    type Signal<T> = LuaTuple<[Hue.Signal.Getter<T>, Hue.Signal.Setter<T>]>;
    namespace Signal {
        type Options<T> = {
            name?: string;

            equals?: (previous: T, current: T) => boolean;
            unobserved?: () => void;
        };
        type Setter<T> = (newValue: T | ((previous: T) => T)) => void;
        type Getter<T> = () => T;
    }

    namespace Memo {
        type Options<T> = {
            name?: string;

            equals?: (previous: T, currnet: T) => boolean;
            unobserved?: () => void;
        };
    }

    type Scope = import("./graph").Scope;
    namespace Scope {
        type Cleanup = () => void;
    }

    type Context<T> = (props: Hue.Context.Props<T>) => Hue.Instance.Allowed[] | undefined;
    namespace Context {
        type Props<T> = {
            value: T;
            children?: Array<Signal.Getter<Hue.Instance.Allowed>>;
        };
        type Value = { value: unknown };
        type Key = Hue.Context<never>;
    }

    namespace Instance {
        type Allowed = GuiBase2d;
        type Child = Allowed | readonly Child[] | undefined;

        type ClassByTag = {
            [K in Name as Uncapitalize<K>]: K;
        };

        type Tag = keyof ClassByTag;
        type Name = ExtractKeys<CreatableInstances, Allowed>;

        type MaybeSignal<T> = T | Signal.Getter<T>;
        type Events<I extends Instance> = {
            [K in InstanceEventNames<I>]?: I[K] extends RBXScriptSignal<infer Handler> ? Handler : never;
        };

        type PropsFor<P> = { [K in keyof P]?: MaybeSignal<P[K]> };
        type Properties<T extends Name> = PropsFor<WritableInstanceProperties<CreatableInstances[T]>> & Events<CreatableInstances[T]>;
        type ParentProps<T extends Name> = Properties<T> & {
            children?: Child;
            [index: number]: Child;
        };
    }
}

declare namespace JSX {
    type Element = Hue.Instance.Allowed | readonly Hue.Instance.Child[];

    type IntrinsicElements = {
        [Tag in Hue.Instance.Tag]: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[Tag]>;
    };
}
