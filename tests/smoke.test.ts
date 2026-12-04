import { expect, test } from "bun:test";
import Hue from "../src";

test("Hue exposes its package entry point", () => {
    expect(Hue).toBeDefined();
});
