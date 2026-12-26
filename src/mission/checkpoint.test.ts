import { expect, test } from "vitest";
import type { Activity } from "../firebase/progress";
import { recoverMission } from "./checkpoint";

function mission(id: string, correct: number, missed: number[] = []): Activity {
  return {
    id,
    at: new Date(2026, 11, 26),
    day: "2026-12-26",
    moduleId: "periodic-table",
    type: "mission",
    pack: 1,
    correct,
    total: 15,
    missed,
    seconds: 27,
    finished: false,
  };
}

test("recovers the furthest legacy mission including questions corrected after a miss", () => {
  const original = mission("original", 3, [6]);
  const restart = { ...mission("restart", 0), at: new Date(2026, 11, 27) };
  expect(recoverMission([original, restart], 1, 5)).toEqual({
    index: 5,
    eventId: "original",
    correct: 3,
    missed: [6],
    seconds: 27,
    started: original.at.getTime(),
  });
  expect(recoverMission([mission("other-child", 1)], 1, 5)?.index).toBe(1);
});

test("maps completed scored activities past their associated Meet screen", () => {
  expect(recoverMission([mission("build", 2)], 1, 5)?.index).toBe(3);
  expect(recoverMission([mission("home", 3)], 1, 5)?.index).toBe(4);
  expect(
    recoverMission([{ ...mission("finished", 15), finished: true }], 1, 5),
  ).toBeNull();
});
