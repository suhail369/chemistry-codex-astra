import { useState } from "react";
import { byZ } from "../data/elements";
import { type Round, shuffle } from "./types";
import { drag } from "./drag";
import { game as g } from "../strings/en";
import s from "./game.module.css";
export function makeTiles(symbol: string, random = Math.random) {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const group = (set: string, first: string) => [
    first,
    ...shuffle(
      [...set].filter((v) => v !== first),
      random,
    ).slice(0, 2),
  ];
  return shuffle(
    [
      ...group(letters, symbol[0]),
      ...group(letters.toLowerCase(), symbol[1] ?? "a"),
    ],
    random,
  );
}
export function Build({ task, attempt, missed, teach }: Round<"build">) {
  const [slots, set] = useState(["", ""]),
    [chosen, pick] = useState("");
  const answer = byZ(task.z).symbol;
  function place(v: string, dest: string) {
    const i = Number(dest);
    if (!v || /[A-Z]/.test(v) === (i === 0))
      set(slots.map((old, j) => (i === j ? v : old)));
    pick("");
  }
  return (
    <>
      <p>{g.place}</p>
      <div className={s.row}>
        {[g.big, g.small].map((name, i) => (
          <button
            key={name}
            data-drop={i}
            className={s.slot}
            aria-label={name}
            onClick={() => place(chosen, String(i))}
          >
            {slots[i] || (
              <span>{teach || missed.length > 0 ? answer[i] : ""}</span>
            )}
          </button>
        ))}
      </div>
      <div className={s.tray}>
        {task.tiles.map((v) => (
          <button
            className={s.letter}
            key={v}
            disabled={slots.includes(v)}
            aria-pressed={chosen === v}
            {...drag(v, pick, place)}
          >
            {v}
          </button>
        ))}
      </div>
      <button
        className={s.primary}
        disabled={!slots[0]}
        onClick={() => {
          const correct = slots.join("") === answer;
          if (!correct) {
            set(["", ""]);
            pick("");
          }
          attempt(correct ? [] : [task.z], answer);
        }}
      >
        {g.check}
      </button>
    </>
  );
}
