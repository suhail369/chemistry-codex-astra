import { acidsCases, detectiveCases } from "../investigations/model";
import { reactions } from "../reactions/model";
import { builds } from "../atoms/model";
import { examples } from "../mixtures/model";
import { formulaTasks } from "../bonds/BondsLab";
import { watchLessonProgress, type LessonId } from "../modules/lessonProgress";
import { useEffect, useState } from "react";
import type { Child } from "../firebase/family";
import {
  watchProgress,
  watchActivity,
  type Progress,
  type Activity,
} from "../firebase/progress";
import { PACK_TITLES } from "../data/core";
import { byZ } from "../data/elements";
import { addDays } from "../review/day";
import { today } from "../mission/session";
import { Avatar } from "../people/Avatar";
import { summarise } from "./summary";
import {
  questionCount,
  watchStatesProgress,
  type StatesProgress,
} from "../states/progress";
import s from "./parents.module.css";
const titles = {
  mission: "Mission",
  test: "Pack test",
  "town-test": "Big Town Test",
  review: "Daily review",
};

const lessons = [
  { id: "atom", title: "Inside the atom", total: builds.length },
  {
    id: "mixtures",
    title: "Elements, compounds, mixtures",
    total: examples.length,
  },
  { id: "bonds", title: "Bonds and formulas", total: formulaTasks.length },
  { id: "reactions", title: "Reactions", total: reactions.length },
  { id: "acids", title: "Acids and bases", total: acidsCases.length },
  {
    id: "detective",
    title: "Chemistry detective",
    total: detectiveCases.length,
  },
] as const;

function LessonProgress({
  familyId,
  childId,
  lesson,
}: {
  familyId: string;
  childId: string;
  lesson: { id: LessonId; title: string; total: number };
}) {
  const [completed, setCompleted] = useState<number>();
  useEffect(
    () =>
      watchLessonProgress(
        familyId,
        childId,
        lesson.id,
        lesson.total,
        setCompleted,
      ),
    [familyId, childId, lesson],
  );
  return (
    <div>
      <dt>{lesson.title}</dt>
      <dd>
        {completed === undefined
          ? "Loading…"
          : `${completed}/${lesson.total} complete`}
      </dd>
    </div>
  );
}

export function ChildPanel({
  familyId,
  child,
}: {
  familyId: string;
  child: Child;
}) {
  const [progress, setProgress] = useState<Progress>();
  const [latest, setLatest] = useState<Activity[]>();
  const [recent, setRecent] = useState<Activity[]>();
  const [states, setStates] = useState<StatesProgress>();
  const day = today();
  useEffect(
    () => watchStatesProgress(familyId, child.id, setStates),
    [familyId, child.id],
  );
  useEffect(
    () => watchProgress(familyId, child.id, "periodic-table", setProgress),
    [familyId, child.id],
  );
  useEffect(
    () => watchActivity(familyId, child.id, 50, setLatest),
    [familyId, child.id],
  );
  useEffect(
    () => watchActivity(familyId, child.id, addDays(day, -29), setRecent),
    [familyId, child.id, day],
  );
  const status =
    progress && latest && recent
      ? summarise(
          progress,
          [
            ...new Map(
              [...latest, ...recent].map((event) => [event.id, event]),
            ).values(),
          ].filter((event) => event.moduleId === "periodic-table"),
          day,
        )
      : null;
  const played = status && (status.lastPlayed || status.learned);
  return (
    <article className={s.card}>
      <h2 className={s.child}>
        <Avatar icon={child.icon} />
        <span>{child.name}</span>
      </h2>
      <h3>States of Matter</h3>
      {!states ? (
        <p role="status">Loading States of Matter progress…</p>
      ) : !states.started ? (
        <p>Not started yet</p>
      ) : states.challengeStarted ? (
        <p>
          Particle challenge · {states.answered}/{questionCount} answered
          {states.answered === questionCount ? " · Complete" : ""}
        </p>
      ) : (
        <p>Lab started</p>
      )}
      <dl className={s.metrics}>
        {lessons.map((lesson) => (
          <LessonProgress
            key={lesson.id}
            familyId={familyId}
            childId={child.id}
            lesson={lesson}
          />
        ))}
      </dl>
      <h3>Periodic Table</h3>
      {!status ? (
        <p role="status">Loading progress…</p>
      ) : !played ? (
        <p>Not started yet</p>
      ) : (
        <>
          <dl className={s.metrics}>
            <div>
              <dt>Learned</dt>
              <dd>{status.learned} / 30</dd>
            </div>
            <div>
              <dt>Still remembers after 3 weeks</dt>
              <dd>{status.lockedIn} / 60</dd>
            </div>
            <div>
              <dt>Last played</dt>
              <dd>{status.lastPlayed ?? "—"}</dd>
            </div>
            <div>
              <dt>Past 7 days</dt>
              <dd>
                {status.daysThisWeek} days · {status.minutesThisWeek} min
              </dd>
            </div>
          </dl>
          <p>
            Finishing a mission counts as learning. Getting a card right after a
            three-week gap counts as remembering.
          </p>
          <h3>Tests</h3>
          <ul>
            {Object.entries(progress!.packs)
              .filter(([, pack]) => pack.tries > 0)
              .map(([key, pack]) => (
                <li key={key}>
                  {key === "town"
                    ? titles["town-test"]
                    : (PACK_TITLES[Number(key)] ?? `Pack ${key}`)}{" "}
                  · Best {pack.bestScore}/{key === "town" ? 12 : 6} ·{" "}
                  {pack.tries} {pack.tries === 1 ? "try" : "tries"} ·{" "}
                  {pack.testPassedOn
                    ? `Passed ${pack.testPassedOn}`
                    : "In practice"}
                </li>
              ))}
          </ul>
          {status.hardest.length > 0 && (
            <>
              <h3>Finding these hard</h3>
              <p>{status.hardest.map((z) => byZ(z).name).join(", ")}</p>
            </>
          )}
          {status.askAtDinner && (
            <>
              <h3>Ask at dinner</h3>
              <p>{status.askAtDinner}</p>
            </>
          )}
          <h3>Recent activity</h3>
          <ul className={s.activity}>
            {latest!.map((event) => (
              <li key={event.id}>
                <strong>
                  {titles[event.type]}
                  {event.pack
                    ? " · " + (PACK_TITLES[event.pack] ?? `Pack ${event.pack}`)
                    : ""}
                </strong>
                <span>
                  {event.day} · {event.seconds}s · {event.correct}/{event.total}
                  {event.finished ? "" : " · In progress"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
