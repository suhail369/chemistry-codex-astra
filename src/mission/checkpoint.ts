import type { Activity, MissionCheckpoint } from "../firebase/progress";

export function recoverMission(
  activity: Activity[],
  pack: number,
  elements: number,
): MissionCheckpoint | null {
  const completed = (event: Activity) => event.correct + event.missed.length;
  const event = activity
    .filter(
      (item) =>
        item.moduleId === "periodic-table" &&
        item.pack === pack &&
        item.type === "mission" &&
        !item.finished &&
        item.total === elements * 3 &&
        completed(item) > 0 &&
        completed(item) < item.total,
    )
    .sort(
      (a, b) => completed(b) - completed(a) || b.at.getTime() - a.at.getTime(),
    )[0];
  if (!event) return null;

  // Each element has Find, Meet, Build and Home screens. Legacy events recorded
  // the three scored screens only, so an unrecorded Meet screen can repeat.
  const steps = completed(event);
  const index = Math.floor(steps / 3) * 4 + [0, 1, 3][steps % 3];
  return {
    index,
    correct: event.correct,
    missed: event.missed,
    eventId: event.id,
    seconds: event.seconds,
    started: event.at.getTime(),
  };
}
