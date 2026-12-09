export class Scope {
    constructor(public parent?: Scope) {}

    public readonly cleanups: Hue.Scope.Cleanup[] = [];
    public readonly children: Scope[] = [];

    public disposed = false;
}

class Node {
    constructor(
        public category: string,
        public name?: string,
    ) {}

    public readonly dependencies = new Set<Node>();
    public readonly subscribers = new Set<Node>();

    public flush?: () => void;
    public unobserved?: () => void;

    public queued = false;

    public disposed = false;
}

class NodeGraph {
    public currentScope?: Scope;
    public currentNode?: Node;

    public scope(parent?: Scope) {
        return new Scope(parent);
    }
    public node(category: string, name?: string) {
        return new Node(category, name);
    }

    public cleanup(callback: Hue.Scope.Cleanup) {
        const scope = this.currentScope;
        if (!scope || scope.disposed) return;

        scope.cleanups.push(callback);
    }

    public dispose(target: Scope | Node) {
        if (target.disposed) return;
        target.disposed = true;

        if (target instanceof Scope) {
            // Scope
        } else {
            // Node
        }
    }
}

const Graph = new NodeGraph();
export default Graph;
