import type { Family } from "../data/elements";
export type Task =
  | { kind: "find"; z: number; options: string[]; answer: string }
  | { kind: "build"; z: number; tiles: string[] }
  | { kind: "home"; z: number }
  | { kind: "sort"; zs: number[]; families: [Family, Family] }
  | {
      kind: "pick";
      z: number;
      prompt: string;
      options: string[];
      answer: string;
    };
export interface Result {
  correct: boolean;
  missed: number[];
}
export interface ActivityProps<T extends Task = Task> {
  task: T;
  onDone(r: Result): void;
  guess?: boolean;
  hook?: string;
  teach?: boolean;
}
export type Kind<T extends Task["kind"]> = Extract<Task, { kind: T }>;
export type Round<T extends Task["kind"]> = {
  task: Kind<T>;
  attempt: (missed: number[], hint?: string) => void;
  missed: number[];
  teach?: boolean;
};
export function shuffle<T>(items: T[], random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
