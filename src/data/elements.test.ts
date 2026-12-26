import { test, expect } from "vitest";
import { elements, byZ, gridPosition, type State } from "./elements";
test("has 118 elements in order", () => {
  expect(elements.map((e) => e.z)).toEqual(
    Array.from({ length: 118 }, (_, i) => i + 1),
  );
});
test("counts states", () => {
  const n = (s: State) => elements.filter((e) => e.state === s).length;
  expect([n("solid"), n("gas"), n("liquid"), n("unknown")]).toEqual([
    96, 11, 2, 9,
  ]);
});
test("uses the chosen spellings", () => {
  expect([13, 16, 55].map((z) => byZ(z).name)).toEqual([
    "Aluminium",
    "Sulphur",
    "Caesium",
  ]);
});
test.each([
  [1, 1, 1],
  [2, 1, 18],
  [5, 2, 13],
  [20, 4, 2],
  [21, 4, 3],
  [57, 9, 3],
  [71, 9, 17],
  [72, 6, 4],
  [80, 6, 12],
  [103, 10, 17],
  [104, 7, 4],
  [118, 7, 18],
])("element %i sits at row %i, column %i", (z, row, col) => {
  expect(gridPosition(z)).toEqual({ row, col });
});
test("no two elements share a cell", () => {
  expect(
    new Set(elements.map((e) => JSON.stringify(gridPosition(e.z)))).size,
  ).toBe(118);
});
