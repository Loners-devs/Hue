import { Graph } from "./graph";
import root, { createCleanup, getOwner, runWithOwner } from "../scope";
type Source = { observers: Set<Computation> };
type Computation = Source & { deps: Set<Source>; dirty: boolean; effect: boolean; disposed: boolean; running: boolean; run: () => void; disposeRun?: () => void };
let listener: Computation | undefined;
let depth = 0;
let flushing = false;
const pending: Computation[] = [];
function track(source: Source) {
 if (listener && !listener.disposed) { source.observers.add(listener); listener.deps.add(source); }
}
function invalidate(source: Source) {
 for (const observer of source.observers) {
  if (observer.disposed || observer.dirty) continue;
  observer.dirty = true;
  if (observer.effect) pending.push(observer); else invalidate(observer);
 }
}
function flush() {
 if (flushing || depth > 0) return;
 flushing = true;
 const [ok, err] = pcall(() => {
  let steps = 0;
  while (pending.size() > 0) {
   const item = pending.shift()!;
   if (!item.disposed && item.dirty) {
    steps++; assert(steps < 10000, "reactive update cycle");
    const [success, failure] = pcall(() => item.run());
    if (!success) { pending.push(item); error(failure); }
   }
  }
 });
 flushing = false;
 if (!ok) error(err);
}
function computation(effect: boolean, callback: () => void): Computation {
 const owner = getOwner();
 const c: Computation = { observers: new Set(), deps: new Set(), dirty: true, effect, disposed: false, running: false, run: () => {} };
 c.run = () => {
  assert(!c.running, "reactive dependency cycle");
  c.running = true; c.dirty = false;
  for (const dep of c.deps) dep.observers.delete(c);
  c.deps.clear();
  const previous = listener; listener = undefined;
  c.disposeRun?.(); c.disposeRun = undefined;
  listener = c; depth++;
  const [ok, err] = pcall(() => {
   const execute = () => { c.disposeRun = root(callback); };
   if (owner) runWithOwner(owner, execute); else execute();
  });
  listener = previous; depth--; c.running = false;
  if (!ok) { c.dirty = true; error(err); }
 };
 if (owner) createCleanup(() => {
  c.disposed = true;
  for (const dep of c.deps) dep.observers.delete(c);
  c.deps.clear(); c.disposeRun?.(); c.disposeRun = undefined;
 });
 return c;
}
/** Graph notifications are collected before reactive effects are flushed. */
export function createSignal<T>(initial: T): LuaTuple<[() => T, (value: T | ((previous: T) => T)) => void]> {
 let value = initial;
 const source: Source = { observers: new Set() };
 const graph = new Graph();
 const node = graph.source(0);
 let version = 0;
 graph.computed([node], (v) => v[0], () => invalidate(source));
 let disposed = false;
 if (getOwner()) createCleanup(() => { disposed = true; graph.dispose(); });
 const get = () => { track(source); return value; };
 const set = (item: T | ((previous: T) => T)) => {
  const updated = typeIs(item, "function") ? (item as (previous: T) => T)(value) : item as T;
  if (updated === value) return;
  value = updated;
  if (!disposed) { graph.set(node, ++version); flush(); }
 };
 return $tuple(get, set);
}
export function createMemo<T>(calculate: () => T): () => T {
 let value: T;
 const c = computation(false, () => { value = calculate(); });
 c.run();
 return () => { if (c.dirty && !c.disposed) c.run(); track(c); return value; };
}
export function createEffect(callback: () => void): void {
 const c = computation(true, callback); c.run(); flush();
}
export function batch<T>(callback: () => T): T {
 depth++;
 const [ok, value] = pcall(callback);
 depth--;
 if (depth === 0) flush();
 if (!ok) error(value);
 return value as T;
}
export function untrack<T>(callback: () => T): T {
 const previous = listener; listener = undefined;
 const [ok, value] = pcall(callback); listener = previous;
 if (!ok) error(value);
 return value as T;
}
