import { watch } from "node:fs";

let timer;
let compiling = false;
let pending = false;

function scheduleCompile() {
    clearTimeout(timer);
    timer = setTimeout(compile, 100);
}

async function compile() {
    if (compiling) {
        pending = true;
        return;
    }

    compiling = true;
    try {
        const build = Bun.spawn(["bun", "run", "compile"], {
            stdout: "inherit",
            stderr: "inherit",
        });
        await build.exited;
    } finally {
        compiling = false;
        if (pending) {
            pending = false;
            scheduleCompile();
        }
    }
}

for (const folder of ["src", "place/src"]) {
    watch(folder, { recursive: true }, scheduleCompile);
}
