export const samples = [
  {
    name: "Water",
    symbol: "H₂O",
    melt: 0,
    boil: 100,
    min: -30,
    max: 130,
    start: -15,
    source:
      "https://www.acs.org/middleschoolchemistry/simulations/chapter2/lesson5.html",
  },
  {
    name: "Oxygen",
    symbol: "O₂",
    melt: -219,
    boil: -183,
    min: -240,
    max: -160,
    start: -230,
    source: "https://webbook.nist.gov/cgi/cbook.cgi?ID=C7782447&Mask=1F",
  },
  {
    name: "Aluminium",
    symbol: "Al",
    melt: 660,
    boil: 2519,
    min: 0,
    max: 2800,
    start: 20,
    source: "https://periodic-table.rsc.org/element/13/aluminium",
  },
] as const;

export type Sample = (typeof samples)[number];
export type MatterState = "solid" | "liquid" | "gas" | "melting" | "boiling";

export function stateAt(temperature: number, sample: Sample): MatterState {
  if (temperature < sample.melt) return "solid";
  if (temperature === sample.melt) return "melting";
  if (temperature < sample.boil) return "liquid";
  if (temperature === sample.boil) return "boiling";
  return "gas";
}

export const descriptions: Record<MatterState | "evaporating", string> = {
  solid: "Particles wiggle in place.",
  melting: "Some particles start sliding past each other.",
  liquid: "Particles stay close and slide past each other.",
  boiling: "Gas bubbles form throughout the liquid.",
  gas: "Particles travel freely and spread out.",
  evaporating: "Some particles escape from the surface.",
};

const solid = Array.from({ length: 12 }, (_, index) => [
  85 + (index % 4) * 34,
  77 + Math.floor(index / 4) * 34,
]);
const liquid = [
  [41, 143],
  [77, 147],
  [112, 143],
  [146, 147],
  [183, 144],
  [217, 146],
  [58, 111],
  [95, 113],
  [130, 110],
  [165, 115],
  [199, 110],
  [235, 114],
];
const gas = [
  [31, 38],
  [106, 23],
  [192, 36],
  [250, 23],
  [60, 88],
  [135, 76],
  [213, 90],
  [275, 70],
  [25, 146],
  [95, 136],
  [165, 145],
  [247, 143],
];
export const positions: Record<MatterState | "evaporating", number[][]> = {
  solid,
  liquid,
  gas,
  melting: [...solid.slice(0, 8), ...liquid.slice(0, 4)],
  boiling: [...gas.slice(0, 5), ...liquid.slice(0, 7)],
  evaporating: [...gas.slice(0, 3), ...liquid.slice(0, 9)],
};
