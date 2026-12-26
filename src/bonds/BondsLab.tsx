import { useState } from "react";
import { Link } from "react-router-dom";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { ParticleModel } from "../mixtures/MixturesLab";
import { useLessonProgress } from "../modules/lessonProgress";
import s from "../mixtures/mixtures.module.css";

export const formulaTasks = [
  {
    name: "Water",
    formula: "H₂O",
    particle: "H₂O",
    choices: ["HO₂", "H₂O", "H₂O₂"],
    explanation:
      "The small 2 belongs to H. Water has two hydrogen atoms and one oxygen atom.",
  },
  {
    name: "Carbon dioxide",
    formula: "CO₂",
    particle: "CO₂",
    choices: ["C₂O", "CO", "CO₂"],
    explanation:
      "The small 2 belongs to O. Carbon dioxide has one carbon atom and two oxygen atoms.",
  },
  {
    name: "Nitrogen gas",
    formula: "N₂",
    particle: "N₂",
    choices: ["N₂", "N", "N₃"],
    explanation:
      "Two nitrogen atoms joined together form one nitrogen molecule. It is still an element.",
  },
] as const;

const intro =
  "A chemical bond holds atoms together. A molecular formula tells you which atoms are in one molecule and how many of each there are.";

export function BondsLab() {
  const progress = useLessonProgress("bonds", formulaTasks.length);
  if (progress.saved === undefined) return <p role="status">Loading lesson…</p>;
  return (
    <Lesson
      initial={progress.saved}
      save={progress.save}
      status={progress.status}
    />
  );
}

function Lesson({
  initial,
  save,
  status,
}: {
  initial: number;
  save: (step: number) => void;
  status: string;
}) {
  const [index, setIndex] = useState(initial);
  const [answer, setAnswer] = useState("");
  const task = formulaTasks[index];
  const correct = task && answer === task.formula;

  return (
    <main className={s.page}>
      <nav>
        <Link to="/">← Back to Element Town</Link>
        <span>Phase 5</span>
      </nav>
      <header>
        <h1>Bonds and formulas</h1>
        <p>{intro}</p>
        <Speaker text={intro} auto={false} />
        <details>
          <summary>How to read a formula</summary>
          <p>
            The small number after an element symbol is called a subscript. It
            counts atoms of that element. When there is no subscript, count one
            atom.
          </p>
          <p>
            In O₂, two oxygen atoms are bonded in one molecule. Some compounds,
            such as table salt, form repeating structures. Their formulas show
            the simplest ratio instead.
          </p>
        </details>
      </header>
      <p role="status">{status}</p>
      {task ? (
        <div className={s.workbench}>
          <section className={s.viewer} aria-labelledby="molecule-heading">
            <h2 id="molecule-heading">{task.name}</h2>
            <ParticleModel particles={[task.particle]} describeAtoms />
            <p>Count the atoms in one group.</p>
          </section>
          <section className={s.controls}>
            <p className={s.kicker}>
              Formula {index + 1} of {formulaTasks.length}
            </p>
            <h2>Match the formula</h2>
            <div className={s.choices}>
              {task.choices.map((choice) => (
                <button
                  key={choice}
                  aria-pressed={answer === choice}
                  disabled={correct}
                  onClick={() => {
                    setAnswer(choice);
                    if (choice === task.formula) {
                      play("right");
                      save(index + 1);
                    } else {
                      play("not-yet");
                    }
                  }}
                >
                  {choice}
                </button>
              ))}
            </div>
            <p role="status">
              {correct
                ? task.explanation
                : answer
                  ? "Try again. Look at which symbol each small number follows."
                  : ""}
            </p>
            {correct && (
              <button
                className={s.primary}
                onClick={() => {
                  setIndex(index + 1);
                  setAnswer("");
                }}
              >
                {index + 1 === formulaTasks.length
                  ? "Finish challenge"
                  : "Next formula →"}
              </button>
            )}
          </section>
        </div>
      ) : (
        <section className={s.controls}>
          <h2>All three formulas matched!</h2>
          <p>From memory, what does the 2 in CO₂ count?</p>
          <details>
            <summary>Reveal the answer</summary>
            <p>It counts two oxygen atoms in each carbon dioxide molecule.</p>
          </details>
          <button className={s.primary} onClick={() => setIndex(0)}>
            Match again
          </button>
        </section>
      )}
    </main>
  );
}
