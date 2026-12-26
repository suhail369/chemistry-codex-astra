import { describe, expect, test } from "vitest";
import { positions, samples, stateAt } from "./model";

describe("states of matter", () => {
  for (const sample of samples) {
    test(`${sample.name} transitions in order`, () => {
      expect(
        [
          sample.melt - 1,
          sample.melt,
          sample.melt + 1,
          sample.boil,
          sample.boil + 1,
        ].map((t) => stateAt(t, sample)),
      ).toEqual(["solid", "melting", "liquid", "boiling", "gas"]);
    });
  }
  test("the particle model keeps the same count", () => {
    expect(
      Object.values(positions).every((layout) => layout.length === 12),
    ).toBe(true);
  });
});
