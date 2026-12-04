import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
const source = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");
for (const obsolete of ["dynamicGraph", "createSignal", "createMemo", "createEffect"]) assert.ok(!source.includes(obsolete), `obsolete export or import: ${obsolete}`);
