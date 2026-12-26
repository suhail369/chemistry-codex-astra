export const categories = ["Element", "Compound", "Mixture"] as const;
type Category = (typeof categories)[number];
export type Particle = "He" | "O₂" | "H₂O" | "N₂" | "CO₂";
type Atom = "He" | "O" | "H" | "N" | "C";

export const models = {
  He: { name: "helium atoms", atoms: ["He"] },
  "O₂": { name: "oxygen molecules", atoms: ["O", "O"] },
  "H₂O": { name: "water molecules", atoms: ["H", "O", "H"] },
  "N₂": { name: "nitrogen molecules", atoms: ["N", "N"] },
  "CO₂": { name: "carbon dioxide molecules", atoms: ["O", "C", "O"] },
} satisfies Record<Particle, { name: string; atoms: Atom[] }>;

interface Sample {
  name: string;
  particles: readonly Particle[];
  category: Category;
  explanation: string;
}

export const examples = [
  {
    name: "Oxygen gas",
    particles: ["O₂"],
    category: "Element",
    explanation:
      "Each oxygen molecule contains two atoms of the same element. The whole sample contains only oxygen atoms.",
  },
  {
    name: "Pure water",
    particles: ["H₂O"],
    category: "Compound",
    explanation:
      "Every water molecule has two hydrogen atoms bonded to one oxygen atom.",
  },
  {
    name: "A sample of air",
    particles: ["N₂", "O₂"],
    category: "Mixture",
    explanation:
      "Air contains separate nitrogen and oxygen molecules, along with smaller amounts of other gases.",
  },
  {
    name: "Helium gas",
    particles: ["He"],
    category: "Element",
    explanation: "This sample contains only helium atoms. They appear singly.",
  },
  {
    name: "Pure carbon dioxide",
    particles: ["CO₂"],
    category: "Compound",
    explanation:
      "Every carbon dioxide molecule has one carbon atom bonded to two oxygen atoms.",
  },
  {
    name: "Oxygen mixed with helium",
    particles: ["O₂", "He"],
    category: "Mixture",
    explanation:
      "Oxygen molecules and helium atoms share the same container as separate particles.",
  },
] as const satisfies readonly Sample[];
