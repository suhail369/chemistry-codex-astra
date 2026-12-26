import { createElement as h, useState, useRef } from "react";
import { Build } from "./Build";
import { Find } from "./Find";
import { Home } from "./Home";
import { Pick } from "./Pick";
import { Sort } from "./Sort";
import { game as g } from "../strings/en";
import { byZ, families } from "../data/elements";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import type { ActivityProps, Task, Round } from "./types";
import s from "./game.module.css";
const registry = {
  build: Build,
  find: Find,
  home: Home,
  pick: Pick,
  sort: Sort,
};
function prompt(task: Task) {
  if (task.kind === "sort") return g.sort;
  if (task.kind === "pick") return task.prompt;
  const name = byZ(task.z).name;
  return task.kind === "home" ? g.locate(name) : g[task.kind](name);
}
function narration(task: Task) {
  const question = prompt(task);
  switch (task.kind) {
    case "build":
      return [
        question,
        g.place,
        task.tiles
          .map((v) => (v === v.toUpperCase() ? g.capital : g.lower) + " " + v)
          .join(". "),
      ].join(" ");
    case "sort":
      return [
        question,
        g.select,
        ...task.zs.map((z) => byZ(z).name),
        ...task.families,
      ].join(". ");
    case "home":
      return (
        question +
        " " +
        (window.innerWidth >= 900
          ? g.chooseHouse
          : [g.chooseFamily, ...families].join(". "))
      );
    case "find":
    case "pick":
      return question + " " + task.options.join(". ");
  }
}
export function ActivityView({
  task,
  onDone,
  guess,
  hook,
  teach,
}: ActivityProps) {
  const [missed, set] = useState<number[]>([]),
    [hint, show] = useState("");
  const finished = useRef(false);
  function attempt(errors: number[], text = "") {
    if (finished.current) return;
    if (errors.length) {
      play("not-yet");
      if (!missed.length) set(errors);
      show(text);
      return;
    }
    finished.current = true;
    play("right");
    onDone({ correct: !missed.length, missed });
  }
  const instruction = prompt(task);
  const message = missed.length
    ? [guess ? g.guess : g.notYet, hint, hook].filter(Boolean).join(" ")
    : "";
  const Activity = registry[task.kind] as React.ComponentType<
    Round<Task["kind"]>
  >;
  return h(
    "section",
    { className: s.game },
    h(
      "div",
      { className: s.prompt },
      h("h1", null, instruction),
      h(Speaker, { text: message || narration(task) }),
    ),
    message && h("div", { role: "status", className: s.feedback }, message),
    h(Activity, { task, missed, attempt, teach }),
  );
}
