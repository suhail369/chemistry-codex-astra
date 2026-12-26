import { test, expect } from "vitest";
import { packEntries } from "./core";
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
