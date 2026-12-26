import { phases } from "../strings/en";
export interface Module {
  id: string;
  order: number;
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
  status: i < 2 ? "open" : "later",
}));
