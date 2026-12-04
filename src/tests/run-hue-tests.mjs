// Compile the current package before running the Lunit suite under Lune.
for (const command of [
    ["rotor", "build", "--type", "package"],
    ["lune", "run", "node_modules/@rbxts/lunit/scripts/lunit.luau", "out/tests", "node_modules/@rbxts/lunit/out"],
]) {
    const result = Bun.spawnSync(command, { stdout: "inherit", stderr: "inherit" });
    if (result.exitCode !== 0) {
        process.exit(result.exitCode ?? 1);
    }
}
