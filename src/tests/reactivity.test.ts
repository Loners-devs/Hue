import { Assert, Test } from "@rbxts/lunit";
import { createSignal, createMemo, createEffect, batch, untrack } from "../index";
import root, { createCleanup } from "../scope";

class ReactivityTests {
 @Test public tracksDynamicDependenciesAndBatches() {
  const events: string[] = [];
  const dispose = root(() => {
   const [choose, setChoose] = createSignal(true);
   const [a, setA] = createSignal(1);
   const [b, setB] = createSignal(10);
   const value = createMemo(() => choose() ? a() : b());
   createEffect(() => { events.push(`${value()}`); });
   batch(() => { setChoose(false); setA(2); setB(11); });
   setA(3); setB(12);
  });
  dispose();
  Assert.equal(events.join(","), "1,11,12");
 }
 @Test public initialEffectWritesAndUntracking() {
  const seen: string[] = [];
  const dispose = root(() => {
   const [value, set] = createSignal(0);
   const [other, setOther] = createSignal(10);
   createEffect(() => { const v = value(); seen.push(`${v}:${untrack(other)}`); if (v === 0) set(1); });
   setOther(11); set(2);
  });
  dispose();
  Assert.equal(seen.join(","), "0:10,1:10,2:11");
 }
 @Test public diamondAndFailedEffectRetry() {
  const values: number[] = [];
  const dispose = root(() => {
   const [n, set] = createSignal(1);
   const left = createMemo(() => n() * 2);
   const right = createMemo(() => n() * 3);
   let fail = true;
   createEffect(() => { const total = left() + right(); if (total === 10 && fail) error("expected"); values.push(total); });
   const [ok] = pcall(() => set(2));
   Assert.equal(ok, false);
   fail = false;
   set(3);
  });
  dispose();
  Assert.equal(values.join(","), "5,15");
 }
 @Test public cleansUpAndAllowsWritesInEffects() {
  const events: string[] = [];
  let update: (v: number) => void = () => {};
  const dispose = root(() => {
   const [n, set] = createSignal(0); update = set;
   createEffect(() => { const v = n(); events.push(`${v}`); createCleanup(() => events.push(`clean${v}`)); if (v === 1) set(2); });
  });
  update(1); dispose(); update(3);
  Assert.equal(events.join(","), "0,clean0,1,clean1,2,clean2");
 }
}
export = ReactivityTests;
