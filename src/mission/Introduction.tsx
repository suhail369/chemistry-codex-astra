import { useState } from "react";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { Picture } from "../activities/Picture";
import { lesson as t, game as g } from "../strings/en";
import a from "../activities/game.module.css";
import s from "./lesson.module.css";
export function Introduction({ done }: { done: () => void }) {
  const [step, set] = useState(0),
    [first, select] = useState(-1),
    [paired, pair] = useState<number[]>([]),
    [street, mark] = useState(-1);
  function next() {
    play("right");
    set(step + 1);
  }
  const types = [0, 1, 1, 0];
  function match(i: number) {
    if (first === -1) return select(i);
    if (first !== i && types[first] === types[i]) {
      play("right");
      pair([...paired, first, i]);
      if (paired.length === 2) next();
    } else play("not-yet");
    select(-1);
  }
  return (
    <section className={a.panel} key={step}>
      <div className={a.prompt}>
        <h1>{t.intro[step]}</h1>
        <Speaker text={t.intro[step] + " " + t.actions[step]} />
      </div>
      <p>{t.actions[step]}</p>
      {step === 0 && (
        <button className={s.spoon} aria-label={t.actions[step]} onClick={next}>
          <Picture name="Spoon" />
        </button>
      )}
      {step === 1 && (
        <div className={s.atoms}>
          {Array.from({ length: 12 }, (_, i) => (
            <button
              key={i}
              aria-label={t.atoms[0] + " " + (i + 1)}
              onClick={next}
            />
          ))}
        </div>
      )}
      {step === 2 && (
        <div className={s.atoms}>
          {types.map((v, i) => (
            <button
              key={i}
              aria-label={t.atoms[v] + " " + (i + 1)}
              aria-pressed={first === i}
              data-stripe={v}
              disabled={paired.includes(i)}
              onClick={() => match(i)}
            />
          ))}
        </div>
      )}
      {step >= 3 && (
        <>
          <img className={s.street} src="/town.svg" alt="" />
          <div className={s.block}>
            {[
              "Li",
              "Be",
              "B",
              "C",
              "Na",
              "Mg",
              "Al",
              "Si",
              "K",
              "Ca",
              "Ga",
              "Ge",
            ].map((v, i) => (
              <button
                key={v}
                data-lit={street === i % 4}
                onClick={() => {
                  if (step === 3) next();
                  else {
                    mark(i % 4);
                    play("light-up");
                  }
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </>
      )}
      {street >= 0 && (
        <>
          <p>{t.guide}</p>
          <button className={a.primary} onClick={done}>
            {g.next}
            <span aria-hidden="true"> →</span>
          </button>
        </>
      )}
    </section>
  );
}
