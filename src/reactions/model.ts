const species = {
  "H₂": ["H", "H"],
  "O₂": ["O", "O"],
  "H₂O": ["H", "H", "O"],
  "N₂": ["N", "N"],
  "NH₃": ["N", "H", "H", "H"],
  "H₂O₂": ["H", "H", "O", "O"],
} as const;

export type Formula = keyof typeof species;

export const reactions = [
  {
    name: "Water forms",
    reactants: ["H₂", "O₂"],
    products: ["H₂O"],
    hint: "Start with two water molecules so there are two oxygen atoms on the right.",
  },
  {
    name: "Ammonia forms",
    reactants: ["N₂", "H₂"],
    products: ["NH₃"],
    hint: "One nitrogen molecule contains two nitrogen atoms. How many ammonia molecules would use both?",
  },
  {
    name: "Hydrogen peroxide breaks down",
    reactants: ["H₂O₂"],
    products: ["H₂O", "O₂"],
    hint: "Try two hydrogen peroxide molecules. Balance hydrogen first, then count how many oxygen atoms are left.",
  },
] as const;

export function countAtoms(
  formulas: readonly Formula[],
  coefficients: readonly number[],
) {
  const counts = { H: 0, N: 0, O: 0 };
  formulas.forEach((formula, index) => {
    for (const atom of species[formula]) counts[atom] += coefficients[index];
  });
  return counts;
}

export function commonDivisor(coefficients: readonly number[]) {
  for (let divisor = Math.min(...coefficients); divisor > 1; divisor--) {
    if (coefficients.every((count) => count % divisor === 0)) return divisor;
  }
  return 1;
}
