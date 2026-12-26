// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Setup } from "./Setup";
import { Welcome } from "./Welcome";
import { useChild } from "./ChildContext";
import { watchProgress } from "../firebase/progress";
import { createFamily, watchMyFamily } from "../firebase/family";
vi.mock("../firebase/family", () => ({
  createFamily: vi.fn(),
  canSetup: async () => false,
  watchMyFamily: vi.fn((cb: Function) => {
    cb(null);
    return () => {};
  }),
}));
vi.mock("../firebase/app", () => ({
  watchUser: (cb: Function) => {
    cb("adult");
  },
  logout: vi.fn(),
}));
vi.mock("../firebase/progress", () => ({
  watchProgress: vi.fn((_: string, _c: string, _m: string, cb: Function) => {
    cb({ cards: [], packs: {} });
  }),
}));
afterEach(cleanup);
const click = (name: string) => fireEvent.click(screen.getByText(name));
const enter = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
test("setup slots, pictures, PIN and duplicate names", () => {
  render(<Setup />);
  expect(screen.getAllByRole("textbox")).toHaveLength(2);
  click("Add another child");
  expect(screen.getAllByRole("textbox")).toHaveLength(3);
  expect(screen.getAllByLabelText("Fox")).toHaveLength(3);
  enter("PIN", "1234");
  enter("Repeat PIN", "1234");
  click("Create family");
  expect(screen.getByRole("alert")).toBeTruthy();
  enter("Name 1", "Asha");
  enter("Name 2", "asha");
  click("Create family");
  expect(screen.getByRole("alert").textContent).toMatch(/different/);
  enter("Name 2", "Ravi");
  click("Create family");
  expect(vi.mocked(createFamily).mock.calls[0][0]).toHaveLength(2);
});
test("unknown email gets invitation notice", async () => {
  render(
    <MemoryRouter initialEntries={["/who"]}>
      <Welcome>
        <div />
      </Welcome>
    </MemoryRouter>,
  );
  expect(
    await screen.findByText("Ask the family owner to invite you"),
  ).toBeTruthy();
  expect(screen.getByText("Sign out")).toBeTruthy();
});
function Game() {
  const { child } = useChild();
  return <div>Playing as {child.name}</div>;
}
test("invited adult goes straight to profiles, switching isolates progress", async () => {
  const family = {
    id: "f",
    ownerUid: "owner",
    memberEmails: [],
    children: ["Asha", "Ravi"].map((name) => ({
      id: name,
      name,
      icon: "Fox",
      readAloud: false,
      introSeen: false,
    })),
  };
  vi.mocked(watchMyFamily).mockImplementationOnce((cb) => {
    cb(family);
    return () => {};
  });
  render(
    <MemoryRouter initialEntries={["/welcome"]}>
      <Welcome>
        <Game />
      </Welcome>
    </MemoryRouter>,
  );
  expect(await screen.findByText("Who is playing?")).toBeTruthy();
  expect(screen.queryByText("Create family")).toBeNull();
  click("Asha");
  expect(await screen.findByText("Playing as Asha")).toBeTruthy();
  expect(vi.mocked(watchProgress).mock.calls.map((c) => c[1])).toEqual([
    "Asha",
  ]);
  click("Asha");
  await screen.findByText("Who is playing?");
  click("Ravi");
  expect(screen.queryByText("Playing as Asha")).toBeNull();
  expect(await screen.findByText("Playing as Ravi")).toBeTruthy();
});
