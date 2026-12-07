import { $ } from "bun";

await $`rotor build -p tsconfig.build.json --type package`;
const packages = "bench/Packages/_Index";
if (!(await Bun.file(`${packages}/centau_vide@0.4.0/vide/src/root.luau`).exists()) ||
    !(await Bun.file(`${packages}/elttob_fusion@0.3.0/fusion/src/State/Value.luau`).exists()) ||
    !(await Bun.file(`${packages}/ffrostfall_fluid@0.7.0-rc.7/fluid/src/reactive/root.luau`).exists())) {
    await $`wally install`.cwd("bench");
}
await $`lune run bench/run`;
