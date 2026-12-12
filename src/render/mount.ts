// Internal
import Graph from "../graph";

// Render
import Root from "./root";

export default function mount(callback: () => JSX.Element, target?: Hue.Instance.Allowed) {
    return Root(() => {
        let result: Hue.Instance.Child = callback();
        while (typeIs(result, "function")) {
            result = result();
        }

        assert(typeIs(result, "Instance"), "Hue.mount expects one root Instance");
        const view = result;
        Graph.onCleanup(() => view.Destroy());

        view.Parent = target;
    });
}
