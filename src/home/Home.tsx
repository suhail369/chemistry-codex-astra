import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { town as t, lesson, quiz, table } from "../strings/en";
import { modules } from "../modules/registry";
import { useChild } from "../people/ChildContext";
import { today } from "../mission/session";
import { nextDate } from "../lab/Lab";
import { canOpenNextPack, dueCards } from "../review/schedule";
import { townTestOpen } from "../test/buildTest";
import { packEntries, packNumbers } from "../data/core";
import type { Progress } from "../firebase/progress";
import { Speaker } from "../audio/Speaker";
import { useSpeechAvailable } from "../audio/speech";
import { Picture } from "../activities/Picture";
import a from "../activities/game.module.css";
import s from "./home.module.css";
export function nextStop({ packs, cards }: Progress, day: string) {
  const numbers = packNumbers.map((_, i) => i + 1);
  const test = numbers.find(
    (n) => packs[n]?.attempt || (packs[n]?.learned && !packs[n].testPassedOn),
  );
  if (test) return "/test/" + test;
  if (dueCards(cards, day).length) return "/lab";
  const next = numbers.find(
    (n) => !packs[n]?.learned && packEntries(n).length === 5,
  );
  if (next) {
    const last = packs[next - 1];
    if (
      next === 1 ||
      (last &&
        canOpenNextPack(
          cards,
          { startedOn: last.startedOn, testPassed: !!last.testPassedOn },
          day,
        ))
    )
      return "/mission/" + next;
  }
  if (
    townTestOpen(packs[6]?.testPassedOn ?? null, day) &&
    !packs.town?.testPassedOn
  )
    return "/test/town";
  return "/table";
}
export function Home() {
  const available = useSpeechAvailable();
  const { progress, child, setRead } = useChild();
  const [day, change] = useState(today);
  useEffect(() => {
    const refresh = () => change(today());
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const path = nextStop(progress, day);
  const pack = progress.packs[1];
  const [badge, title, desc, button] =
    path === "/lab"
      ? [t.tag, t.ready, t.reviewHint, t.review]
      : path === "/table"
        ? [quiz.passed, t.fresh, nextDate(progress.cards, day), t.open]
        : path === "/test/town"
          ? [t.phase, quiz.town, t.readyTown, t.test]
          : path.startsWith("/test")
            ? [
                t.tag,
                t.testTitle,
                t.testHint,
                pack?.attempt ? t.resume : t.test,
              ]
            : [t.tag, t.title, t.discover, pack ? t.restart : t.start];
  return (
    <main className={s.home}>
      <section className={s.banner}>
        <div className={s.copy}>
          <b>{badge}</b>
          <div className={s.line}>
            <h1>{title}</h1>
            <Speaker text={[title, desc, button].join(". ")} />
          </div>
          <p>{desc}</p>
          <Link className={a.primary} to={path}>
            <span>{button}</span>
            <span aria-hidden="true"> →</span>
          </Link>
        </div>
        <img src="/town.svg" alt="" />
      </section>
      <div className={s.tools}>
        {path !== "/table" && (
          <Link to="/table" className={s.tool}>
            <svg
              viewBox="0 0 36 32"
              width="34"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              {[0, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <rect
                  key={i}
                  x={2 + (i % 3) * 11}
                  y={1 + Math.floor(i / 3) * 10}
                  width="9"
                  height="9"
                  rx="2"
                  fill={["#ffda60", "#94e9b9", "#b9dafa"][i % 3]}
                />
              ))}
            </svg>
            {table.title}
          </Link>
        )}
        {pack?.learned && path !== "/test/1" && (
          <Link className={s.tool} to="/mission/1">
            ↻ {t.again}
          </Link>
        )}
        {pack?.testPassedOn && path !== "/test/1" && (
          <Link className={s.tool} to="/test/1">
            {t.retake}
          </Link>
        )}
        {available && (
          <button
            role="switch"
            className={s.tool}
            aria-checked={child.readAloud}
            onClick={() => setRead?.(!child.readAloud)}
          >
            <i />
            {lesson.read}
          </button>
        )}
      </div>
      <details className={s.method}>
        <summary>{t.memory}</summary>
        <div>
          {t.method.map((text, i) => (
            <div key={text}>
              <Picture name={["Pencil", "Letters", "Street", "Calendar"][i]} />
              {text}
            </div>
          ))}
        </div>
        <Speaker text={t.method.join(" ")} auto={false} />
      </details>
      <h2>{t.journey}</h2>
      <ol className={s.path}>
        {modules.map((m) => (
          <li key={m.id}>
            {m.status === "open" ? (
              <Link to="/table">
                <img src="/mark.svg" width="40" alt="" />
                {m.title}
              </Link>
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  width="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="4" y="10" width="16" height="12" rx="3" />
                  <path d="M7 10V7A5 5 0 0 1 17 7V10M12 14v4" />
                </svg>
                <span>{m.title}</span>
                <small>{t.later}</small>
              </>
            )}
          </li>
        ))}
      </ol>
    </main>
  );
}
