// Run the actual Luau implementations under Lune, not JS stand-ins.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

function run(command: string, args: string[]) {
    const result = spawnSync(command, args, { stdio: "inherit" });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${command} failed with status ${result.status}`);
}

run("rotor", ["build", "--project", "bench.graph.tsconfig.json", "--type", "package"]);
const packages: Record<string, object> = {};
for (const name of readdirSync("node_modules/@rbxts-js")) {
    const base = `node_modules/@rbxts-js/${name}`;
    try {
        const project = JSON.parse(readFileSync(`${base}/default.project.json`, "utf8"));
        packages[project.name] = { $path: `${base}/${project.tree.$path}` };
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
}
const project = { name: "HueBenchmark", tree: { $className: "DataModel", ReplicatedStorage: {
    $className: "ReplicatedStorage", Hue: { $path: "bench/out" },
    "@rbxts": { $className: "Folder", react: { $path: "node_modules/@rbxts/react/src" }, jecs: { $path: "node_modules/@rbxts/jecs/src" } },
    "@rbxts-js": { $className: "Folder", ...packages },
} } };
const filename = "bench/project.json";
writeFileSync(filename, JSON.stringify(project));
run("lune", ["run", "bench/run.luau", filename, ...process.argv.slice(2)]);
