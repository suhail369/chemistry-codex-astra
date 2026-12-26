import { entryFor, packNumbers } from "../data/core";
import { Speaker } from "../audio/Speaker";
import { Picture } from "../activities/Picture";
import { useChild } from "../people/ChildContext";
import { Avatar } from "../people/Avatar";
import people from "../people/people.module.css";
import { useEffect, useRef, useState } from "react";
import { byZ, families } from "../data/elements";
import { table as t } from "../strings/en";
import { MiniMap } from "./FamilyView";
import { title, tint } from "./PeriodicTable";
import s from "./table.module.css";
const core = new Set(packNumbers.flat());
export function ElementCard({
  z,
  onClose,
}: {
  z: number;
  onClose: () => void;
}) {
  const e = byZ(z);
  const entry = entryFor(z);
  const { child, switchChild } = useChild();
  const [more, set] = useState(false);
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.current?.querySelector("button")?.focus();
    return () => {
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, []);
  return (
    <div
      className={s.shade}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div
        className={s.card}
        ref={node}
        role="dialog"
        aria-modal="true"
        aria-labelledby="name"
        style={tint(e.family)}
        onKeyDown={(ev) => {
          if (ev.key === "Escape") onClose();
          if (ev.key === "Tab") {
            ev.preventDefault();
            const list = Array.from(
              ev.currentTarget.querySelectorAll("button"),
            );
            list[
              (list.indexOf(document.activeElement as HTMLButtonElement) +
                (ev.shiftKey ? -1 : 1) +
                list.length) %
                list.length
            ].focus();
          }
        }}
      >
        <div className={s.actions}>
          <button aria-label={t.close} className={s.close} onClick={onClose}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <path d="M5 5L19 19M5 19L19 5" />
            </svg>
          </button>
          <button className={people.profile} onClick={switchChild}>
            <Avatar icon={child.icon} />
            <span>{child.name}</span>
          </button>
        </div>
        <div className={s.hero}>
          <div>
            <span>{e.z}</span>
            {e.symbol}
          </div>
          {entry ? (
            <Picture name={entry.picture} />
          ) : z === 11 ? (
            <img src="/salt.svg" alt="" />
          ) : (
            <MiniMap family={e.family} z={z} />
          )}
        </div>
        <div className={s.details}>
          <div className={s.cardTitle}>
            <h2 id="name">{e.name}</h2>
            <Speaker
              text={[
                e.name,
                e.symbol.split("").join(". "),
                e.family,
                e.state === "unknown" ? t.unknown : e.state,
                entry?.say,
                entry?.hook,
                z === 11 ? t.salt.fact : null,
                more
                  ? [
                      t.mass,
                      e.mass,
                      t.protons,
                      e.z,
                      entry?.more,
                      z === 11 ? t.salt.extra : null,
                    ].join(" ")
                  : null,
              ]
                .filter(Boolean)
                .join(". ")}
            />
          </div>
          {entry && <p>{entry.say}</p>}
          {z === 11 && <p>{t.salt.fact}</p>}
          <dl>
            <div>
              <dt>{t.family}</dt>
              <dd>
                {title(e.family)}
                {core.has(z) && (
                  <small>{t.nicknames[families.indexOf(e.family)]}</small>
                )}
              </dd>
            </div>
            <div>
              <dt>{t.state}</dt>
              <dd>{e.state === "unknown" ? t.unknown : title(e.state)}</dd>
            </div>
          </dl>
          {entry && <p className={s.clue}>{entry.hook}</p>}
          {core.has(z) && (
            <>
              {more && (
                <>
                  <dl>
                    <div>
                      <dt>{t.mass}</dt>
                      <dd>{e.mass}</dd>
                    </div>
                    <div>
                      <dt>{t.protons}</dt>
                      <dd>{z}</dd>
                    </div>
                  </dl>
                  {entry && <p>{entry.more}</p>}
                  {z === 11 && <p>{t.salt.extra}</p>}
                </>
              )}
              <button
                className={s.more}
                aria-expanded={more}
                onClick={() => set(!more)}
              >
                {more ? t.less : t.more}
                <span aria-hidden="true">{more ? "−" : "+"}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
