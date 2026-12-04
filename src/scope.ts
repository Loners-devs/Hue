let currentScope: Hue.Scope.Object | undefined;
let count = 0;

export function disposeScope(scope: Hue.Scope.Object) {
    if (scope.disposed) return;
    scope.disposed = true;
    const parent = scope.parent;
    if (parent !== undefined) {
        const index = parent.children.indexOf(scope);
        if (index !== -1) parent.children.remove(index);
        scope.parent = undefined;
    }

    while (scope.children.size() > 0) {
        const child = scope.children.pop()!;
        disposeScope(child);
    }

    while (scope.cleanups.size() > 0) {
        const cleanup = scope.cleanups.pop()!;
        const [ok, message] = pcall(cleanup);

        if (!ok) warn(message);
    }
}

function createScope() {
    const scope: Hue.Scope.Object = {
        id: (count += 1),

        disposed: false,

        contextValues: new Map(),

        cleanups: [],
        children: [],
    };

    return scope;
}

export function createCleanup(cleanup: Hue.Scope.Cleanup): void {
    assert(currentScope !== undefined, "onCleanup() needs an active root");
    currentScope.cleanups.push(cleanup);
}

export function runWithOwner<T>(scope: Hue.Scope.Object, callback: Hue.Signal.Getter<T>) {
    if (scope.disposed) return;

    const previous = currentScope;
    currentScope = scope;

    const [success, result] = pcall(callback);
    currentScope = previous;

    assert(success, `runWithOwner callback failed: ${tostring(result)}`);
    return result;
}

export function getOwner() {
    return currentScope;
}

export function createChildScope() {
    if (!currentScope) return;

    const scope = createScope();
    scope.parent = currentScope;

    currentScope.children.push(scope);

    return scope;
}

export default function root(setup: () => void): Hue.Scope.Cleanup {
    const scope: Hue.Scope.Object = createScope();
    const previous = currentScope;

    scope.parent = previous;
    previous?.children.push(scope);

    currentScope = scope;
    const [ok, message] = pcall(setup);
    currentScope = previous;

    if (!ok) {
        disposeScope(scope);
        error(message);
    }

    return () => disposeScope(scope);
}
