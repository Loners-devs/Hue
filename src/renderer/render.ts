// Render
import createRoot from "./root";
import apply from "./apply";

export default function render(build: () => JSX.Element, target: Hue.Instance.Allowed) {
    return createRoot(() => apply(target, { children: build() }));
}
