// @vitest-environment jsdom
import { afterEach, test, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { PeriodicTable, tileStatus, TableScreen } from "./PeriodicTable";
import { ElementCard } from "./ElementCard";
import { newCard } from "../review/schedule";
const changePlayer = vi.fn();
vi.mock("../people/ChildContext", async (original) => ({
  ...(await original<typeof import("../people/ChildContext")>()),
  useChild: () => ({
    child: { name: "Asha", icon: "Fox" },
    switchChild: changePlayer,
    progress: { cards: [] },
  }),
}));
afterEach(cleanup);
test("118 buttons, highlight, keyboard gaps and accessible names", () => {
  render(<PeriodicTable highlight="alkali metal" onPick={() => {}} />);
  const buttons = screen.getAllByRole("button");
  expect(buttons).toHaveLength(118);
  expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
  expect(
    screen.getByLabelText("Sodium, Na, number 11, alkali metal").dataset.dim,
  ).toBe("false");
  expect(buttons[0].dataset.dim).toBe("true");
  fireEvent.keyDown(buttons[0], { key: "ArrowRight" });
  expect(document.activeElement).toBe(buttons[1]);
});
test.each([899, 900])("responsive layout at %i", (width) => {
  window.innerWidth = width;
  render(
    <MemoryRouter initialEntries={["/table"]}>
      <Routes>
        <Route path="/table/:symbol?" element={<TableScreen />} />
      </Routes>
    </MemoryRouter>,
  );
  expect(!!screen.queryByTestId("families")).toBe(width === 899);
  expect(!!screen.queryByTestId("table")).toBe(width === 900);
});
test("dialog focus, details, escape and restoration", () => {
  const opener = document.createElement("button");
  document.body.append(opener);
  opener.focus();
  const close = vi.fn();
  const view = render(<ElementCard z={11} onClose={close} />);
  expect(screen.queryByText("Atomic mass")).toBeNull();
  expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(
    true,
  );
  fireEvent.click(screen.getByText("Tell me more"));
  expect(screen.getByText("Atomic mass")).toBeTruthy();
  const buttons = screen.getAllByRole("button").filter((b) => b !== opener);
  buttons.at(-1)!.focus();
  fireEvent.keyDown(buttons.at(-1)!, { key: "Tab" });
  expect(document.activeElement).toBe(buttons[0]);
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(close).toHaveBeenCalled();
  view.unmount();
  expect(document.activeElement).toBe(opener);
  opener.remove();
});
test("uncertain states", () => {
  render(<ElementCard z={118} onClose={() => {}} />);
  expect(screen.getByText("Nobody has made enough to be sure")).toBeTruthy();
});
test("two learned or locked cards light up tiles", () => {
  const a = newCard("symbol-1", "2027-01-01"),
    b = newCard("family-1", "2027-01-01");
  expect(tileStatus(1, [a])).toBe("outline");
  expect(tileStatus(1, [a, b])).toBe("learned");
  expect(
    tileStatus(1, [
      { ...a, box: 5 },
      { ...b, box: 5 },
    ]),
  ).toBe("locked");
});
test("switch player from an open card", () => {
  render(<ElementCard z={11} onClose={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Asha" }));
  expect(changePlayer).toHaveBeenCalledOnce();
});
test.each([390, 820, 1280])("toggle names and atomic masses at %i", (width) => {
  window.innerWidth = width;
  localStorage.removeItem("town.tileDetails");
  const mount = () =>
    render(
      <MemoryRouter initialEntries={["/table"]}>
        <TableScreen />
      </MemoryRouter>,
    );
  const view = mount();
  const toggle = screen.getByRole("switch", {
    name: "Names and atomic masses",
  });
  expect(screen.queryByText("Hydrogen")).toBeNull();
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-checked")).toBe("true");
  expect(screen.getByText("Hydrogen").closest("button")?.textContent).toContain(
    "1.008",
  );
  if (width >= 900) {
    expect(screen.getByText("Rutherfordium")).toBeTruthy();
    expect(screen.getByText("Sodium").closest("button")?.textContent).toContain(
      "22.990",
    );
  }
  view.unmount();
  mount();
  expect(screen.getByText("Hydrogen")).toBeTruthy();
  fireEvent.click(screen.getByRole("switch"));
  expect(screen.queryByText("Hydrogen")).toBeNull();
  expect(screen.queryByText("1.008")).toBeNull();
});
