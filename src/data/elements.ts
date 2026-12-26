import csv from "./elements.csv?raw";
export const families = [
  "nonmetal",
  "noble gas",
  "alkali metal",
  "alkaline earth metal",
  "metalloid",
  "halogen",
  "post-transition metal",
  "transition metal",
  "lanthanide",
  "actinide",
] as const;
export type Family = (typeof families)[number];
export type State = "solid" | "liquid" | "gas" | "unknown";
export interface Element {
  z: number;
  symbol: string;
  name: string;
  family: Family;
  state: State;
  mass: string;
}
const spellings: Record<number, string> = {
  13: "Aluminium",
  16: "Sulphur",
  55: "Caesium",
};
// PubChem via https://raw.githubusercontent.com/datasets/periodic-table/main/data/elements.csv
// Only the first eight columns are used. Quoted commas occur after these.
const rows = csv
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => line.split(",", 8));
export const elements: Element[] = rows.map(
  ([number, symbol, name, , , family, state, mass]) => ({
    z: +number,
    symbol,
    name: spellings[+number] ?? name,
    family: family.toLowerCase() as Family,
    state: state.startsWith("Expected")
      ? "unknown"
      : (state.toLowerCase() as State),
    mass,
  }),
);
export function byZ(z: number) {
  if (!elements[z - 1]) throw RangeError("Unknown atomic number");
  return elements[z - 1];
}
export function gridPosition(z: number) {
  if (z >= 57 && z <= 71) return { row: 9, col: z - 54 };
  if (z >= 89 && z <= 103) return { row: 10, col: z - 86 };
  return { row: +rows[z - 1][3], col: +rows[z - 1][4] };
}
