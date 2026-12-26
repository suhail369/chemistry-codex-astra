import { entryFor } from "../data/core";
import { useState } from "react";
import { byZ } from "../data/elements";
import { tint, title } from "../table/PeriodicTable";
import { drag } from "./drag";
import type { Round } from "./types";
import { game as g } from "../strings/en";
import s from "./game.module.css";
export function Sort({ task, attempt }: Round<"sort">) {
  const [chosen, pick] = useState(0),
    [homes, set] = useState<Record<number, string>>({});
  function place(z: number, f: string) {
    if (z) {
      set({ ...homes, [z]: f });
      pick(0);
    }
  }
  return (
    <>
      <p>{g.select}</p>
      <div className={s.row}>
        {task.zs.map((z) => (
          <button
            key={z}
            className={s.sortTile}
            aria-pressed={chosen === z}
            aria-label={byZ(z).symbol + " " + byZ(z).name}
            {...drag(z, pick, place)}
          >
            <strong>{byZ(z).symbol}</strong> {byZ(z).name}
          </button>
        ))}
      </div>
      <div className={s.houses}>
        {task.families.map((f) => (
          <button
            aria-label={title(f)}
            style={tint(f)}
            key={f}
            data-drop={f}
            onClick={() => place(chosen, f)}
          >
            <svg
              viewBox="0 0 60 54"
              width="54"
              fill="var(--tint)"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            >
              <path d="M7 25L30 5 53 25V51H7Z" />
              <path d="M1 26L30 1 59 26M23 51V33H37V51" fill="white" />
            </svg>
            {title(f)}
            <span>
              {task.zs
                .filter((z) => homes[z] === f)
                .map((z) => byZ(z).symbol)
                .join(" · ") || "—"}
            </span>
          </button>
        ))}
      </div>
      <button
        className={s.primary}
        disabled={task.zs.some((z) => !homes[z])}
        onClick={() => {
          const wrong = task.zs.filter((z) => homes[z] !== byZ(z).family);
          attempt(
            wrong,
            wrong
              .map((z) =>
                [byZ(z).name + " → " + title(byZ(z).family), entryFor(z)?.hook]
                  .filter(Boolean)
                  .join(". "),
              )
              .join(" · "),
          );
        }}
      >
        {g.check}
      </button>
    </>
  );
}
