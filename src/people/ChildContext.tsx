import { createContext, useContext } from "react";
import type { Child, Family } from "../firebase/family";
import type { Progress } from "../firebase/progress";
export const ChildContext = createContext<{
  family: Family;
  child: Child;
  demo?: boolean;
  setRead?: (read: boolean) => void;
  progress: Progress;
  switchChild(): void;
} | null>(null);
export function useChild() {
  const value = useContext(ChildContext);
  if (!value) throw Error("Select a player");
  return value;
}
