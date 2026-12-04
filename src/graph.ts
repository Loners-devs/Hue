export class Scope {
    constructor(public readonly id: number) {}

    public disposed = false;

    public readonly contextValues = new Map<Hue.Context.Key, Hue.Context.Value>();
    public readonly cleanups: Hue.Scope.Cleanup[] = [];
    public readonly children: Scope[] = [];

    public parent?: Scope;
}

class Node<T> {
    constructor(
        public category: string,
        public name?: string,
    ) {}

    public cache?: T;

    public readonly children = new Set<Node<unknown>>();
    public readonly parents = new Set<Node<unknown>>();

    public flush?: () => void;

    public queued = false;

    public disposed = false;
    public stale = false;
}

let count = 0;

class NodeGraph {
    public listener?: Node<unknown>;
    public owner?: Scope;

    private queued: Node<unknown>[] = [];

    public flush() {
        let index = 0;

        function upstream(node: Node<unknown>): Node<unknown> | undefined {
            for (const parent of node.parents) {
                const earlier = upstream(parent);

                if (earlier) return earlier;
                if (parent.queued) return parent;
            }

            return undefined;
        }

        while (true) {
            const node = this.queued[index];
            if (!node) break;

            const ancestor = upstream(node);
            if (ancestor) {
                ancestor.queued = false;
                ancestor.flush?.();
            } else {
                node.queued = false;
                node.flush?.();

                index++;
            }
        }

        this.queued.clear();
    }

    public node<T>(category: string, name?: string) {
        return new Node<T>(category, name);
    }

    public scope(child?: boolean) {
        count++;

        const scope = new Scope(count);
        const currentScope = this.owner;
        if (child && currentScope) {
            scope.parent = currentScope;
            currentScope.children.push(scope);
        }

        return scope;
    }

    public run<T>(listener: Node<T>, callback: () => T) {
        const previousListener = this.listener;

        this.listener = listener;
        const result = callback();
        this.listener = previousListener;

        return result;
    }

    public track(node: Node<unknown>) {
        const listener = this.listener;
        if (!listener) return;

        if (!listener.children.has(node)) listener.children.add(node);
        node.parents.add(listener);
    }

    public untrack<T>(getter: Hue.Signal.Getter<T>) {
        const listener = this.listener;
        if (listener) this.listener = undefined;

        const result = getter();
        this.listener = listener;

        return result;
    }

    public notify(node: Node<unknown>) {
        if (node.disposed) return;

        for (const parent of node.parents) {
            if (parent.disposed || parent.queued) continue;

            this.queue(parent);
        }
    }

    public queue(node: Node<unknown>) {
        if (node.disposed) return;

        this.queued.push(node);
        node.queued = true;

        task.defer(() => this.flush());
    }

    public runWithOwner<T>(scope: Scope, callback: Hue.Signal.Getter<T>) {
        if (scope.disposed) return;

        const previous = this.owner;
        this.owner = scope;

        const [success, result] = pcall(callback);
        this.owner = previous;

        assert(success, `runWithOwner callback failed: ${tostring(result)}`);
        return result;
    }

    public onCleanup(callback: () => void) {
        const scope = this.owner;

        assert(scope, "onCleanup() needs an active root");
        scope.cleanups.push(callback);
    }

    public dispose(target: Node<unknown> | Scope) {
        if (target.disposed) return;
        target.disposed = true;

        if (target instanceof Scope) {
            let index = 0;

            while (target.children.size() > 0) {
                const child = target.children[index];
                if (!child) break;

                target.children.remove(0);
                this.dispose(child);
                index++;
            }

            index = 0;

            while (target.cleanups.size() > 0) {
                const cleanup = target.cleanups[index];
                const [ok, message] = pcall(cleanup);

                target.cleanups.remove(0);
                if (!ok) warn(message);
                index++;
            }
        } else {
            for (const parent of target.parents) {
                parent.children.delete(target);
            }
            target.parents.clear();
        }
    }
}

const Graph = new NodeGraph();
export default Graph;
