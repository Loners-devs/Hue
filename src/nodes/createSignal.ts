// Internal
import Graph from "../graph";

export default function createSignal<T>(initialValue: T | (() => T)): Hue.Signal<T> {
    const node = Graph.node("createSignal");

    let value = typeIs(initialValue, "function") ? initialValue() : initialValue;

    function getter(): T {
        return value;
    }
    function setter(newValue: T | ((previous: T) => T)) {}

    return $tuple(getter, setter);
}
