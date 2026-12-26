import { useState } from "react";
import {
  elements,
  gridPosition,
  families,
  type Family,
  type Element,
} from "../data/elements";
import { table as t } from "../strings/en";
import { Tile, tint, title } from "./PeriodicTable";
import s from "./table.module.css";
export function MiniMap({ family, z }: { family: Family; z?: number }) {
  return (
    <svg viewBox="0 0 108 60" aria-hidden="true">
      {elements.map((e) => {
        const { row, col } = gridPosition(e.z);
        return (
          <rect
            key={e.z}
            x={6 * (col - 1)}
            y={6 * (row - 1)}
            rx="1"
            width="5"
            height="5"
            fill={
              e.z === z
                ? "var(--ink)"
                : e.family === family
                  ? "var(--edge)"
                  : "#d8e0e4"
            }
          />
        );
      })}
    </svg>
  );
}
export function FamilyView({
  detailed = false,
  onPickFamily,
  onPick,
}: {
  detailed?: boolean;
  onPickFamily?: (f: Family) => void;
  onPick?: (e: Element) => void;
}) {
  const [expanded, set] = useState<Family | undefined>("nonmetal");
  return (
    <div data-testid="families" data-detailed={detailed} className={s.families}>
      <img src="/town.svg" alt="" />
      {families.map((f, i) => (
        <section key={f} style={tint(f)}>
          <button
            aria-expanded={expanded === f}
            onClick={() => {
              onPickFamily?.(f);
              set(expanded === f ? undefined : f);
            }}
          >
            <MiniMap family={f} />
            <span>
              {title(f)}
              <small>{t.nicknames[i]}</small>
            </span>
            <b>{expanded === f ? "−" : "+"}</b>
          </button>
          {expanded === f && (
            <div>
              {elements
                .filter((e) => e.family === f)
                .map((e) => (
                  <Tile
                    detailed={detailed}
                    key={e.z}
                    e={e}
                    pick={() => onPick?.(e)}
                  />
                ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
