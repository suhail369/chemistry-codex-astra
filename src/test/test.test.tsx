// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ChildContext } from "../people/ChildContext";
import { readDemo, demoRecorder } from "../people/demo";
import { packNumbers } from "../data/core";
import { byZ } from "../data/elements";
import { freshPack } from "../mission/session";
import {
  buildPackTest,
  buildTownTest,
  packTestPassed,
  townTestPassed,
  townTestOpen,
} from "./buildTest";
import { TestScreen } from "./TestScreen";
vi.mock("../activities/registry", () => ({
  ActivityView: ({ onDone }: { onDone: Function }) => (
    <>
      <button onClick={() => onDone({ correct: false, missed: [1] })}>
        miss
      </button>
      <button onClick={() => onDone({ correct: true, missed: [] })}>
        right
      </button>
    </>
  ),
}));
test("balanced pack and sort", () => {
  const tasks = buildPackTest(1, packNumbers[0], () => 0.2);
  expect(tasks.map((t) => t.kind)).toEqual([
    "find",
    "find",
    "build",
    "build",
    "home",
    "sort",
  ]);
  expect(new Set(tasks.flatMap((t) => ("z" in t ? [t.z] : [])))).toEqual(
    new Set(packNumbers[0]),
  );
  const sort = tasks[5];
  if (sort.kind !== "sort") throw Error();
  expect(new Set(sort.zs).size).toBe(4);
  expect(new Set(sort.zs.map((z) => byZ(z).family)).size).toBe(2);
  expect(sort.zs.every((z) => packNumbers[0].includes(z))).toBe(true);
});
test("town coverage and thresholds", () => {
  for (let i = 0; i < 25; i++) {
    const tasks = buildTownTest(Math.random);
    expect(
      ["find", "build", "home", "sort"].map(
        (k) => tasks.filter((t) => t.kind === k).length,
      ),
    ).toEqual([4, 4, 2, 2]);
    for (const pack of packNumbers)
      expect(tasks.some((t) => "z" in t && pack.includes(t.z))).toBe(true);
  }
  expect([3, 4].map(packTestPassed)).toEqual([false, true]);
  expect([8, 9].map(townTestPassed)).toEqual([false, true]);
  expect(
    [14, 15].map((n) => townTestOpen("2027-03-01", "2027-03-" + n)),
  ).toEqual([false, true]);
});
test("replay only misses then retry, never alter cards or reduce best", () => {
  localStorage.clear();
  const child = {
    id: "1",
    name: "Asha",
    icon: "Fox",
    introSeen: true,
    readAloud: false,
  };
  demoRecorder("1").save({
    pack: {
      key: "1",
      state: { ...freshPack("2027-01-01"), learned: true, bestScore: 5 },
    },
    missed: [],
    cards: [{ id: "symbol-1", box: 3, due: "2027-01-05" }],
  });
  const mount = () =>
    render(
      <MemoryRouter>
        <ChildContext.Provider
          value={{
            demo: true,
            child,
            family: {
              id: "preview",
              ownerUid: "preview",
              memberEmails: [],
              children: [child],
            },
            progress: readDemo("1"),
            switchChild: vi.fn(),
          }}
        >
          <TestScreen />
        </ChildContext.Provider>
      </MemoryRouter>,
    );
  const click = (v: string) => fireEvent.click(screen.getByText(v));
  const v = mount();
  for (let i = 0; i < 3; i++) click("miss");
  v.unmount();
  mount();
  for (let i = 0; i < 3; i++) click("right");
  expect(screen.getByText(/Nearly/)).toBeTruthy();
  expect(readDemo("1").packs["1"]).toMatchObject({ tries: 1, bestScore: 5 });
  click("Practise");
  expect(screen.getByText("Meet Hydrogen")).toBeTruthy();
  click("Next");
  for (let i = 0; i < 6; i++) click("right");
  expect(screen.getByText("Got it!")).toBeTruthy();
  expect(document.body.textContent).not.toMatch(/%|Ravi|❌/);
  expect(readDemo("1").packs["1"]).toMatchObject({ tries: 2, bestScore: 6 });
  expect(readDemo("1").cards).toEqual([
    { id: "symbol-1", box: 3, due: "2027-01-05" },
  ]);
});

test("every pack can generate a test using only elements learned so far", () => {
  for (let pack = 1; pack <= packNumbers.length; pack++) {
    const learned = packNumbers.slice(0, pack).flat();
    for (const random of [() => 0, () => 0.9, Math.random]) {
      const tasks = buildPackTest(pack, learned, random);
      expect(
        tasks
          .slice(0, 5)
          .flatMap((task) => ("z" in task ? [task.z] : []))
          .sort((a, b) => a - b),
      ).toEqual([...packNumbers[pack - 1]].sort((a, b) => a - b));
      const sorted = tasks[5];
      if (sorted.kind !== "sort") throw Error("Expected a sort question");
      expect(sorted.zs.every((z) => learned.includes(z))).toBe(true);
      expect(sorted.zs).toHaveLength(4);
    }
  }
});
