// Internal
import Graph from "../graph";

// Render
import Root from "./root";

export default function mount(callback: () => Hue.Instance.Allowed, target?: Hue.Instance.Allowed) {
    return Root(() => {
        const view = callback();
        Graph.cleanup(() => view.Destroy());

        view.Parent = target;
    });
}
