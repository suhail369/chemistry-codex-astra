import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { check, db, report } from "../firebase/app";

export const questionCount = 3;
const answers = ["ice", "water", "vapour"] as const;
type Milestone = "lab" | "challenge" | (typeof answers)[number];
type Milestones = Partial<Record<Milestone, true>>;

export interface StatesProgress {
  started: boolean;
  challengeStarted: boolean;
  answered: number;
}

export function readStatesProgress(data?: Milestones): StatesProgress {
  const firstUnanswered = answers.findIndex(
    (answer) => data?.[answer] !== true,
  );
  return {
    started: data?.lab === true,
    challengeStarted: data?.challenge === true,
    answered: firstUnanswered === -1 ? questionCount : firstUnanswered,
  };
}

const progressDoc = (family: string, child: string) =>
  doc(db, "families", family, "children", child, "progress", "states");
const demoKey = (family: string, child: string) =>
  `town.demo.states.${family}.${child}`;

export function watchStatesProgress(
  family: string,
  child: string,
  receive: (progress: StatesProgress) => void,
  demo = false,
) {
  if (demo) {
    receive(
      readStatesProgress(
        JSON.parse(localStorage.getItem(demoKey(family, child)) ?? "{}"),
      ),
    );
    return;
  }
  return onSnapshot(
    progressDoc(family, child),
    (snapshot) => {
      const data = snapshot.data();
      try {
        if (data) check(data);
        receive(readStatesProgress(data));
      } catch (error) {
        report(error);
      }
    },
    report,
  );
}

export async function saveStatesProgress(
  family: string,
  child: string,
  step: "lab" | "challenge" | number,
  demo = false,
) {
  const milestone = typeof step === "number" ? answers[step] : step;
  if (demo) {
    const key = demoKey(family, child);
    localStorage.setItem(
      key,
      JSON.stringify({
        ...JSON.parse(localStorage.getItem(key) ?? "{}"),
        [milestone]: true,
      }),
    );
    return;
  }
  await setDoc(
    progressDoc(family, child),
    {
      schemaVersion: 1,
      [milestone]: true,
    },
    { merge: true },
  );
}
