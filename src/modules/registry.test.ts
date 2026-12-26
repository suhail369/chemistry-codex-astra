import { test, expect } from "vitest";
import { modules } from "./registry";
test("all eight phases are open", () => {
  expect(modules).toHaveLength(8);
  expect(modules.filter((m) => m.status === "open").map((m) => m.id)).toEqual([
    "periodic-table",
    "states",
    "atom",
    "mixtures",
    "bonds",
    "reactions",
    "acids",
    "detective",
  ]);
});
