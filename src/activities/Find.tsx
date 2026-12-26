import type { Round } from "./types";
import { Picture } from "./Picture";
import s from "./game.module.css";
export function Find({ task, attempt, missed }: Round<"find">) {
  return (
    <div className={s.choices}>
      {task.options.map((v) => (
        <button
          key={v}
          className={s.choice}
          data-hint={!!missed.length && v === task.answer}
          onClick={() =>
            attempt(v === task.answer ? [] : [task.z], task.answer)
          }
        >
          <Picture name={v} />
          {v}
        </button>
      ))}
    </div>
  );
}
