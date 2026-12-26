import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChild } from "../people/ChildContext";
import {
  watchMissionActivity,
  type MissionCheckpoint,
} from "../firebase/progress";
import { recoverMission } from "./checkpoint";
import { updateChild } from "../firebase/family";
import { report } from "../firebase/app";
import { newCard, type Card } from "../review/schedule";
import { packEntries, type CoreEntry, PACK_TITLES } from "../data/core";
import { byZ } from "../data/elements";
import { ActivityView } from "../activities/registry";
import { makeTiles } from "../activities/Build";
import { findTask } from "../test/buildTest";
import { type Task } from "../activities/types";
import { Picture } from "../activities/Picture";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { title, tint } from "../table/PeriodicTable";
import { game as g, lesson as t } from "../strings/en";
import { Introduction } from "./Introduction";
import { useRecorder, today, freshPack } from "./session";
import a from "../activities/game.module.css";
import s from "./lesson.module.css";
export function missionCards(entries: CoreEntry[], cards: Card[], day: string) {
  return entries
    .flatMap(({ z }) => [
      newCard(`symbol-${z}`, day),
      newCard(`family-${z}`, day),
    ])
    .filter((c) => !cards.some((old) => c.id === old.id));
}
export function Meet({ entry, next }: { entry: CoreEntry; next: () => void }) {
  const e = byZ(entry.z);
  return (
    <div className={a.panel}>
      <div className={a.prompt}>
        <h1>
          {t.meet} {e.name}
        </h1>
        <Speaker
          text={[
            e.name,
            e.symbol.split("").join(". "),
            e.family,
            entry.say,
            entry.hook,
            entry.hazard,
          ].join(". ")}
        />
      </div>
      <div className={s.meet} style={tint(e.family)}>
        <div>
          <small>{e.z}</small>
          {e.symbol}
        </div>
        <Picture name={entry.picture} />
      </div>
      <strong>{title(e.family)}</strong>
      <p>{entry.say}</p>
      {entry.hazard && <p className={s.hook}>{entry.hazard}</p>}
      <div className={s.hook}>
        <b>{t.remember}</b>
        {entry.hook}
      </div>
      <button className={a.primary} onClick={next}>
        {g.next}
        <span aria-hidden="true"> →</span>
      </button>
    </div>
  );
}
function Pack({
  pack,
  checkpoint,
}: {
  pack: number;
  checkpoint: MissionCheckpoint | null;
}) {
  const nav = useNavigate();
  const { progress } = useChild();
  const [entries] = useState(() => packEntries(pack));
  const [tasks] = useState(() =>
    entries.flatMap((v): (Task | null)[] => [
      findTask(v),
      null,
      { kind: "build", z: v.z, tiles: makeTiles(byZ(v.z).symbol) },
      { kind: "home", z: v.z },
    ]),
  );
  const [run, set] = useState(
    () =>
      checkpoint ?? {
        index: 0,
        correct: 0,
        missed: [],
        started: Date.now(),
        seconds: 0,
        eventId: "",
      },
  );
  const { index } = run;
  const record = useRecorder("mission", entries.length * 3, pack, checkpoint);
  function advance(result: { correct?: boolean; missed: number[] }) {
    const next = {
      ...run,
      index: index + 1,
      eventId: record.eventId ?? "",
      correct: run.correct + Number(result.correct ?? false),
      missed: [...run.missed, ...result.missed],
    };
    record.save({ ...result, pack: { key, state: { mission: next } } });
    set(next);
  }
  const key = String(pack),
    state = progress.packs[key];
  const [finished, complete] = useState(false);
  // Wait for the local Firestore snapshot, never the network acknowledgement.
  useEffect(() => {
    if (finished && state?.learned) nav("/test/" + pack, { replace: true });
  }, [finished, state?.learned, nav, pack]);
  const [start] = useState(() => state ?? freshPack(today()));
  useEffect(() => {
    if (!state) record.save({ missed: [], pack: { key, state: start } });
  }, [record, start, state, key]);
  const entry = entries[Math.floor(index / 4)],
    task = tasks[index];
  return (
    <>
      <div className={s.steps}>
        <strong>{PACK_TITLES[pack]}</strong>
        {entries.map((e, i) => (
          <span
            key={e.z}
            data-current={e === entry}
            data-lit={index > i * 4 + 3}
          >
            {index > i * 4 + 3 ? byZ(e.z).symbol : i + 1}
          </span>
        ))}
      </div>
      {task ? (
        <ActivityView
          key={index}
          task={task}
          hook={task.kind === "find" ? undefined : entry.hook}
          teach
          guess={task.kind === "find"}
          onDone={(result) => {
            if (index < tasks.length - 1) {
              advance(result);
              return;
            }
            record.save({
              ...result,
              cards: missionCards(entries, progress.cards, today()),
              pack: { key, state: { learned: true, mission: null } },
            });
            record.finish();
            play("light-up");
            complete(true);
          }}
        />
      ) : (
        <Meet entry={entry} next={() => advance({ missed: [] })} />
      )}
    </>
  );
}
export function Mission({ pack = 1 }: { pack?: number }) {
  const { child, family, demo } = useChild();
  const key = "town.intro." + child.id;
  const [seen, set] = useState(
    () => child.introSeen || !!(demo && localStorage.getItem(key)),
  );
  if (!seen)
    return (
      <Introduction
        done={() => {
          if (demo) localStorage.setItem(key, "seen");
          else
            void updateChild(family.id, child.id, { introSeen: true }).catch(
              report,
            );
          set(true);
        }}
      />
    );
  return <ResumePack pack={pack} />;
}

function ResumePack({ pack }: { pack: number }) {
  const { child, family, demo, progress } = useChild();
  const [initial] = useState(() => {
    const state = progress.packs[pack];
    return {
      checkpoint: state?.learned ? null : (state?.mission ?? null),
      needsHistory:
        !demo && !!state && !state.learned && state.mission === undefined,
    };
  });
  const [recovered, setRecovered] = useState<MissionCheckpoint | null>();
  useEffect(() => {
    if (!initial.needsHistory) return;
    return watchMissionActivity(family.id, child.id, (activity) => {
      setRecovered(recoverMission(activity, pack, packEntries(pack).length));
    });
  }, [initial.needsHistory, family.id, child.id, pack]);

  if (initial.needsHistory && recovered === undefined)
    return <p role="status">Loading saved mission…</p>;
  return (
    <Pack pack={pack} checkpoint={initial.checkpoint ?? recovered ?? null} />
  );
}
