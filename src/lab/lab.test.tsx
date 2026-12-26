// @vitest-environment jsdom
import { test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Lab } from "./Lab";
import { reviewTask } from "./questions";
import { readDemo, demoRecorder } from "../people/demo";
import { ChildContext } from "../people/ChildContext";
import type { Card } from "../review/schedule";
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
afterEach(() => {
  cleanup();
  localStorage.clear();
});
const due = "2020-01-01";
test("review choices match each box", () => {
  for (const box of [1, 2, 3, 4, 5] as const)
    for (const kind of ["symbol", "family"] as const) {
      const task = reviewTask({ id: `${kind}-1`, box, due }, [1], () => 0);
      if (kind === "symbol" && box > 2) expect(task.kind).toBe("build");
      else {
        if (task.kind !== "pick") throw Error();
        expect(task.options).toContain(task.answer);
        expect(new Set(task.options).size).toBe(box < 3 ? 3 : 6);
      }
    }
});
function start(cards: Card[]) {
  const child = {
    id: "1",
    name: "Asha",
    icon: "Fox",
    introSeen: true,
    readAloud: false,
  };
  demoRecorder("1").save({ correct: true, missed: [], cards });
  return render(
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
        <Lab />
      </ChildContext.Provider>
    </MemoryRouter>,
  );
}
const click = (v: string) => fireEvent.click(screen.getByText(v));
test("three answers persist even if closed", () => {
  const view = start(
    [1, 6, 7, 8, 20].flatMap((z) => [
      { id: `symbol-${z}` as const, box: 1 as const, due },
      { id: `family-${z}` as const, box: 1 as const, due },
    ]),
  );
  expect(document.body.textContent).not.toMatch(/missed days/i);
  click("right");
  click("right");
  click("right");
  view.unmount();
  expect(readDemo("1").cards.filter((c) => c.box === 2)).toHaveLength(3);
});
test("unscored repeat keeps box 1", () => {
  start([{ id: "symbol-1", box: 3, due }]);
  click("miss");
  click("right");
  expect(readDemo("1").cards[0].box).toBe(1);
  expect(screen.getByText("Review complete!")).toBeTruthy();
});
test("quiet day links to the table", () => {
  start([{ id: "symbol-1", box: 2, due: "2099-12-01" }]);
  expect(document.body.textContent).toContain("December");
  expect(screen.getByRole("link").getAttribute("href")).toBe("/table");
});
