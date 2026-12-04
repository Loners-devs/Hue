declare namespace Hue {
    type Animatable = Color3 | UDim2;

    namespace Scope {
        type Cleanup = () => void;

        type Children = Array<Hue.Scope.Object>;

        type Object = {
            id: number;
            disposed: boolean;

            cleanups: Array<Cleanup>;
            children: Hue.Scope.Children;

            parent?: Hue.Scope.Object;
            contextValues?: Map<Hue.Context.Object<any>, Hue.Context.Value>;
        };
    }

    namespace Signal {
        type Getter<T> = () => T;
        type Setter<T> = (value: T | ((previous: T) => T)) => void;

        type Object<T> = LuaTuple<[Hue.Signal.Getter<T>, Hue.Signal.Setter<T>]>;
    }

    namespace Memo {
        type Options<T> = {
            equals: (previous: T, current: T) => boolean;
        };
    }

    namespace Effect {
        type Options<T> = {
            defer?: boolean;
        };
    }

    namespace Context {
        type Child = Hue.Instance.Allowed | undefined | (() => Child) | readonly Child[];
        type Props<T> = { value: T; children?: Child };
        type Value = { value: any };

        type Object<T> = (props: Props<T>) => Hue.Instance.Allowed[];
    }

    namespace Instance {
        type Allowed = GuiBase2d;
        type Child = Allowed | readonly Child[] | undefined;

        type ClassByTag = {
            [K in Name as Lowercase<K>]: K;
        };

        type Tag = keyof ClassByTag;
        type Name = ExtractKeys<CreatableInstances, Allowed>;

        type MaybeSignal<T> = T | import("./renderer/binding").Binding<T>;
        type Events<I extends Instance> = {
            [K in InstanceEventNames<I>]?: I[K] extends RBXScriptSignal<infer Handler> ? Handler : never;
        };

        type PropsFor<P> = { [K in keyof P]?: MaybeSignal<P[K]> };
        type Properties<T extends Name> = PropsFor<WritableInstanceProperties<CreatableInstances[T]>> &
            Events<CreatableInstances[T]>;
        type ParentProps<T extends Name> = Properties<T> & {
            children?: Child;
            [index: number]: Child;
        };
    }
}

declare namespace JSX {
    type Element = Hue.Instance.Allowed | readonly Hue.Instance.Child[];

    interface ElementChildrenAttribute {
        children: {};
    }

    type IntrinsicElements = {
        [Tag in Hue.Instance.Tag]: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[Tag]>;
    };
}
