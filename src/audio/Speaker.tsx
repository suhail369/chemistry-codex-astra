import { useContext, useEffect } from "react";
import { ChildContext } from "../people/ChildContext";
import { useSpeechAvailable, silence, speak } from "./speech";
import { game as g } from "../strings/en";
import s from "../activities/game.module.css";
export function Speaker({
  text,
  auto = true,
}: {
  text: string;
  auto?: boolean;
}) {
  const available = useSpeechAvailable();
  const read = useContext(ChildContext)?.child.readAloud;
  useEffect(() => {
    if (auto && read && available) speak(text);
    return () => {
      if (auto) silence();
    };
  }, [text, read, auto, available]);
  if (!available) return null;
  return (
    <button
      className={s.speaker}
      type="button"
      aria-label={g.listen}
      onClick={() => speak(text)}
    >
      <svg
        viewBox="0 0 32 32"
        width="30"
        height="30"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 12H8L15 6V26L8 20H3Z" fill="#ffda60" />
        <path d="M20 11Q25 16 20 21M24 6Q34 16 24 26" />
      </svg>
    </button>
  );
}
