import { phases } from "../strings/en";
export interface Module {
  id: string;
  order: number;
  path?: string;
  title: string;
  status: "open" | "later";
}
export const modules: Module[] = phases.map((title, i) => ({
  id: [
    "periodic-table",
    "states",
    "atom",
    "mixtures",
    "bonds",
    "reactions",
    "acids",
    "detective",
  ][i],
  order: i + 1,
  title,
  path: [
    "/table",
    "/states",
    "/atoms",
    "/mixtures",
    "/bonds",
    "/reactions",
    "/acids",
    "/detective",
  ][i],
  status: "open",
}));
