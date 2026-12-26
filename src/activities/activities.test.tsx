// @vitest-environment jsdom
import { test, vi, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActivityView } from "./registry";
import { makeTiles } from "./Build";
import { homeHint } from "./Home";
import type { Task } from "./types";
afterEach(cleanup);
test.each(["K", "Na"])("balanced tray %s", (symbol) => {
  const tiles = makeTiles(symbol, () => 0);
  expect(new Set(tiles).size).toBe(6);
  expect(tiles.filter((v) => /[A-Z]/.test(v))).toHaveLength(3);
  for (const v of symbol) expect(tiles).toContain(v);
});
test("placement hints", () =>
  expect(
    [
      [3, 1],
      [4, 1],
      [3, 2],
      [5, 9],
    ].map(([row, col]) => homeHint(11, { row, col })),
  ).toEqual(["correct", "right-street", "right-row", "try-again"]));
for (const keyboard of [true, false])
  test("all five activities with " + (keyboard ? "keys" : "taps"), async () => {
    window.innerWidth = 390;
    const u = userEvent.setup();
    const run = async (task: Task, names: string[], missed: number[] = []) => {
      const done = vi.fn();
      const v = render(<ActivityView task={task} onDone={done} />);
      for (const name of names) {
        const b = screen.getByRole("button", { name });
        if (keyboard) {
          b.focus();
          await u.keyboard("{Enter}");
        } else await u.click(b);
      }
      expect(done).toHaveBeenCalledTimes(1);
      expect(done).toHaveBeenCalledWith({ correct: !missed.length, missed });
      v.unmount();
    };
    await run(
      {
        kind: "find",
        z: 1,
        options: ["Water", "Pencil", "Gold"],
        answer: "Water",
      },
      ["Gold", "Water"],
      [1],
    );
    await run(
      {
        kind: "pick",
        z: 1,
        options: ["H", "N", "C"],
        answer: "H",
        prompt: "Symbol",
      },
      ["H"],
    );
    await run({ kind: "home", z: 1 }, ["Nonmetal"]);
    await run({ kind: "build", z: 19, tiles: makeTiles("K", () => 0) }, [
      "a",
      "Big slot",
      "K",
      "Big slot",
      "Check",
    ]);
    await run(
      {
        kind: "sort",
        zs: [1, 6, 7, 20],
        families: ["nonmetal", "alkaline earth metal"],
      },
      [
        "H Hydrogen",
        "Nonmetal",
        "C Carbon",
        "Nonmetal",
        "N Nitrogen",
        "Nonmetal",
        "Ca Calcium",
        "Nonmetal",
        "Check",
        "Ca Calcium",
        "Alkaline earth metal",
        "Check",
      ],
      [20],
    );
  });
test("narrate the choices in order, then give only the missed clue", async () => {
  const read = vi.fn();
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  vi.stubGlobal("speechSynthesis", {
    getVoices: () => [{ lang: "en-IN" }],
    speak: read,
    cancel: vi.fn(),
  });
  try {
    const user = userEvent.setup();
    render(
      <ActivityView
        task={{
          kind: "sort",
          zs: [1, 6, 7, 20],
          families: ["nonmetal", "alkaline earth metal"],
        }}
        onDone={vi.fn()}
      />,
    );
    const tap = async (name: string) =>
      user.click(screen.getByRole("button", { name }));
    await tap("Read aloud");
    expect(read.mock.calls[0][0].text).toMatch(
      /Hydrogen.*Carbon.*Nitrogen.*Calcium.*nonmetal.*alkaline earth metal/i,
    );
    for (const n of ["H Hydrogen", "C Carbon", "N Nitrogen", "Ca Calcium"]) {
      await tap(n);
      await tap("Nonmetal");
    }
    await tap("Check");
    expect(screen.getByRole("status").textContent).toContain("canine teeth");
    await tap("Read aloud");
    expect(read.mock.calls.at(-1)?.[0].text).toContain("canine teeth");
    expect(read.mock.calls.at(-1)?.[0].text).not.toContain("hydro");
  } finally {
    vi.unstubAllGlobals();
  }
});
test("a delayed English voice enables the speaker", async () => {
  const engine = new EventTarget();
  let voices: { lang: string }[] = [];
  vi.stubGlobal("SpeechSynthesisUtterance", class {});
  vi.stubGlobal(
    "speechSynthesis",
    Object.assign(engine, { getVoices: () => voices, cancel: vi.fn() }),
  );
  try {
    render(
      <ActivityView
        task={{
          kind: "find",
          z: 1,
          answer: "Water",
          options: ["Gold", "Wire", "Water"],
        }}
        onDone={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Read aloud" })).toBeNull();
    voices = [{ lang: "en-IN" }];
    engine.dispatchEvent(new Event("voiceschanged"));
    expect(
      await screen.findByRole("button", { name: "Read aloud" }),
    ).toBeTruthy();
  } finally {
    vi.unstubAllGlobals();
  }
});
