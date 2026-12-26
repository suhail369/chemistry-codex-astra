import { useState, useEffect } from "react";
import { byZ, elements, gridPosition, families } from "../data/elements";
import { tint, title } from "../table/PeriodicTable";
import { MiniMap } from "../table/FamilyView";
import { game as g } from "../strings/en";
import { drag } from "./drag";
import type { Round } from "./types";
import s from "./game.module.css";
export function homeHint(z: number, guess: { row: number; col: number }) {
  const p = gridPosition(z);
  return p.col === guess.col
    ? p.row === guess.row
      ? "correct"
      : "right-street"
    : p.row === guess.row
      ? "right-row"
      : "try-again";
}
export function Home({ task, attempt, missed, teach }: Round<"home">) {
  const [wide, set] = useState(window.innerWidth >= 900);
  useEffect(() => {
    const update = () => set(window.innerWidth >= 900);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const e = byZ(task.z),
    hint = teach || !!missed.length;
  function place(key: string) {
    if (wide) {
      const result = homeHint(e.z, gridPosition(+key));
      attempt(result === "correct" ? [] : [e.z], g.hint[result] + " " + e.z);
    } else attempt(key === e.family ? [] : [e.z], title(e.family));
  }
  const [selected, pick] = useState(false);
  return (
    <>
      <button
        className={s.letter}
        aria-pressed={selected}
        {...drag(
          e.z,
          () => pick(true),
          (_, key) => place(key),
        )}
      >
        {e.symbol} {hint && e.z}
      </button>
      {wide ? (
        <div className={s.mapScroll}>
          <div className={s.map}>
            <img src="/town.svg" alt="" />
            {elements.map((v) => {
              const { row, col } = gridPosition(v.z);
              return (
                <button
                  key={v.z}
                  data-drop={v.z}
                  data-hint={hint && v.z === e.z}
                  style={{ gridRow: row, gridColumn: col, ...tint(v.family) }}
                  onClick={() => place(String(v.z))}
                >
                  {v.z}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className={s.familyGrid}>
          {families.map((f) => (
            <button
              style={tint(f)}
              key={f}
              data-drop={f}
              data-hint={hint && f === e.family}
              onClick={() => place(f)}
            >
              <MiniMap family={f} />
              {title(f)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
