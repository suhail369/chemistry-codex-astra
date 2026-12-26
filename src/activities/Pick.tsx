import { families } from "../data/elements";
import { MiniMap } from "../table/FamilyView";
import { tint, title } from "../table/PeriodicTable";
import type { Round } from "./types";
import s from "./game.module.css";
export function Pick({ task, attempt, missed }: Round<"pick">) {
  return (
    <div className={s.choices}>
      {task.options.map((v) => {
        const f = families.find((f) => f === v.toLowerCase());
        return (
          <button
            key={v}
            className={s.choice}
            style={f ? tint(f) : undefined}
            data-hint={!!missed.length && v === task.answer}
            onClick={() =>
              attempt(v === task.answer ? [] : [task.z], title(task.answer))
            }
          >
            {f ? (
              <>
                <MiniMap family={f} />
                {title(f)}
              </>
            ) : (
              <strong>{v}</strong>
            )}
          </button>
        );
      })}
    </div>
  );
}
