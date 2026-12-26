import type { Activity, Progress } from "../firebase/progress";
import { addDays } from "../review/day";
import { entryFor } from "../data/core";
import { byZ } from "../data/elements";

export function summarise(
  progress: Progress,
  activity: Activity[],
  today: string,
) {
  const week = activity.filter(
    (event) => event.day >= addDays(today, -6) && event.day <= today,
  );
  const counts = new Map<number, number>();
  for (const event of activity) {
    if (event.day < addDays(today, -29) || event.day > today) continue;
    for (const z of event.missed) counts.set(z, (counts.get(z) ?? 0) + 1);
  }
  const hardest = [...counts.keys()]
    .sort((a, b) => counts.get(b)! - counts.get(a)! || a - b)
    .slice(0, 5);
  const clue = entryFor(hardest[0]);
  const ids = new Set(progress.cards.map((card) => card.id));
  return {
    lastPlayed:
      activity
        .map((event) => event.day)
        .sort()
        .at(-1) ?? null,
    daysThisWeek: new Set(week.map((event) => event.day)).size,
    minutesThisWeek: Math.round(
      week.reduce((sum, event) => sum + event.seconds, 0) / 60,
    ),
    learned: progress.cards.filter(
      (card) =>
        card.id.startsWith("symbol-") &&
        ids.has(card.id.replace("symbol-", "family-") as typeof card.id),
    ).length,
    lockedIn: progress.cards.filter((card) => card.box === 5).length,
    hardest,
    askAtDinner: clue
      ? `What is the symbol for ${byZ(clue.z).name}? Clue: ${clue.hook}`
      : null,
  };
}
