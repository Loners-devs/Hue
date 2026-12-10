import { existsSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";

const testsRoot = "out-tests/tests";
const absoluteTestsRoot = resolve(testsRoot);
const args = process.argv.slice(2);
const optionIndex = args.findIndex((arg) => arg.startsWith("-"));
const positional = optionIndex === -1 ? args : args.slice(0, optionIndex);
const options = optionIndex === -1 ? [] : args.slice(optionIndex);

let selectedRoot = testsRoot;
let nameFilters = positional;

if (positional.length > 0) {
	const candidate = resolve(absoluteTestsRoot, positional[0]);
	const isInsideTestsRoot = candidate.startsWith(absoluteTestsRoot + sep);
	if (isInsideTestsRoot && existsSync(candidate) && statSync(candidate).isDirectory()) {
	selectedRoot = `${testsRoot}/${positional[0]}`;
		nameFilters = positional.slice(1);
	}
}

const lunitArgs = [selectedRoot];
if (nameFilters.length > 0) {
	lunitArgs.push("--filter", nameFilters.join(" "));
}
lunitArgs.push(...options);

const result = spawnSync("lunit", lunitArgs, { stdio: "inherit" });
if (result.error) {
	console.error(`test: failed to start LUnit: ${result.error.message}`);
	process.exit(1);
}
process.exit(result.status ?? 1);
