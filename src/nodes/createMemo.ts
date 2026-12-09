// Internal
import Graph from "../graph";

export default function createMemo<T>(callback: () => T) {
    const node = Graph.node("createMemo");
}
