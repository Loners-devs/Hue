import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

// Rotor emits imports relative to the Roblox DataModel. Adapt the compiled
// copies to the filesystem-backed script tree in Lunit's Lune runner.
const staging = mkdtempSync(join(tmpdir(), "hue-tests-"));
const lunit = "node_modules/@rbxts/lunit";
try {
    cpSync(join(lunit, "out"), join(staging, "lunit"), { recursive: true });
    const modules = [
        "reactive/graph.luau",
        "reactive/flush.luau",
        "reactive/createMemo.luau",
        "reactive/createSignal.luau",
        "reactive/createEffect.luau",
        "reactive/onSettled.luau",
        "reactive/onFlush.luau",
        "reactive/createSpring.luau",
        "scope.luau",
        "context.luau",
        "renderer/create.luau",
        "renderer/jsx.luau",
        "tests/heartbeat.luau",
        ...new Bun.Glob("**/*.test.luau").scanSync("out/client/hue/tests").map((file) => join("tests", file)),
    ];
    for (const file of modules) {
        const root = "script" + ".Parent".repeat(file.split("/").length);
        const source = readFileSync(join("out/client/hue", file), "utf8")
            .replace(
                /^local TS = require\(game:GetService\("ReplicatedStorage"\).*$/m,
                "local TS = _G[script]\nTS.generator = _G.hueTestGenerator",
            )
            .replaceAll('game:GetService("ReplicatedStorage"), "Client", "hue"', root)
            .replaceAll(
                'game:GetService("ReplicatedStorage"), "rbxts_include", "node_modules", "@rbxts", "lunit", "out"',
                root + ', "lunit"',
            )
            .replaceAll(
                'game:GetService("ReplicatedStorage"), "rbxts_include", "node_modules", "@rbxts", "services"',
                root + ', "tests", "heartbeat"',
            );

        const target = join(staging, file);
        mkdirSync(dirname(target), { recursive: true });
        const services = file === "renderer/create.luau" ? "local game = _G.hueTestGame\n" : "";
        writeFileSync(
            target,
            "local Color3, UDim2, Instance = _G.hueTestDatatypes.Color3, _G.hueTestDatatypes.UDim2, _G.hueTestDatatypes.Instance\n" +
                services +
                source,
        );
    }
    const run = Bun.spawnSync(
        [
            "lune",
            "run",
            "src/client/hue/tests/run-lunit.luau",
            join(staging, "tests"),
            join(staging, "lunit"),
        ],
        { stdout: "inherit", stderr: "inherit" },
    );
    process.exitCode = run.exitCode;
} finally {
    rmSync(staging, { recursive: true });
}
