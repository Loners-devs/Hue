# Reactive fan-out benchmark

Run `bun run bench -- 500 100 21` with installed dependencies, Rotor and Lune.
The runner compiles only the current saved `src/reactive/graph.ts` into
`bench/out`, avoiding unrelated broken imports. The source is not copied or
replaced. Each sample prints raw phase timings, actual callback count and
checksum. One warmup per implementation precedes measured samples; order
rotates each sample. `bench/results.csv` contains one run with compiler banner
before its CSV header. Hash files identify graph source before and after.

Each trial creates one scalar and N observers, performs M distinct writes,
then disposes. Every trial verifies N*(M+1) callbacks and checksum
N*M*(M+1)/2. After disposal Vide and React receive an extra write and must not
notify; Hue must reject a write to its disposed graph. Setup includes initial
notifications; update time includes synchronous propagation; teardown includes
disposal. Each sample uses a fresh graph. Times are milliseconds.

Hue uses Graph.source, Graph.computed with identity calculation and sink,
Graph.set, and whole-graph Graph.dispose. Vide uses source/effect in production
single-evaluation mode (strict mode disabled). React uses createBinding and
internal __subscribeToBinding; React does not invoke subscribers on registration,
so the benchmark manually reads and notifies once per subscriber. These APIs do
different work and provide different semantics: this is not a like-for-like UI
rendering benchmark. Only immediate single-source fan-out is covered, not
batching, glitch freedom, reconciliation, rendering, or frame scheduling. Lune
and its headless shim are not Roblox Studio or device timings; GC, warmup,
shared host load and single-process correlation limit statistical inference.
A billion iterations were not attempted due to resource cost. Repeat independent
runs and measure representative workloads before generalizing.
