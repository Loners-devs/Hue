# Hue

Hue is a very early, future-facing interface library for Roblox, written in roblox-ts and heavily based on SolidJS 2.0.

The library is still far from ready for general use. Its APIs, architecture, and behavior are expected to evolve significantly as development continues.

Start in `src/index.ts`.

From the Hue repo root, run `rokit install` and `bun install`. Then run `bun link` to register this checkout as `@rbxts/hue`, followed by `bun install --cwd place` to install the place dependencies.

- `bun run compile` compiles Hue first, then the test scripts.
- `bun run build` compiles both and writes `place/release.rbxlx`. Open it in Roblox Studio and press Play.
- `bun run dev` starts Rojo and reruns the ordered compile whenever either source tree changes. Connect Studio with the Rojo plugin to sync the open place. Run `build` to regenerate the saved file.
- `bun run ui` compiles Hue and the place, then opens the place's stories in roblox-ui-renderer.
- `bun run test` runs the Bun tests in `tests/`.
- `bun run bench` runs the starter benchmark entry point in `bench/`.

The test place imports `@rbxts/hue` just like a consumer. Its local dependency links to this checkout, so Rotor builds Hue first and the place picks up the freshly compiled package from `out/`. Rojo watches that output directory directly and mounts it under the place’s `@rbxts` folder so Studio receives package edits during development. The client smoke test lives in `place/src/client/index.client.ts`.
