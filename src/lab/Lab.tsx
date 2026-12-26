import { useState } from "react";
import { Link } from "react-router-dom";
import { useChild } from "../people/ChildContext";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { ActivityView } from "../activities/registry";
import { today, useRecorder } from "../mission/session";
import { session, answer, type Card } from "../review/schedule";
import { addDays } from "../review/day";
import { entryFor } from "../data/core";
import { byZ, gridPosition, elements } from "../data/elements";
import { tint } from "../table/PeriodicTable";
import { reviewTask } from "./questions";
import { town as t, quiz, game } from "../strings/en";
import a from "../activities/game.module.css";
import s from "../home/home.module.css";
export function nextDate(cards: Card[], day: string) {
  const due = cards.map((c) => c.due).sort()[0];
  if (!due) return "";
  return (
    t.next +
    " · " +
    (due === addDays(day, 1)
      ? t.tomorrow
      : new Date(due + "T12:00:00").toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
        }))
  );
}
function Lights({ zs }: { zs: number[] }) {
  return (
    <>
      <div className={s.lights} aria-hidden="true">
        {elements.map((e) => {
          const { row, col } = gridPosition(e.z);
          return (
            <i
              data-lit={zs.includes(e.z)}
              key={e.z}
              style={{ gridRow: row, gridColumn: col, ...tint(e.family) }}
            />
          );
        })}
      </div>
      <div className={a.row}>
        {zs.map((z) => (
          <Link
            key={z}
            className={a.secondary}
            style={tint(byZ(z).family)}
            to={"/table/" + byZ(z).symbol}
          >
            {byZ(z).symbol}
          </Link>
        ))}
      </div>
    </>
  );
}
function Review({ due }: { due: Card[] }) {
  const { progress } = useChild();
  const record = useRecorder("review", due.length, null);
  const met = progress.cards.map((c) => Number(c.id.split("-")[1]));
  const question = (c: Card) => ({ card: c, task: reviewTask(c, met) });
  const [queue, set] = useState(() => due.map(question));
  const [raised, light] = useState<number[]>([]);
  const [i, advance] = useState(0);
  const current = queue[i];
  if (!current) {
    const text = raised.length ? t.reviewed : t.none;
    return (
      <section className={a.panel}>
        <div className={a.prompt}>
          <h1>{t.done}</h1>
          <Speaker text={t.done + " " + text} />
        </div>
        <p>{text}</p>
        <Lights zs={raised} />
        <Link className={a.primary} to="/" replace>
          {game.back}
        </Link>
      </section>
    );
  }
  const { card, task } = current;
  const z = Number(card.id.split("-")[1]);
  const repeat = i >= due.length;
  return (
    <>
      <div className={s.counter}>
        {repeat ? t.retry : t.review + " · " + quiz.progress(i + 1, due.length)}
      </div>
      <ActivityView
        key={i}
        task={task}
        hook={entryFor(z)?.hook}
        onDone={(result) => {
          const retry = !repeat && !result.correct;
          if (!repeat) {
            record.save({
              ...result,
              cards: [answer(card, result.correct, today())],
            });
            if (retry) set([...queue, question(card)]);
            else if (!raised.includes(z)) light([...raised, z]);
          }
          if (!retry && i + 1 === queue.length) {
            record.finish();
            play("light-up");
          }
          advance(i + 1);
        }}
      />
    </>
  );
}
export function Lab() {
  const { progress } = useChild();
  const [due] = useState(() => session(progress.cards, today()));
  if (due.length) return <Review due={due} />;
  const date = nextDate(progress.cards, today());
  return (
    <section className={a.panel}>
      <div className={a.prompt}>
        <h1>{t.quiet}</h1>
        <Speaker text={t.quiet + " " + date} />
      </div>
      <p>{date}</p>
      <Link className={a.primary} to="/table">
        {t.open}
      </Link>
    </section>
  );
}
