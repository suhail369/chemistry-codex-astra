import { type Task, shuffle } from "../activities/types";
import { makeTiles } from "../activities/Build";
import { game as g } from "../strings/en";
import { byZ } from "../data/elements";
import { packNumbers } from "../data/core";
import type { Card } from "../review/schedule";
export function reviewTask(
  card: Card,
  metZs: number[],
  random = Math.random,
): Task {
  const [kind, id] = card.id.split("-");
  const z = Number(id),
    e = byZ(z),
    symbol = kind === "symbol";
  if (symbol && card.box >= 3)
    return { kind: "build", z, tiles: makeTiles(e.symbol, random) };
  const key = symbol ? "symbol" : "family";
  const answer = e[key];
  const choices = (zs: number[]) =>
    shuffle([...new Set(zs.map((n) => byZ(n)[key]))], random);
  const options = [
    ...new Set([answer, ...choices(metZs), ...choices(packNumbers.flat())]),
  ].slice(0, card.box < 3 ? 3 : 6);
  return {
    kind: "pick",
    z,
    prompt: symbol ? g.symbol(e.name) : g.family(e.name),
    options: shuffle(options, random),
    answer,
  };
}
