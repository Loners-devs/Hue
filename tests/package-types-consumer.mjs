import { mkdtempSync, cpSync, symlinkSync, mkdirSync, writeFileSync, readdirSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';

// Build and pack a throwaway copy, then resolve the tarball from a consumer
// outside the repository. The repository's ambient declarations must not leak in.
const root = resolve(import.meta.dirname, '..');
const temp = mkdtempSync(join(tmpdir(), 'hue-package-types-'));
const pkg = join(temp, 'package');
const consumer = join(temp, 'consumer');
try {
  mkdirSync(pkg);
  for (const entry of ['src', 'package.json', 'index.d.ts', 'tsconfig.json', 'rokit.toml']) cpSync(join(root, entry), join(pkg, entry), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(pkg, 'node_modules'), 'dir');
  execFileSync('rotor', ['build', '--type', 'package'], { cwd: pkg, stdio: 'inherit' });
  const pack = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', temp], { cwd: pkg, encoding: 'utf8' }));
  assert.equal(pack.length, 1, 'npm pack must produce exactly one package');
  const packedFiles = new Set(pack[0].files.map(file => file.path));
  const testArtifacts = [...packedFiles].filter(path => /(^|\/)tests?(\/|$)/i.test(path) || /\.(?:test|spec)\.[^/]+$/i.test(path));
  assert.deepEqual(testArtifacts, [], `test artifacts in package: ${testArtifacts.join(', ')}`);
  const sourceManifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  for (const entry of [sourceManifest.main, sourceManifest.types]) {
    assert.ok(packedFiles.has(entry.replace(/^\.\//, '')), `missing public entry point: ${entry}`);
  }
  // Every non-test build artifact is public, including declarations and modules
  // referenced indirectly by entry points. Check the whole tree, not a snapshot.
  function checkBuildFiles(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      const name = relative(pkg, path).split(sep).join('/');
      if (/(^|\/)tests?(\/|$)/i.test(name) || /\.(?:test|spec)\.[^/]+$/i.test(name)) continue;
      if (entry.isDirectory()) checkBuildFiles(path);
      else if (entry.isFile() && !name.endsWith('.tsbuildinfo')) assert.ok(packedFiles.has(name), `missing build artifact: ${name}`);
    }
  }
  checkBuildFiles(join(pkg, 'out'));
  console.log(`Package contents verified: ${packedFiles.size} files; no test artifacts`);
  const archive = readdirSync(temp).find(name => name.endsWith('.tgz'));
  if (!archive) throw new Error('npm pack did not produce an archive');
  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ private: true }));
  // Install the packed package and only the consumer's TypeScript ambient types;
  // its runtime dependencies must come from the packed manifest, not this test.
  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund',
    join(temp, archive), '@rbxts/types@^1.0.964', '@rbxts/compiler-types@3.0.0-types.0'],
    { cwd: consumer, stdio: 'inherit' });
  const installed = join(consumer, 'node_modules', '@rbxts', 'hue');
  const manifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
  assert.ok(manifest.dependencies?.['@rbxts/ui-labs'], 'packed package must declare its UI Labs runtime dependency');
  const requireFromHue = createRequire(join(installed, 'package.json'));
  assert.ok(requireFromHue.resolve('@rbxts/ui-labs/package.json'), 'UI Labs must resolve from the installed package');
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({ compilerOptions: {
    target: 'ESNext', module: 'CommonJS', moduleResolution: 'Node', noLib: true,
    strict: true, jsx: 'react', jsxFactory: 'factory', typeRoots: ['./node_modules/@rbxts'],
    types: ['types', 'compiler-types'], skipLibCheck: true,
  }, include: ['consumer.tsx'] }));
  writeFileSync(join(consumer, 'consumer.tsx'), `import { create, createSignal, createMemo, createEffect, batch, untrack } from '@rbxts/hue';
const [count, setCount] = createSignal(0);
const double = createMemo(() => count() * 2);
createEffect(() => { double(); });
batch(() => setCount(untrack(count) + 1));
declare const factory: any;
const tag: Hue.Instance.Tag = 'frame';
const element: JSX.Element = <frame BackgroundTransparency={0.5} />;
create(tag)({ BackgroundTransparency: 0.5 });
// @ts-expect-error invalid JSX element
const bad = <not_a_roblox_class />;
// @ts-expect-error invalid JSX property
const badProp = <frame NotARealProperty={1} />;
`);
  execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '-p', consumer], { stdio: 'inherit' });
  console.log('External packed-package TypeScript consumer passed');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
