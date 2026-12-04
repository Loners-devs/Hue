// Compile from a clean output directory, then run the Lunit suite under Lune.
for (const command of [
    ["bun", "run", "compile"],
    ["lune", "run", "node_modules/@rbxts/lunit/scripts/lunit.luau", "out/tests", "node_modules/@rbxts/lunit/out", "--setup", "src/tests/rendererMocks.luau"],
]) {
    const result = Bun.spawnSync(command, { stdout: "inherit", stderr: "inherit" });
    if (result.exitCode !== 0) process.exit(result.exitCode ?? 1);
}
