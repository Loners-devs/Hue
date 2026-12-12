// Internal
import Diagnostic from "./diagnostics";

export class Scope {
    constructor(public parent?: Scope) {}

    public readonly contexts = new Map<Hue.Context<any>, unknown>();
    public readonly cleanups = new Set<Hue.Scope.Cleanup>();
    public readonly children = new Set<Scope>();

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
    private settled = new Array<{ scope: Scope; callback: () => void | Hue.Scope.Cleanup }>();
    private pending = new Array<Node>();
    private flushing = false;

    public currentScope?: Scope;
    public currentNode?: Node;

    // Main
    public schedule() {
        if (!this.flushing) {
            task.defer(() => {
                this.flush();
            });
        }
    }
    public flush() {
        if (this.flushing) return;
        this.flushing = true;

        function deepSearch(node: Node) {
            for (const dependency of node.dependencies) {
                if (dependency.queued && !dependency.disposed) deepSearch(dependency);
            }

            if (!node.queued) return;
            node.queued = false;
            node.flush?.();
        }

        let index = 0;
        while (true) {
            const node = this.pending[index];
            if (!node) break;

            if (node.queued && !node.disposed) deepSearch(node);

            index++;
        }

        this.pending.clear();
        this.flushing = false;

        const settledSnapshot = this.settled;
        this.settled = [];

        for (const settled of settledSnapshot) {
            if (settled.scope.disposed || !settled.callback) continue;

            const cleanup = this.runWithOwner(settled.scope, settled.callback);
            if (cleanup) settled.scope.cleanups.add(cleanup);
        }
    }

    // Scope
    public scope(target?: boolean | Scope) {
        let parent: Scope | undefined;
        if (target instanceof Scope) parent = target;
        else parent = this.currentScope;

        const scope = new Scope(parent);
        if (parent) parent.children.add(scope);

        return scope;
    }
    public onSettled(callback: () => void | Hue.Scope.Cleanup) {
        const scope = this.currentScope;
        if (!scope) {
            warn(Diagnostic("onSettled", "No active scope. This callback will never run."));
            return;
        }

        this.schedule();

        return this.settled.push({ scope, callback });
    }

    public onCleanup(callback: Hue.Scope.Cleanup) {
        const scope = this.currentScope;
        if (!scope || scope.disposed) {
            warn(Diagnostic("onCleanup", "No active scope. This cleanup will never run"));
            return;
        }

        scope.cleanups.add(callback);
    }

    public getScope() {
        return this.currentScope;
    }
    public runWithOwner<T>(scope: Scope, accessor: Hue.Accessor<T>) {
        if (scope.disposed) {
            warn(Diagnostic("runWithOwner", "cannot execute a callback under a disposed owner."));
            return;
        }

        const previous = this.currentScope;

        this.currentScope = scope;
        const [success, result] = pcall(() => this.untrack(accessor));
        this.currentScope = previous;

        assert(success, `${result}`);
        return result;
    }

    // Node
    public node(category: string, name?: string) {
        return new Node(category, name);
    }
    public queue(node: Node) {
        if (node.disposed || node.queued) return;

        node.queued = true;
        this.pending.push(node);
        this.schedule();
    }

    public run<T>(node: Node, accessor: () => T) {
        this.unlink(node);

        const previous = this.currentNode;

        this.currentNode = node;
        const [success, result] = pcall(accessor);
        this.currentNode = previous;

        assert(success, `${result}`);
        return result;
    }

    public notify(node: Node) {
        if (node.disposed) return;

        for (const subscriber of node.subscribers) {
            this.queue(subscriber);
        }
    }
    public track(node: Node) {
        const currentNode = this.currentNode;
        if (node.disposed || !currentNode) return;

        node.subscribers.add(currentNode);
        currentNode.dependencies.add(node);
    }
    public untrack<T>(accessor: Hue.Accessor<T>) {
        const previous = this.currentNode;

        this.currentNode = undefined;
        const [success, result] = pcall(accessor);
        this.currentNode = previous;

        assert(success, `${result}`);
        return result;
    }

    public unlink(node: Node) {
        for (const dependency of node.dependencies) {
            dependency.subscribers.delete(node);
        }
        node.dependencies.clear();
    }

    // Universal
    public dispose(target: Scope | Node) {
        if (target.disposed) return;
        target.disposed = true;

        if (target instanceof Scope) {
            for (const cleanups of target.cleanups) {
                cleanups();
            }
            target.cleanups.clear();

            target.parent?.children.delete(target);
            target.parent = undefined;

            for (const child of target.children) {
                this.dispose(child);
            }
        } else {
            this.unlink(target);

            for (const subscriber of target.subscribers) {
                subscriber.dependencies.delete(target);
            }
            target.subscribers.clear();
        }
    }
}

const Graph = new NodeGraph();
export default Graph;
