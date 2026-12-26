import { test, expect } from "vitest";
import { modules } from "./registry";
test("only the periodic table is open", () => {
  expect(modules).toHaveLength(8);
  expect(modules.filter((m) => m.status === "open").map((m) => m.id)).toEqual([
    "periodic-table",
  ]);
});
