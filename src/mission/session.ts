import { useEffect, useState } from "react";
import { useChild } from "../people/ChildContext";
import {
  startActivity,
  type Activity,
  type ActivityCheckpoint,
  type PackState,
} from "../firebase/progress";
import { demoRecorder } from "../people/demo";
import { localDay } from "../review/day";
export const today = () => localDay(new Date());
export function freshPack(day: string): PackState {
  return {
    startedOn: day,
    learned: false,
    bestScore: 0,
    tries: 0,
    testPassedOn: null,
  };
}
export function useRecorder(
  type: Activity["type"],
  total: number,
  pack: number | null,
  resume?: ActivityCheckpoint | null,
) {
  const { demo, child, family } = useChild();
  const [record] = useState(() =>
    demo
      ? demoRecorder(child.id)
      : startActivity(
          family.id,
          child.id,
          {
            type,
            total,
            pack,
            moduleId: "periodic-table",
          },
          resume,
        ),
  );
  useEffect(() => () => record.dispose?.(), [record]);
  return record;
}
