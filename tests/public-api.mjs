import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
const source = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");
for (const obsolete of ["dynamicGraph"]) assert.ok(!source.includes(obsolete), `obsolete export or import: ${obsolete}`);

for (const name of ["createSignal", "createMemo", "createEffect", "batch", "untrack"]) assert.ok(source.includes(name), `missing reactive export: ${name}`);
