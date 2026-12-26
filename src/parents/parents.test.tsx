// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { PinGate } from "./PinGate";
import { Manage } from "./Manage";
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

test("invited adults can edit profiles while owner controls stay hidden", () => {
  const child = {
    id: "child",
    name: "Asha",
    icon: "Fox",
    introSeen: false,
    readAloud: false,
  };
  const family = {
    id: "family",
    ownerUid: "owner",
    memberEmails: [],
    children: [child],
  };
  render(<Manage family={family} owner={false} />);
  fireEvent.click(screen.getByText("Edit Asha"));
  expect(
    within(screen.getByText("Edit Asha").closest("details")!).getByLabelText(
      "Child’s name",
    ),
  ).toBeTruthy();
  expect(screen.queryByText("Remove Asha")).toBeNull();
  expect(screen.queryByText("Invite an adult")).toBeNull();
  expect(screen.queryByText("Change or reset PIN")).toBeNull();
});
test("owner must type the exact name and an eleventh child is refused", () => {
  const children = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    name: `Player ${i}`,
    icon: "Fox",
    introSeen: false,
    readAloud: false,
  }));
  render(
    <Manage
      family={{ id: "family", ownerUid: "owner", memberEmails: [], children }}
      owner
    />,
  );
  fireEvent.click(screen.getByText("Edit Player 0"));
  fireEvent.click(screen.getByText("Remove Player 0"));
  const removal = within(
    screen.getByText("Remove Player 0").closest("details")!,
  );
  const remove = removal.getByRole("button", {
    name: "Remove child and progress",
  });
  expect((remove as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(removal.getByLabelText("Type the child’s name to confirm"), {
    target: { value: "Player 0" },
  });
  expect((remove as HTMLButtonElement).disabled).toBe(false);
  fireEvent.click(screen.getByText("Edit Player 0"));
  const add = within(screen.getByText("Add a child").closest("details")!);
  fireEvent.change(add.getByLabelText("Child’s name"), {
    target: { value: "Player 10" },
  });
  fireEvent.click(add.getByRole("button", { name: "Save child" }));
  expect(screen.getByText("A family can have up to 10 children.")).toBeTruthy();
});
