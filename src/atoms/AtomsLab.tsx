import { useState } from "react";
import { Link } from "react-router-dom";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { useLessonProgress } from "../modules/lessonProgress";
import { atoms as t } from "../strings/en";
import {
  builds,
  describe,
  emptyAtom,
  matches,
  maxParticles,
  particleLabels,
  particles,
  type Atom,
  type Particle,
} from "./model";
import s from "./atoms.module.css";

function AtomDiagram({ atom }: { atom: Atom }) {
  const nucleus = [
    ...Array.from({ length: atom.protons }, () => "+"),
    ...Array.from({ length: atom.neutrons }, () => "0"),
  ];
  return (
    <div className={s.diagram} aria-hidden="true">
      <div className={s.cloud} />
      <div className={s.nucleus}>
        {nucleus.map((label, index) => (
          <span className={label === "+" ? s.protons : s.neutrons} key={index}>
            {label}
          </span>
        ))}
      </div>
      {Array.from({ length: atom.electrons }, (_, index) => (
        <span className={s.electron} key={index}>
          −
        </span>
      ))}
    </div>
  );
}

export function AtomsLab() {
  const progress = useLessonProgress("atom", builds.length);
  if (progress.saved === undefined) return <p role="status">Loading lesson…</p>;
  return (
    <Lesson
      initial={progress.saved}
      saved={progress.saved}
      save={progress.save}
      status={progress.status}
    />
  );
}

function Lesson({
  initial,
  saved,
  save,
  status,
}: {
  initial: number;
  saved: number;
  save: (step: number) => void;
  status: string;
}) {
  const [index, setIndex] = useState(initial);
  const [atom, setAtom] = useState<Atom>(
    () => builds[initial - 1]?.target ?? emptyAtom,
  );
  const [feedback, setFeedback] = useState("");
  const [passed, setPassed] = useState(false);
  const build = builds[index];
  const facts = describe(atom);
  const charge = facts.charge > 0 ? `+${facts.charge}` : facts.charge;

  function adjust(particle: Particle, delta: number) {
    setFeedback("");
    setAtom((current) => ({
      ...current,
      [particle]: Math.max(
        0,
        Math.min(maxParticles, current[particle] + delta),
      ),
    }));
  }

  function checkBuild() {
    if (!build) return;
    const correct = matches(atom, build.target);
    play(correct ? "right" : "not-yet");
    if (!correct) {
      setFeedback(t.tryAgain);
      return;
    }
    setPassed(true);
    setFeedback(build.takeaway);
    save(index + 1);
  }

  function restart() {
    setIndex(0);
    setAtom(emptyAtom);
    setFeedback("");
    setPassed(false);
  }

  return (
    <main className={s.page}>
      <nav>
        <Link to="/">← Back to Element Town</Link>
        <span>Phase 3</span>
      </nav>
      <p role="status">{status}</p>
      <header>
        <p className={s.kicker}>Inside the atom</p>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <Speaker text={t.intro} auto={false} />
      </header>
      <div className={s.workbench}>
        <section className={s.viewer} aria-labelledby="atom-model">
          <h2 id="atom-model">Your model</h2>
          <AtomDiagram atom={atom} />
          <dl className={s.facts} aria-live="polite">
            <div>
              <dt>Element</dt>
              <dd>{facts.element}</dd>
            </div>
            <div>
              <dt>Mass number</dt>
              <dd>{atom.protons ? facts.mass : "—"}</dd>
            </div>
            <div>
              <dt>Net charge</dt>
              <dd>{charge}</dd>
            </div>
          </dl>
          <p className={s.caption}>{t.modelNote}</p>
        </section>
        <section className={s.controls} aria-labelledby="atom-task">
          <p className={s.kicker}>
            {saved} of {builds.length} builds saved
          </p>
          {build ? (
            <>
              <h2 id="atom-task">Build {build.name}</h2>
              <p>{build.task}</p>
              <Speaker text={build.task} />
              <fieldset disabled={passed}>
                <legend>Particle counts</legend>
                {particles.map((particle) => (
                  <div className={s.row} key={particle}>
                    <strong>{particleLabels[particle]}</strong>
                    <button
                      aria-label={`Remove one from ${particle}`}
                      disabled={atom[particle] === 0}
                      onClick={() => adjust(particle, -1)}
                    >
                      −
                    </button>
                    <output aria-label={particle}>{atom[particle]}</output>
                    <button
                      aria-label={`Add one to ${particle}`}
                      disabled={atom[particle] === maxParticles}
                      onClick={() => adjust(particle, 1)}
                    >
                      +
                    </button>
                  </div>
                ))}
              </fieldset>
              <p role="status">{feedback}</p>
              {passed ? (
                <button
                  className={s.primary}
                  onClick={() => {
                    setIndex(index + 1);
                    setFeedback("");
                    setPassed(false);
                  }}
                >
                  {index + 1 === builds.length
                    ? "Finish lesson"
                    : "Next build →"}
                </button>
              ) : (
                <button className={s.primary} onClick={checkBuild}>
                  Check my atom
                </button>
              )}
            </>
          ) : (
            <>
              <h2 id="atom-task">All three atoms built!</h2>
              <p>{t.recall}</p>
              <details>
                <summary>Reveal the answer</summary>
                <p>{t.answer}</p>
              </details>
              <button className={s.primary} onClick={restart}>
                Build again
              </button>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
