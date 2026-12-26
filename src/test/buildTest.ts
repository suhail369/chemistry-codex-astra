import { byZ, type Family } from "../data/elements";
import { entryFor, packNumbers, core } from "../data/core";
import { type Task, shuffle } from "../activities/types";
import { makeTiles } from "../activities/Build";
import { addDays } from "../review/day";
export type Random = () => number;
export function findTask(
  entry: (typeof core)[number],
  random = Math.random,
): Task {
  return {
    kind: "find",
    z: entry.z,
    answer: entry.picture,
    options: shuffle([entry.picture, ...entry.decoys], random),
  };
}
function sortTask(zs: number[], random: Random): Task {
  const pool = shuffle([...new Set(zs)], random);
  const groups = [...new Set(pool.map((z) => byZ(z).family))];
  for (const a of groups)
    for (const b of groups) {
      if (a === b) continue;
      const of = (f: Family) => pool.filter((z) => byZ(z).family === f);
      const first = of(a),
        second = of(b);
      if (first.length + second.length < 4) continue;
      return {
        kind: "sort",
        zs: shuffle(
          [
            first[0],
            second[0],
            ...shuffle([...first.slice(1), ...second.slice(1)], random).slice(
              0,
              2,
            ),
          ],
          random,
        ),
        families: [a, b],
      };
    }
  throw Error("Four elements in two families required");
}
function build(z: number, r: Random): Task {
  return { kind: "build", z, tiles: makeTiles(byZ(z).symbol, r) };
}
export function buildPackTest(
  pack: number,
  metZs: number[],
  random: Random,
): Task[] {
  const zs = shuffle(packNumbers[pack - 1], random);
  return [
    findTask(entryFor(zs[0])!, random),
    findTask(entryFor(zs[1])!, random),
    build(zs[2], random),
    build(zs[3], random),
    { kind: "home", z: zs[4] },
    sortTask([...zs, ...metZs], random),
  ];
}
export function buildTownTest(random: Random): Task[] {
  const finds = shuffle(core, random).slice(0, 4);
  const used = new Set(finds.map((e) => e.z));
  const rest = packNumbers
    .filter((pack) => !pack.some((z) => used.has(z)))
    .map((pack) => shuffle(pack, random)[0]);
  const pool = packNumbers.flat();
  const others = shuffle(
    [
      ...rest,
      ...shuffle(
        pool.filter((z) => !used.has(z) && !rest.includes(z)),
        random,
      ).slice(0, 6 - rest.length),
    ],
    random,
  );
  return [
    ...finds.map((e) => findTask(e, random)),
    ...others.slice(0, 4).map((z) => build(z, random)),
    ...others.slice(4).map((z) => ({ kind: "home" as const, z })),
    sortTask(pool, random),
    sortTask(pool, random),
  ];
}
export const packTestPassed = (n: number) => n >= 4;
export const townTestPassed = (n: number) => n >= 9;
export const townTestOpen = (last: string | null, day: string) =>
  !!last && day >= addDays(last, 14);
