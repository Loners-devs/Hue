class Node {
    constructor(
        public category?: string,
        public name?: string,
    ) {}

    public parents = new Map<Node, number>();
    public children = new Set<Node>();

    public callback?: () => void;

    public disposed = false;
    public queued = false;
    public stale = false;

    public version = 0;
}

class ReactiveGraph {
    public activeNode?: Node;

    public readonly queued: Array<Node | (() => void)> = [];

    public revision = 0;

    public readonly flush = <T>(callback?: () => T): T | void => {
        const result = callback?.();
        const queued = this.queued;

        let node = queued[0];
        if (node === undefined) return result;

        let index = 0;
        if (typeIs(node, "function")) {
            node();

            index = 1;
            node = queued[1];
            if (node === undefined) {
                queued.pop();
                return result;
            }
        }

        while (node !== undefined) {
            if (typeIs(node, "function")) node();
            else {
                node.queued = false;

                if (!node.disposed) node.callback?.();
            }

            index++;
            node = queued[index];
        }

        queued.clear();
        return result;
    };

    public createNode(category?: string, name?: string) {
        return new Node(category, name);
    }

    public track(node: Node) {
        const activeNode = this.activeNode;
        if (!activeNode) return;

        const version = node.version;

        if (!node.children.has(activeNode)) node.children.add(activeNode);
        if (activeNode.parents.get(node) !== version) activeNode.parents.set(node, version);
    }

    public run<T>(node: Node, callback: () => T) {
        const previousNode = this.activeNode;

        this.activeNode = node;
        const [success, result] = pcall(callback);
        this.activeNode = previousNode;

        if (success) return result;
        else error(result);
    }

    public notify(node: Node) {
        const queue = this.queued;
        for (const child of node.children) {
            if (child.disposed || child.queued) continue;

            queue.push(child);
            child.queued = true;
        }
    }

    public queue(nodeOrCallback: Node | (() => void)) {
        if (typeIs(nodeOrCallback, "function")) {
            const queued = this.queued;
            if (queued[0] === undefined) {
                queued[0] = nodeOrCallback;
                return;
            }

            this.queued.push(nodeOrCallback);
        } else {
            if (nodeOrCallback.queued || nodeOrCallback.disposed) return;
            this.queued.push(nodeOrCallback);
            nodeOrCallback.queued = true;
        }
    }

    public dispose(node: Node) {
        if (node.disposed) return;
        node.disposed = true;

        for (const [parent] of node.parents) {
            parent.children.delete(node);
        }
        node.parents.clear();
    }
}

const Graph = new ReactiveGraph();
export default Graph;
