import { useEffect, useState, useRef, type CSSProperties } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  elements,
  gridPosition,
  families,
  type Family,
  type Element,
} from "../data/elements";
import { useChild } from "../people/ChildContext";
import type { Card } from "../review/schedule";
import { table as t } from "../strings/en";
import { FamilyView } from "./FamilyView";
import { ElementCard } from "./ElementCard";
import s from "./table.module.css";
export function tileStatus(z: number, cards: Card[]) {
  const pair = ["symbol", "family"].map((k) =>
    cards.find((c) => c.id === k + "-" + z),
  );
  return pair.every((c) => c?.box === 5)
    ? "locked"
    : pair.every(Boolean)
      ? "learned"
      : "outline";
}
export function tint(f: Family) {
  const i = families.indexOf(f);
  return {
    "--tint": "var(--f" + i + ")",
    "--edge": "var(--e" + i + ")",
  } as CSSProperties;
}
export const title = (v: string) => v[0].toUpperCase() + v.slice(1);
// Keep up to five significant digits without adding precision to the source.
function tileMass(mass: string) {
  const value = Number(mass);
  return mass.replace(".", "").length > 5 ? value.toPrecision(5) : mass;
}
export function Tile({
  detailed = false,
  e,
  active = true,
  dim = false,
  labels = true,
  pick,
  full = false,
}: {
  detailed?: boolean;
  e: Element;
  active?: boolean;
  dim?: boolean;
  labels?: boolean;
  pick: () => void;
  full?: boolean;
}) {
  const { progress } = useChild();
  const state = tileStatus(e.z, progress.cards);
  const pos = gridPosition(e.z);
  const mass = labels && detailed ? tileMass(e.mass) : null;
  return (
    <button
      className={s.tile}
      data-z={e.z}
      data-detailed={!!mass}
      data-long={e.name.length > 10}
      data-dim={dim}
      data-state={state}
      tabIndex={active ? 0 : -1}
      aria-label={[
        ...(mass
          ? [e.symbol + " " + e.name + " " + mass + " " + t.massUnits]
          : [e.name, e.symbol]),
        t.number + " " + e.z,
        e.family,
        ...(state === "outline" ? [] : [t[state]]),
      ].join(", ")}
      style={{
        ...tint(e.family),
        ...(full ? { gridColumn: pos.col, gridRow: pos.row } : {}),
      }}
      onClick={pick}
    >
      {labels && e.symbol}
      {mass && (
        <>
          {" "}
          <span className={s.tileName}>{e.name}</span>{" "}
          <span className={s.tileMass}>{mass}</span>
        </>
      )}
      {state === "locked" && <b>✓</b>}
    </button>
  );
}
type Cell = { row: number; col: number; z: number | null };
export function PeriodicTable({
  detailed = false,
  highlight,
  onPick,
  labels = true,
}: {
  detailed?: boolean;
  highlight?: Family;
  onPick: (cell: Cell) => void;
  labels?: boolean;
}) {
  const [active, set] = useState(1);
  return (
    <div
      className={s.grid}
      data-testid="table"
      data-detailed={detailed}
      onFocus={(ev) => {
        const z = Number(ev.target.dataset.z);
        if (z) set(z);
      }}
      onKeyDown={(ev) => {
        const movement: Record<string, number[]> = {
          ArrowRight: [0, 1],
          ArrowLeft: [0, -1],
          ArrowUp: [-1, 0],
          ArrowDown: [1, 0],
        };
        if (!movement[ev.key]) return;
        ev.preventDefault();
        const [dr, dc] = movement[ev.key];
        let { row, col } = gridPosition(active);
        while (true) {
          row += dr;
          col += dc;
          if (row < 1 || row > 10 || col < 1 || col > 18) return;
          const next = elements.find((e) => {
            const p = gridPosition(e.z);
            return p.row === row && p.col === col;
          });
          if (next) {
            ev.currentTarget
              .querySelector<HTMLButtonElement>('[data-z="' + next.z + '"]')
              ?.focus();
            return;
          }
        }
      }}
    >
      <img src="/town.svg" className={s.town} alt="" />
      {elements.map((e) => (
        <Tile
          key={e.z}
          full
          detailed={detailed}
          e={e}
          active={active === e.z}
          labels={labels}
          dim={!!highlight && highlight !== e.family}
          pick={() => onPick({ ...gridPosition(e.z), z: e.z })}
        />
      ))}
      {t.series.map((v, i) => (
        <span
          key={v}
          className={s.series}
          style={{ gridRow: 6 + i, gridColumn: 3, ...tint(families[8 + i]) }}
        >
          {v}
        </span>
      ))}
    </div>
  );
}
export function TableScreen() {
  const [detailed, setDetailed] = useState(
    () => localStorage.getItem("town.tileDetails") === "true",
  );
  const [wide, resize] = useState(window.innerWidth >= 900);
  const [family, select] = useState<Family>();
  const [term, type] = useState("");
  const { symbol } = useParams();
  const nav = useNavigate();
  const current = elements.find((e) => e.symbol === symbol);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const update = () => resize(window.innerWidth >= 900);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const q = term.trim().toLowerCase();
  const matches = elements
    .filter(
      (e) =>
        e.symbol.toLowerCase() === q ||
        e.name.toLowerCase().includes(q) ||
        String(e.z) === q,
    )
    .sort(
      (a, b) =>
        Number(b.symbol.toLowerCase() === q) -
        Number(a.symbol.toLowerCase() === q),
    );
  function open(e: Element) {
    if (term) {
      type("");
      search.current?.focus();
    }
    nav("/table/" + e.symbol);
  }
  return (
    <main className={s.main}>
      <div className={s.heading}>
        <h1>
          {t.title}
          <svg viewBox="0 0 46 44" aria-hidden="true">
            <path
              fill="#ffcc3c"
              stroke="#203952"
              strokeWidth="2.5"
              strokeLinejoin="round"
              d="M17 4Q18 20 32 22Q19 24 17 40Q15 24 2 22Q15 20 17 4Z"
            />
            <path
              fill="#ff926e"
              d="M36 0L39 7L46 10L39 13L36 20L33 13L26 10L33 7Z"
            />
          </svg>
        </h1>
        <button
          className={s.toggle}
          role="switch"
          aria-checked={detailed}
          onClick={() => {
            setDetailed(!detailed);
            localStorage.setItem("town.tileDetails", String(!detailed));
          }}
        >
          <span aria-hidden="true" />
          {t.tileDetails}
        </button>
        <div
          className={s.search}
          onBlur={(ev) => {
            if (!ev.currentTarget.contains(ev.relatedTarget)) type("");
          }}
          onKeyDown={(ev) => {
            if (ev.key === "Escape") type("");
            if (
              ev.key === "Enter" &&
              ev.target === search.current &&
              matches[0] &&
              q
            )
              open(matches[0]);
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="M15 15L22 22" />
          </svg>
          <input
            ref={search}
            type="search"
            value={term}
            aria-label={t.search}
            placeholder={t.search}
            onChange={(ev) => type(ev.target.value)}
          />
          {q && (
            <div>
              {matches.length ? (
                matches.slice(0, 6).map((e) => (
                  <button key={e.z} onClick={() => open(e)}>
                    <b style={tint(e.family)}>{e.symbol}</b>
                    {e.name}
                  </button>
                ))
              ) : (
                <p>{t.none}</p>
              )}
            </div>
          )}
        </div>
      </div>
      {wide ? (
        <>
          <PeriodicTable
            detailed={detailed}
            highlight={family}
            onPick={({ z }) => {
              if (z) open(elements[z - 1]);
            }}
          />
          <div className={s.legend}>
            {families.map((f) => (
              <button
                key={f}
                style={tint(f)}
                aria-pressed={family === f}
                onClick={() => select(f === family ? undefined : f)}
              >
                <i />
                {title(f)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <FamilyView detailed={detailed} onPick={open} />
      )}
      {current && (
        <ElementCard
          key={symbol}
          z={current.z}
          onClose={() => nav("/table", { replace: true })}
        />
      )}
    </main>
  );
}
