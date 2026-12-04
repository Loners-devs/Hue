// Internal
import Graph from "./graph";

export default Graph.flush as {
    (): void;
    <T>(callback: () => T): T;
};
