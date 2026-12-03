# Hue

A fresh Roblox-TS UI package. Start in `src/index.ts`.

Install dependencies with `bun install` and `bun install --cwd test`.

- `bun run test:place` builds `test/release.rbxlx`. Open it in Roblox Studio and press Play.
- `bun run test:dev` starts Rojo and watches Hue and the test scripts. Connect Studio with the Rojo plugin.

The test place compiles Hue directly from this checkout. The client smoke test lives in `test/src/client/index.client.ts`.
