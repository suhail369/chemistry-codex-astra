import { test, expect } from "vitest";
import { localDay, addDays } from "./day";
import {
  type Card,
  answer,
  newCard,
  dueCards,
  session,
  phaseComplete,
  canOpenNextPack,
} from "./schedule";
const c = (box: Card["box"], due = "2027-01-01", z = 1): Card => ({
  id: `symbol-${z}`,
  box,
  due,
});
const many = (n: number, box: Card["box"] = 1) =>
  Array.from({ length: n }, (_, i) => c(box, "2027-01-01", i + 1));

test("uses the local day just after midnight", () => {
  expect(localDay(new Date(2026, 11, 27, 0, 30))).toBe("2026-12-27");
});
test("new cards are due tomorrow", () => {
  expect(newCard("symbol-1", "2026-12-31")).toEqual({
    id: "symbol-1",
    box: 1,
    due: "2027-01-01",
  });
});
test.each([
  [1, 2, "2027-01-04"],
  [2, 3, "2027-01-08"],
  [3, 4, "2027-01-22"],
  [4, 5, "2027-03-02"],
  [5, 5, "2027-03-02"],
] as const)("right answer in box %i moves to box %i", (from, to, due) => {
  expect(answer(c(from), true, "2027-01-01")).toMatchObject({ box: to, due });
});
test("a missed card returns to box 1, due tomorrow", () => {
  expect(answer(c(4), false, "2027-01-01")).toMatchObject({
    box: 1,
    due: "2027-01-02",
  });
});
test("a long break gives one session of 10, oldest first, and keeps every card", () => {
  const cards = Array.from({ length: 40 }, (_, i) =>
    c(2, addDays("2027-01-01", i % 10), i + 1),
  );
  const s = session(cards, "2027-01-20");
  expect(s).toHaveLength(10);
  expect(s[0].due).toBe("2027-01-01");
  expect(dueCards(cards, "2027-01-20")).toHaveLength(40);
});
test("the next pack needs a passed test, 7 days, and 24 or fewer due", () => {
  const last = { startedOn: "2027-01-01", testPassed: true };
  expect(canOpenNextPack([], null, "2027-01-01")).toBe(true);
  expect(canOpenNextPack(many(24), last, "2027-01-08")).toBe(true);
  expect(canOpenNextPack(many(25), last, "2027-01-08")).toBe(false);
  expect(canOpenNextPack([], last, "2027-01-07")).toBe(false);
  expect(
    canOpenNextPack([], { ...last, testPassed: false }, "2027-01-08"),
  ).toBe(false);
});
test("the phase needs 48 locked cards and the town test", () => {
  expect(phaseComplete(many(48, 5), true)).toBe(true);
  expect(phaseComplete(many(47, 5), true)).toBe(false);
  expect(phaseComplete(many(48, 5), false)).toBe(false);
});
test("lower box first when due dates match", () =>
  expect(session([c(4), c(1)], "2027-01-01")[0].box).toBe(1));
