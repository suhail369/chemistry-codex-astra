import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { check, db, report } from "../firebase/app";
import { useChild } from "../people/ChildContext";

export type LessonId =
  "atom" | "mixtures" | "bonds" | "reactions" | "acids" | "detective";

const progressDoc = (family: string, child: string, lesson: LessonId) =>
  doc(db, "families", family, "children", child, "progress", lesson);

export function watchLessonProgress(
  family: string,
  child: string,
  lesson: LessonId,
  total: number,
  receive: (value: number) => void,
) {
  return onSnapshot(
    progressDoc(family, child, lesson),
    (snapshot) => {
      try {
        const data = snapshot.data();
        if (data) check(data);
        let completed = 0;
        while (completed < total && data?.[`step${completed + 1}`] === true) {
          completed++;
        }
        receive(completed);
      } catch (error) {
        report(error);
      }
    },
    report,
  );
}

export function useLessonProgress(lesson: LessonId, total: number) {
  const { family, child, demo } = useChild();
  const key = `town.demo.${lesson === "atom" ? "atoms" : lesson}.${family.id}.${child.id}`;
  const [saved, setSaved] = useState<number>();
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!demo)
      return watchLessonProgress(family.id, child.id, lesson, total, setSaved);
    const value = Number(localStorage.getItem(key));
    setSaved(
      Number.isInteger(value) && value >= 0 && value <= total ? value : 0,
    );
  }, [family.id, child.id, demo, key, lesson, total]);

  function save(step: number) {
    if (demo) {
      const next = Math.max(saved ?? 0, step);
      localStorage.setItem(key, String(next));
      setSaved(next);
      return;
    }
    setPending((count) => count + 1);
    void setDoc(
      progressDoc(family.id, child.id, lesson),
      {
        schemaVersion: 1,
        [`step${step}`]: true,
      },
      { merge: true },
    )
      .catch((error) => {
        setFailed(true);
        report(error);
      })
      .finally(() => setPending((count) => count - 1));
  }

  return {
    saved,
    save,
    status: failed
      ? "Some progress could not be saved."
      : pending
        ? "Saving progress…"
        : saved
          ? "Progress saved"
          : "",
  };
}
