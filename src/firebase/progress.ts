import type { Task } from "../activities/types";
export interface ActivityCheckpoint {
  correct: number;
  missed: number[];
  eventId: string;
  seconds: number;
  started: number;
}
export interface MissionCheckpoint extends ActivityCheckpoint {
  index: number;
}
export interface Attempt extends MissionCheckpoint {
  tasks: Task[];
}
import {
  doc,
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  limit,
  writeBatch,
  type Firestore,
  type DocumentData,
  Timestamp,
} from "firebase/firestore";
import type { Card } from "../review/schedule";
import { localDay } from "../review/day";
import { db, report, check } from "./app";
export interface PackState {
  attempt?: Attempt | null;
  mission?: MissionCheckpoint | null;
  startedOn: string;
  learned: boolean;
  bestScore: number;
  tries: number;
  testPassedOn: string | null;
}
export interface Progress {
  cards: Card[];
  packs: Record<string, PackState>;
}
export interface Activity {
  id: string;
  at: Date;
  day: string;
  moduleId: string;
  type: "mission" | "test" | "town-test" | "review";
  pack: number | null;
  correct: number;
  total: number;
  missed: number[];
  seconds: number;
  finished: boolean;
}
type Meta = Pick<Activity, "moduleId" | "type" | "pack" | "total">;
export interface ActivityRecorder {
  eventId?: string;
  save(change: {
    correct?: boolean;
    missed: number[];
    cards?: Card[];
    pack?: { key: string; state: Partial<PackState> };
  }): void;
  finish(): void;
  dispose?(): void;
}
const root = (f: string, c: string) => "families/" + f + "/children/" + c;
export function decode(data?: DocumentData): Progress {
  if (data) check(data);
  return {
    cards: Object.entries(data?.cards ?? {}).map(
      ([id, v]) => ({ ...(v as Card), id }) as Card,
    ),
    packs: data?.packs ?? {},
  };
}
export function watchProgress(
  f: string,
  c: string,
  m: string,
  cb: (p: Progress) => void,
) {
  return onSnapshot(
    doc(db, root(f, c), "progress", m),
    (s) => {
      try {
        cb(decode(s.data()));
      } catch (e) {
        report(e);
      }
    },
    report,
  );
}
export function watchActivity(
  f: string,
  c: string,
  range: number | string,
  cb: (a: Activity[]) => void,
) {
  return onSnapshot(
    query(
      collection(db, root(f, c), "activity"),
      ...(typeof range === "number"
        ? [orderBy("at", "desc"), limit(range)]
        : [where("day", ">=", range)]),
    ),
    (s) => {
      try {
        cb(
          s.docs.map((d) => {
            const a = d.data();
            check(a);
            return { ...a, id: d.id, at: a.at.toDate() } as Activity;
          }),
        );
      } catch (e) {
        report(e);
      }
    },
    report,
  );
}
export function watchMissionActivity(
  family: string,
  child: string,
  receive: (activity: Activity[]) => void,
) {
  return onSnapshot(
    query(
      collection(db, root(family, child), "activity"),
      where("type", "==", "mission"),
    ),
    { includeMetadataChanges: true },
    (snapshot) => {
      // An online cache can omit older attempts until this query reaches Firestore.
      if (snapshot.metadata.fromCache && navigator.onLine) return;
      try {
        receive(
          snapshot.docs.map((record) => {
            const data = record.data();
            check(data);
            return { ...data, id: record.id, at: data.at.toDate() } as Activity;
          }),
        );
      } catch (error) {
        report(error);
      }
    },
    report,
  );
}
export function startActivity(
  f: string,
  c: string,
  a: Meta,
  resume?: ActivityCheckpoint | null,
) {
  return recorder(db, f, c, a, resume);
}
export function recorder(
  store: Firestore,
  f: string,
  c: string,
  a: Meta,
  resume?: ActivityCheckpoint | null,
): ActivityRecorder {
  const path = root(f, c);
  const events = collection(store, path, "activity");
  const event = resume?.eventId ? doc(events, resume.eventId) : doc(events);
  const progress = doc(store, path, "progress", a.moduleId);
  const page = globalThis.document;
  let elapsed = (resume?.seconds ?? 0) * 1000,
    start = performance.now(),
    visible = !page?.hidden;
  function tick() {
    const now = performance.now();
    if (visible) elapsed += now - start;
    start = now;
    visible = !page?.hidden;
  }
  page?.addEventListener("visibilitychange", tick);
  const data = {
    ...a,
    schemaVersion: 1,
    at: Timestamp.fromMillis(resume?.started ?? Date.now()),
    day: localDay(new Date(resume?.started ?? Date.now())),
    correct: resume?.correct ?? 0,
    missed: [...(resume?.missed ?? [])],
    seconds: 0,
    finished: false,
  };
  function persist(change?: Parameters<ActivityRecorder["save"]>[0]) {
    if (data.finished) return;
    tick();
    data.seconds = Math.floor(elapsed / 1000);
    const batch = writeBatch(store);
    if (change) {
      if (change.correct) data.correct++;
      data.missed.push(...change.missed);
      const patch: DocumentData = { schemaVersion: 1 };
      if (change.cards?.length)
        patch.cards = Object.fromEntries(
          change.cards.map(({ id, ...card }) => [id, card]),
        );
      if (change.pack) {
        const state = { ...change.pack.state };
        if (state.mission)
          state.mission = { ...state.mission, seconds: data.seconds };
        if (state.attempt)
          state.attempt = { ...state.attempt, seconds: data.seconds };
        patch.packs = { [change.pack.key]: state };
      }
      if (patch.cards || patch.packs)
        batch.set(progress, patch, { merge: true });
    } else {
      data.finished = true;
      page?.removeEventListener("visibilitychange", tick);
    }
    batch.set(event, data);
    void batch.commit().catch(report);
  }
  return {
    eventId: event.id,
    save: persist,
    finish: () => persist(),
    dispose: () => page?.removeEventListener("visibilitychange", tick),
  };
}
