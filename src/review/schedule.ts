import { addDays } from "./day";
export type CardId = `${"symbol" | "family"}-${number}`;
export interface Card {
  id: CardId;
  box: 1 | 2 | 3 | 4 | 5;
  due: string;
}
const gap = [0, 1, 3, 7, 21, 60];
export function newCard(id: CardId, today: string): Card {
  return { id, box: 1, due: addDays(today, 1) };
}
export function answer(card: Card, correct: boolean, today: string): Card {
  const box = correct ? (Math.min(5, card.box + 1) as Card["box"]) : 1;
  return { id: card.id, box, due: addDays(today, gap[box]) };
}
export function dueCards(cards: Card[], today: string) {
  return cards
    .filter((c) => c.due <= today)
    .sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box);
}
export function session(cards: Card[], today: string) {
  return dueCards(cards, today).slice(0, 10);
}
export function canOpenNextPack(
  cards: Card[],
  last: { startedOn: string; testPassed: boolean } | null,
  today: string,
) {
  return (
    !last ||
    (last.testPassed &&
      addDays(last.startedOn, 7) <= today &&
      dueCards(cards, today).length <= 24)
  );
}
export function phaseComplete(cards: Card[], townTestPassed: boolean) {
  return townTestPassed && cards.filter((c) => c.box === 5).length >= 48;
}
