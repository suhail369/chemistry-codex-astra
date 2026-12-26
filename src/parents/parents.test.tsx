// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { PinGate } from "./PinGate";
import { summarise } from "./summary";
import type { Activity } from "../firebase/progress";
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  sessionStorage.clear();
});
const row = (day: string, missed: number[] = []): Activity => ({
  id: day,
  day,
  missed,
  at: new Date(day),
  moduleId: "periodic-table",
  type: "review",
  pack: null,
  correct: 0,
  total: 1,
  seconds: 60,
  finished: true,
});
test("counts distinct local days and ranks recent misses only", () => {
  const empty = { cards: [], packs: {} };
  expect(summarise(empty, [], "2027-05-10")).toMatchObject({
    hardest: [],
    askAtDinner: null,
    lastPlayed: null,
  });
  expect(
    summarise(
      empty,
      [
        row("2027-05-10", [1]),
        row("2027-05-10", [1, 6]),
        row("2027-05-04"),
        row("2027-04-10", [20, 20, 20]),
      ],
      "2027-05-10",
    ),
  ).toMatchObject({
    daysThisWeek: 2,
    minutesThisWeek: 3,
    hardest: [1, 6],
    lastPlayed: "2027-05-10",
  });
});
test("five misses pause input, correct PIN opens it, inactivity relocks", async () => {
  vi.useFakeTimers();
  render(
    <PinGate familyId="test" verify={async (pin) => pin === "1234"}>
      <p>Parent content</p>
    </PinGate>,
  );
  async function send(pin: string) {
    await act(async () => {
      fireEvent.change(screen.getByLabelText("Family PIN"), {
        target: { value: pin },
      });
      fireEvent.click(screen.getByRole("button", { name: "Unlock" }));
    });
  }
  for (let i = 0; i < 5; i++) await send("0000");
  expect(screen.queryByText("Parent content")).toBeNull();
  expect(
    (screen.getByRole("button", { name: "Unlock" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  act(() => vi.advanceTimersByTime(60000));
  await send("1234");
  expect(screen.getByText("Parent content")).toBeTruthy();
  act(() => vi.advanceTimersByTime(300000));
  expect(screen.queryByText("Parent content")).toBeNull();
});
