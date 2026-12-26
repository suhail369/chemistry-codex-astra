// @vitest-environment jsdom
import { test, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ChildContext } from "../people/ChildContext";
import { Mission, missionCards } from "./Mission";
import { packEntries } from "../data/core";
import { readDemo } from "../people/demo";
afterEach(() => {
  cleanup();
  localStorage.clear();
});
const child = {
  name: "Asha",
  icon: "Fox",
  id: "1",
  introSeen: false,
  readAloud: false,
};
function start(seen = false) {
  const value = {
    child: { ...child, introSeen: seen },
    family: {
      id: "preview",
      ownerUid: "preview",
      memberEmails: [],
      children: [child],
    },
    progress: readDemo("1"),
    switchChild: vi.fn(),
    demo: true,
  };
  return render(
    <MemoryRouter>
      <ChildContext.Provider value={value}>
        <Mission />
      </ChildContext.Provider>
    </MemoryRouter>,
  );
}
test("only new players see the spoon", () => {
  start();
  expect(screen.getByText("Everything is made of tiny bits.")).toBeTruthy();
  cleanup();
  start(true);
  expect(screen.queryByText("Everything is made of tiny bits.")).toBeNull();
});
test("preserve start date on interruption, no cards until finished", () => {
  start(true);
  const date = readDemo("1").packs["1"].startedOn;
  fireEvent.click(screen.getByText("Gold"));
  expect(screen.getByRole("status").textContent).toContain(
    "Good guess. Let's find out.",
  );
  cleanup();
  start(true);
  expect(readDemo("1").packs["1"].startedOn).toBe(date);
  expect(readDemo("1").cards).toEqual([]);
});
test("two new cards per element due tomorrow, never reset on replay", () => {
  const entries = packEntries(1);
  const cards = missionCards(entries, [], "2027-01-01");
  expect(cards).toHaveLength(10);
  expect(cards.every((c) => c.due === "2027-01-02")).toBe(true);
  expect(missionCards(entries, cards, "2027-01-02")).toEqual([]);
});
