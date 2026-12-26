export interface Case {
  title: string;
  clue: string;
  question: string;
  choices: readonly string[];
  answer: string;
  explanation: string;
}

const phChoices = ["Acidic", "Neutral", "Basic"] as const;

export const indicatorSamples = [
  {
    title: "Sample A",
    ph: 3,
    answer: "Acidic",
    explanation: "A reading below 7 is acidic.",
  },
  {
    title: "Sample B",
    ph: 7,
    answer: "Neutral",
    explanation: "At room temperature, a reading of 7 is neutral.",
  },
  {
    title: "Sample C",
    ph: 10,
    answer: "Basic",
    explanation: "A reading above 7 is basic.",
  },
] as const;

export const acidsCases = indicatorSamples.map((sample) => ({
  ...sample,
  clue: "Use the virtual indicator to measure this sample.",
  question: "What does the pH tell you?",
  choices: phChoices,
}));

export const detectiveCases: readonly Case[] = [
  {
    title: "The missing element label",
    clue: "A mystery atom has eight protons, eight neutrons and eight electrons. The periodic table shows nitrogen at atomic number 7, oxygen at 8 and neon at 10.",
    question: "Which element is in the sample?",
    choices: ["Nitrogen", "Oxygen", "Neon"],
    answer: "Oxygen",
    explanation:
      "The proton count is the atomic number. Eight protons identify oxygen.",
  },
  {
    title: "The mixed-up gas sample",
    clue: "The container holds separate oxygen molecules and helium atoms. The oxygen and helium particles are not bonded to each other.",
    question: "How should the gas sample be labelled?",
    choices: ["Element", "Compound", "Mixture"],
    answer: "Mixture",
    explanation:
      "Oxygen and helium are two different substances present together.",
  },
  {
    title: "The missing coefficient",
    clue: "A torn lab card reads 2 H₂ + ? O₂ → 2 H₂O. The product side contains two oxygen atoms.",
    question: "What coefficient belongs before O₂?",
    choices: ["1", "2", "4"],
    answer: "1",
    explanation:
      "One oxygen molecule supplies two oxygen atoms. Four hydrogen atoms and two oxygen atoms appear on each side.",
  },
  {
    title: "The unlabelled reading",
    clue: "A virtual pH meter shows 9 at room temperature.",
    question: "What does that reading tell you about the sample?",
    choices: phChoices,
    answer: "Basic",
    explanation: "Nine is above seven, so the sample is basic.",
  },
];
