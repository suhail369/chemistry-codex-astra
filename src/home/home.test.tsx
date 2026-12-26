// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Home, nextStop } from "./Home";
import { freshPack } from "../mission/session";
import { modules } from "../modules/registry";
import { ChildContext } from "../people/ChildContext";
const day = "2027-02-01";
test("priority and locks", () => {
  const due = { id: "symbol-1", box: 1, due: day } as const;
  const pack = { ...freshPack("2027-01-01"), learned: true };
  const passed = { ...pack, testPassedOn: "2027-01-02" };
  expect(nextStop({ cards: [], packs: {} }, day)).toBe("/mission/1");
  expect(nextStop({ cards: [due], packs: { 1: pack } }, day)).toBe("/test/1");
  expect(nextStop({ cards: [due], packs: { 1: passed } }, day)).toBe("/lab");
  expect(nextStop({ cards: [], packs: { 1: passed } }, day)).toBe("/mission/2");
  expect(
    nextStop(
      {
        cards: [],
        packs: {
          1: passed,
          2: passed,
          3: passed,
          4: passed,
          5: passed,
          6: passed,
        },
      },
      day,
    ),
  ).toBe("/test/town");
});
test("later titles are not links", () => {
  const child = {
    id: "1",
    name: "Asha",
    icon: "Fox",
    introSeen: false,
    readAloud: false,
  };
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
          progress: { cards: [], packs: {} },
          switchChild: vi.fn(),
        }}
      >
        <Home />
      </ChildContext.Provider>
    </MemoryRouter>,
  );
  expect(
    screen.getByRole("link", { name: modules[1].title }).getAttribute("href"),
  ).toBe("/states");
  for (const m of modules.slice(6))
    expect(
      screen.getByRole("link", { name: m.title }).getAttribute("href"),
    ).toBe(m.path);
  expect(screen.queryByText("Later")).toBeNull();
  expect(
    screen.getByText("Start Pack 1").closest("a")?.getAttribute("href"),
  ).toBe("/mission/1");
});
