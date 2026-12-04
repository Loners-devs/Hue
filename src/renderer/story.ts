// Packages
import type { FunctionStory, GenericStory, HKT, InferCreatedControls } from "@rbxts/ui-labs";
import { CreateControlStates, CreateGenericStory, UpdateControlStates } from "@rbxts/ui-labs";
import type { ReturnControls } from "@rbxts/ui-labs/src/ControlTypings/Typing";
import type { IntrinsicProps } from "@rbxts/ui-labs/src/Typing/Typing";
import type { GenericProps } from "@rbxts/ui-labs/src/Typing/Generic";

// reactive
import { Graph, Node } from "../reactive/graph";
import { createCleanup } from "../scope";

// Internal
import mount from "./mount";

type Build = (target: Frame) => JSX.Element;
type StoryOptions<C> = { name?: string; summary?: string; controls: C };
type ControlSignal<T> = [node: Node, write: (value: T) => void];
interface SignalType extends HKT {
    new: () => ControlSignal<this["T"]>;
}
type StoryProps<C extends ReturnControls> = IntrinsicProps &
    Omit<GenericProps<C>, "controls"> & {
        controls: InferCreatedControls<C, SignalType>;
    };
type ControlledBuild<C extends ReturnControls> = (props: StoryProps<C>) => JSX.Element;

function resolveView(view: JSX.Element): Hue.Instance.Allowed {
    assert(typeIs(view, "Instance"), "A Hue story must return a single Instance");
    return view;
}

export default function story(build: Build): FunctionStory;
export default function story<C extends ReturnControls>(
    options: StoryOptions<C>,
    build: ControlledBuild<C>,
): GenericStory<StoryOptions<C>>;
export default function story<C extends ReturnControls>(
    options: StoryOptions<C> | Build,
    build?: ControlledBuild<C>,
): FunctionStory | GenericStory<StoryOptions<C>> {
    if (typeIs(options, "function")) {
        return (target: Frame) => mount(() => resolveView(options(target)), target);
    }

    assert(build !== undefined, "A controlled story needs a build function");
    return CreateGenericStory<StoryOptions<C>>(options, (rawProps) => {
        const props = rawProps as IntrinsicProps & GenericProps<C>;

        return mount(() => {
            const graph = new Graph();
            createCleanup(() => graph.dispose());
            const lastControlValues = new Map<ControlSignal<unknown>, unknown>();
            const controls = CreateControlStates(props.converted, props.controls, (initial: unknown): ControlSignal<unknown> => {
                assert(initial !== undefined, "Story control values must be defined");
                const node = graph.source(initial as defined);
                const signal: ControlSignal<unknown> = [node, (value) => {
                    assert(value !== undefined, "Story control values must be defined");
                    graph.set(node, value as defined);
                }];
                lastControlValues.set(signal, initial);
                return signal;
            });

            createCleanup(
                props.subscribe((values) => {
                    UpdateControlStates(
                        controls,
                        props.converted,
                        values,
                        (signal: ControlSignal<unknown>, value: unknown) => {
                            // UI Labs sends the full snapshot, including untouched controls.
                            if (lastControlValues.get(signal) === value) return;
                            lastControlValues.set(signal, value);
                            const [, write] = signal;
                            write(value);
                        },
                    );
                }),
            );

            return resolveView(build({ ...props, controls }));
        }, props.target);
    });
}
