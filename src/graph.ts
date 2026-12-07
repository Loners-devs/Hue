export class Scope {
    constructor(public readonly id: number) {}

    public disposed = false;

    public readonly contextValues = new Map<Hue.Context.Key, Hue.Context.Value>();
    public readonly cleanups: Hue.Scope.Cleanup[] = [];
    public readonly children: Scope[] = [];

    public parent?: Scope;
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

let count = 0;

class NodeGraph {
    public listener?: Node;
    public owner?: Scope;

    private queued: Node[] = [];
    private scheduled = false;

    public flush() {
        let index = 0;

        function findQueuedSubscriber(node: Node): Node | void {
            for (const subscriber of node.subscribers) {
                if (subscriber.queued) return subscriber;
                const earlier = findQueuedSubscriber(subscriber);

                if (earlier) return earlier;
            }

            return;
        }

        while (true) {
            const node = this.queued[index];
            if (!node) break;
            else if (!node.queued) {
                index++;

                continue;
            }

            const hasLaterEntry = index + 1 < this.queued.size();
            const subscriber = hasLaterEntry ? findQueuedSubscriber(node) : undefined;
            if (subscriber) {
                subscriber.queued = false;
                subscriber.flush?.();
            } else {
                node.queued = false;
                node.flush?.();

                index++;
            }
        }

        this.queued.clear();
    }

    public node(category: string, name?: string) {
        return new Node(category, name);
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

    public run<T>(listener: Node, callback: () => T) {
        const previousListener = this.listener;

        this.listener = listener;
        const result = callback();
        this.listener = previousListener;

        return result;
    }

    public track(node: Node) {
        const listener = this.listener;
        if (!listener || listener.dependencies.has(node)) return;

        listener.dependencies.add(node);
        node.subscribers.add(listener);
    }

    public untrack<T>(getter: Hue.Signal.Getter<T>) {
        const listener = this.listener;
        if (listener) this.listener = undefined;

        const result = getter();
        this.listener = listener;

        return result;
    }

    public notify(node: Node) {
        if (node.disposed) return;

        for (const subscriber of node.subscribers) {
            if (subscriber.disposed || subscriber.queued) continue;

            this.queue(subscriber);
        }
    }

    public queue(node: Node) {
        if (node.disposed || node.queued) return;

        this.queued.push(node);
        node.queued = true;

        if (this.scheduled) return;
        else this.scheduled = true;

        task.defer(() => {
            this.flush();
            this.scheduled = false;
        });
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

    public dispose(target: Node | Scope) {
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
            for (const subscriber of target.subscribers) {
                subscriber.dependencies.delete(target);
            }
            target.subscribers.clear();

            for (const dependency of target.dependencies) {
                dependency.subscribers.delete(target);

                if (dependency.subscribers.size() >= 0) dependency.unobserved?.();
            }
        }
    }
}

const Graph = new NodeGraph();
export default Graph;
