import { test, expect } from "vitest";
import { byZ } from "./elements";
import { core, packEntries } from "./core";
test("five sourced, short entries", () => {
  const entries = packEntries(1);
  expect(entries.map((e) => e.z)).toEqual([1, 6, 7, 8, 20]);
  for (const e of entries) {
    expect(e.say.split(" ").length).toBeLessThanOrEqual(12);
    expect(e.more.split(" ").length).toBeLessThanOrEqual(40);
    expect(e.sources.every((url) => url.startsWith("https://"))).toBe(true);
    expect(new Set([e.picture, ...e.decoys]).size).toBe(3);
  }
});
test("all six approved packs have five unique elements from at least two families", () => {
  const expected = [
    [1, 6, 7, 8, 20],
    [11, 17, 19, 26, 13],
    [29, 47, 79, 30, 50],
    [2, 10, 18, 12, 3],
    [14, 15, 16, 28, 53],
    [9, 5, 4, 80, 82],
  ];
  expect(expected.map((_, i) => packEntries(i + 1).map((e) => e.z))).toEqual(
    expected,
  );
  expect(new Set(core.map((e) => e.z)).size).toBe(30);
  expect(
    core
      .filter((e) => e.hazard)
      .map((e) => e.z)
      .sort((a, b) => a - b),
  ).toEqual([2, 3, 4, 9, 12, 15, 17, 80, 82]);
  for (const group of expected)
    expect(new Set(group.map((z) => byZ(z).family)).size).toBeGreaterThan(1);
  for (const e of core) {
    expect(e.say.split(" ").length).toBeLessThanOrEqual(12);
    expect(e.more.split(" ").length).toBeLessThanOrEqual(40);
    expect(e.sources.length).toBeGreaterThan(0);
  }
});
