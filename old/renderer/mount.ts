// Reactive
import Root, { createCleanup } from "../scope";

export default function mount(callback: () => Hue.Instance.Allowed, target?: Hue.Instance.Allowed) {
    return Root(() => {
        const view = callback();
        createCleanup(() => view.Destroy());

        view.Parent = target;
    });
}
