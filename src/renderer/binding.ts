import { Node } from "../reactive/graph";
import { createCleanup, getOwner } from "../scope";

/** Explicitly marks a graph node as a reactive property. The node remains caller-owned. */
export interface Binding<T> { readonly kind: "HueBinding"; readonly node: Node; readonly _type?: T }
export function bind<T = defined>(node: Node): Binding<T> { return { kind: "HueBinding", node }; }
export function isBinding(value: unknown): value is Binding<unknown> {
    return typeIs(value, "table") && (value as Binding<unknown>).kind === "HueBinding";
}
/** Creates one dependent node, owned and removed by the current scope. */
export function observeBinding(binding: Binding<unknown>, apply: (value: defined) => void): void {
    assert(getOwner() !== undefined, "Bindings require an active root");
    const node = binding.node;
    const observer = node.owner.computed([node], values => values[0], apply);
    createCleanup(() => { if (observer.alive) node.owner.disposeNode(observer); });
}
