import { useState } from "react";
import { Link } from "react-router-dom";
import { useChild } from "../people/ChildContext";
import { freshPack, today, useRecorder } from "../mission/session";
import { Meet } from "../mission/Mission";
import { entryFor } from "../data/core";
import { byZ } from "../data/elements";
import { shuffle } from "../activities/types";
import { ActivityView } from "../activities/registry";
import type { Attempt, PackState } from "../firebase/progress";
import { play } from "../audio/sounds";
import { Speaker } from "../audio/Speaker";
import {
  buildPackTest,
  buildTownTest,
  packTestPassed,
  townTestPassed,
} from "./buildTest";
import { quiz as q, game as g } from "../strings/en";
import a from "../activities/game.module.css";
import s from "../mission/lesson.module.css";
type Outcome = { passed: boolean; missed: number[]; pack: PackState };
function Questions({
  pack,
  previous,
  finish,
}: {
  pack: number | null;
  previous: PackState;
  finish: (result: Outcome) => void;
}) {
  const { progress } = useChild();
  const key = String(pack ?? "town");
  const [run, set] = useState<Attempt>(
    () =>
      previous.attempt ?? {
        tasks: shuffle(
          pack
            ? buildPackTest(
                pack,
                progress.cards.map((c) => Number(c.id.split("-")[1])),
                Math.random,
              )
            : buildTownTest(Math.random),
        ),
        index: 0,
        correct: 0,
        missed: [],
        started: Date.now(),
        seconds: 0,
        eventId: "",
      },
  );
  const record = useRecorder(
    pack ? "test" : "town-test",
    run.tasks.length,
    pack,
    previous.attempt,
  );
  const task = run.tasks[run.index];
  return (
    <>
      <div className={s.steps}>
        <strong>{pack ? q.title : q.town}</strong>
        {q.progress(run.index + 1, run.tasks.length)}
      </div>
      <ActivityView
        key={run.index}
        task={task}
        hook={"z" in task ? entryFor(task.z)?.hook : undefined}
        onDone={(r) => {
          const next = {
            ...run,
            eventId: record.eventId ?? "",
            index: run.index + 1,
            correct: run.correct + Number(r.correct),
            missed: [...run.missed, ...r.missed],
          };
          if (next.index < run.tasks.length) {
            record.save({
              ...r,
              pack: { key, state: { ...previous, attempt: next } },
            });
            set(next);
            return;
          }
          const passed = pack
            ? packTestPassed(next.correct)
            : townTestPassed(next.correct);
          const final = {
            ...previous,
            attempt: null,
            tries: previous.tries + 1,
            bestScore: Math.max(next.correct, previous.bestScore),
            testPassedOn: previous.testPassedOn ?? (passed ? today() : null),
          };
          record.save({ ...r, pack: { key, state: final } });
          record.finish();
          if (passed) play("passed");
          finish({ passed, missed: [...new Set(next.missed)], pack: final });
        }}
      />
    </>
  );
}
export function TestScreen({ pack = 1 }: { pack?: number | null }) {
  const { progress } = useChild();
  const [previous, store] = useState(
    () => progress.packs[String(pack ?? "town")] ?? freshPack(today()),
  );
  const [outcome, set] = useState<Outcome>();
  const [replay, show] = useState(-1);
  if (!outcome)
    return <Questions pack={pack} previous={previous} finish={set} />;
  const { passed, missed } = outcome;
  const entry = entryFor(missed[replay]);
  if (entry)
    return (
      <Meet
        entry={entry}
        next={() => {
          if (replay + 1 < missed.length) show(replay + 1);
          else {
            store(outcome.pack);
            show(-1);
            set(undefined);
          }
        }}
      />
    );
  const title = passed ? q.pass : q.again;
  const tip = passed && pack && !previous.testPassedOn ? q.tip : "";
  return (
    <section className={a.panel}>
      <div className={a.prompt}>
        <h1>{title}</h1>
        <Speaker text={title + " " + tip} />
      </div>
      {passed ? (
        <>
          <img className={s.celebrate} src="/town.svg" alt="" />
          <b>{q.passed}</b>
          {tip && <p>{tip}</p>}
          <Link className={a.primary} to="/" replace>
            {g.back} →
          </Link>
        </>
      ) : (
        <>
          <div className={a.row}>
            {missed.map((z) => (
              <strong key={z}>{byZ(z).name}</strong>
            ))}
          </div>
          <button className={a.primary} onClick={() => show(0)}>
            {q.practise}
          </button>
        </>
      )}
    </section>
  );
}
