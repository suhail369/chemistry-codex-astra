import { useState } from "react";
import { Link } from "react-router-dom";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { useLessonProgress } from "../modules/lessonProgress";
import { commonDivisor, countAtoms, reactions, type Formula } from "./model";
import layout from "../mixtures/mixtures.module.css";
import s from "./reactions.module.css";

const intro =
  "In a chemical reaction, atoms from the starting substances rearrange into new substances. Count each kind of atom before and after. The totals should match.";
const elements = ["H", "N", "O"] as const;
const elementNames = { H: "Hydrogen (H)", N: "Nitrogen (N)", O: "Oxygen (O)" };
const unit = [1, 1, 1];

export function ReactionsLab() {
  const progress = useLessonProgress("reactions", reactions.length);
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
  const [coefficients, setCoefficients] = useState(unit);
  const [feedback, setFeedback] = useState("");
  const [passed, setPassed] = useState(false);
  const task = reactions[index];
  const before = task && countAtoms(task.reactants, coefficients);
  const after =
    task &&
    countAtoms(task.products, coefficients.slice(task.reactants.length));

  function move(next: number) {
    setIndex(next);
    setCoefficients(unit);
    setFeedback("");
    setPassed(false);
  }

  function check() {
    const mismatch = elements.find((atom) => before[atom] !== after[atom]);
    if (mismatch) {
      play("not-yet");
      setFeedback(
        `Check ${elementNames[mismatch]} again. There are ${before[mismatch]} before and ${after[mismatch]} after.`,
      );
      return;
    }
    const divisor = commonDivisor(coefficients);
    if (divisor > 1) {
      play("not-yet");
      setFeedback(
        `The atom counts match. Divide each coefficient by ${divisor} to use the smallest whole-number ratio.`,
      );
      return;
    }
    play("right");
    setFeedback(
      "Balanced! Each kind of atom has the same total on both sides.",
    );
    setPassed(true);
    save(index + 1);
  }

  function group(formulas: readonly Formula[], offset: number) {
    return formulas.map((formula, slot) => {
      const position = offset + slot;
      return (
        <label className={s.term} key={formula}>
          <span>{formula}</span>
          <select
            aria-label={`Coefficient for ${formula}`}
            value={coefficients[position]}
            disabled={passed}
            onChange={(event) => {
              const value = Number(event.target.value);
              setCoefficients((current) =>
                current.map((count, i) => (i === position ? value : count)),
              );
              setFeedback("");
            }}
          >
            {[1, 2, 3, 4, 5, 6].map((count) => (
              <option key={count}>{count}</option>
            ))}
          </select>
        </label>
      );
    });
  }

  return (
    <main className={layout.page}>
      <nav>
        <Link to="/">← Back to Element Town</Link>
        <span>Phase 6</span>
      </nav>
      <header>
        <h1>Reaction workshop</h1>
        <p>{intro}</p>
        <Speaker text={intro} auto={false} />
        <details>
          <summary>How to balance an equation</summary>
          <p>
            Reactants are the starting substances. Products are the substances
            formed. A coefficient counts whole molecules and multiplies every
            atom in the formula. For example, 2 H₂O contains four hydrogen atoms
            and two oxygen atoms.
          </p>
          <p>
            Keep each formula fixed. Change the coefficients until both sides
            have the same atom counts, then use the smallest whole-number ratio.
          </p>
        </details>
      </header>
      <p role="status">{status}</p>
      {task ? (
        <div className={layout.workbench}>
          <section className={layout.viewer} aria-labelledby="atom-count">
            <h2 id="atom-count">Count the atoms</h2>
            <table className={s.totals}>
              <thead>
                <tr>
                  <th scope="col">Element</th>
                  <th scope="col">Before</th>
                  <th scope="col">After</th>
                </tr>
              </thead>
              <tbody>
                {elements
                  .filter((atom) => before[atom] || after[atom])
                  .map((atom) => (
                    <tr key={atom}>
                      <th scope="row">{elementNames[atom]}</th>
                      <td>{before[atom]}</td>
                      <td>{after[atom]}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
          <section className={layout.controls}>
            <p className={layout.kicker}>
              Reaction {index + 1} of {reactions.length}
            </p>
            <h2>{task.name}</h2>
            <p className={s.preview}>
              {task.reactants
                .map((formula, i) => `${coefficients[i]} ${formula}`)
                .join(" + ")}
              {" → "}
              {task.products
                .map(
                  (formula, i) =>
                    `${coefficients[task.reactants.length + i]} ${formula}`,
                )
                .join(" + ")}
            </p>
            <div className={s.equation}>
              <fieldset>
                <legend>Reactants</legend>
                {group(task.reactants, 0)}
              </fieldset>
              <span aria-hidden="true">→</span>
              <fieldset>
                <legend>Products</legend>
                {group(task.products, task.reactants.length)}
              </fieldset>
            </div>
            <details>
              <summary>Show a hint</summary>
              <p>{task.hint}</p>
            </details>
            <p role="status">{feedback}</p>
            {passed ? (
              <button
                className={layout.primary}
                onClick={() => move(index + 1)}
              >
                {index + 1 === reactions.length
                  ? "Finish challenge"
                  : "Next reaction →"}
              </button>
            ) : (
              <button className={layout.primary} onClick={check}>
                Check the equation
              </button>
            )}
          </section>
        </div>
      ) : (
        <section className={layout.controls}>
          <h2>All three reactions balanced!</h2>
          <p>
            From memory, how many oxygen atoms are in 2 H₂O? How many hydrogen
            atoms?
          </p>
          <details>
            <summary>Reveal the answer</summary>
            <p>Two oxygen atoms and four hydrogen atoms.</p>
          </details>
          <button className={layout.primary} onClick={() => move(0)}>
            Balance again
          </button>
        </section>
      )}
    </main>
  );
}
