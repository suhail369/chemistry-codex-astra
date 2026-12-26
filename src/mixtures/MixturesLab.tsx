import { useState } from "react";
import { Link } from "react-router-dom";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { useLessonProgress } from "../modules/lessonProgress";
import { mixtures as t } from "../strings/en";
import { categories, examples, models, type Particle } from "./model";
import s from "./mixtures.module.css";

export function ParticleModel({
  particles,
  describeAtoms = false,
}: {
  particles: readonly Particle[];
  describeAtoms?: boolean;
}) {
  return (
    <figure className={s.model}>
      <div className={s.chamber} aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => {
          const particle = particles[index % particles.length];
          return (
            <div className={s.molecule} key={index}>
              {models[particle].atoms.map((atom, i) => (
                <span key={i} data-atom={atom}>
                  {atom}
                </span>
              ))}
            </div>
          );
        })}
      </div>
      <figcaption>
        Showing{" "}
        {particles.map((particle) => models[particle].name).join(" and ")}.
        {describeAtoms &&
          ` Each group contains ${models[particles[0]].atoms.join(", ")}.`}
        {particles.length > 1 &&
          particles.includes("N₂") &&
          " The model omits trace gases and simplifies proportions."}
      </figcaption>
    </figure>
  );
}

export function MixturesLab() {
  const progress = useLessonProgress("mixtures", examples.length);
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
  const [example, setExample] = useState(0);
  const [question, setQuestion] = useState(initial);
  const [sorting, setSorting] = useState(false);
  const [choice, setChoice] = useState<(typeof categories)[number]>();
  const item = sorting ? examples[question] : examples[example];
  const correct = choice !== undefined && item?.category === choice;

  function choose(category: (typeof categories)[number]) {
    if (!item) return;
    setChoice(category);
    if (category !== item.category) {
      play("not-yet");
      return;
    }
    play("right");
    save(question + 1);
  }

  return (
    <main className={s.page}>
      <nav>
        <Link to="/">← Back to Element Town</Link>
        <span>Phase 4</span>
      </nav>
      <p role="status">{status}</p>
      <header>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <Speaker text={t.intro} auto={false} />
      </header>
      {item ? (
        <div className={s.workbench}>
          <section className={s.viewer} aria-labelledby="sample-heading">
            <h2 id="sample-heading">{item.name}</h2>
            <ParticleModel particles={item.particles} />
          </section>
          <section className={s.controls} aria-labelledby="sort-heading">
            {sorting ? (
              <>
                <p className={s.kicker}>
                  Sample {question + 1} of {examples.length}
                </p>
                <h2 id="sort-heading">Sort this sample</h2>
                <p>{t.prompt}</p>
                <Speaker
                  text={`${item.name}. Showing ${item.particles.map((particle) => models[particle].name).join(" and ")}. ${t.prompt}`}
                />
                <div className={s.choices}>
                  {categories.map((category) => (
                    <button
                      key={category}
                      aria-pressed={choice === category}
                      disabled={correct}
                      onClick={() => choose(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>
                <p role="status">
                  {correct ? item.explanation : choice ? t.retry : ""}
                </p>
                {correct && (
                  <button
                    className={s.primary}
                    onClick={() => {
                      setQuestion(question + 1);
                      setChoice(undefined);
                    }}
                  >
                    {question + 1 === examples.length
                      ? "Finish challenge"
                      : "Next sample →"}
                  </button>
                )}
              </>
            ) : (
              <>
                <h2 id="sort-heading">Compare three samples</h2>
                <div className={s.choices}>
                  {categories.map((category, index) => (
                    <button
                      key={category}
                      aria-pressed={example === index}
                      onClick={() => setExample(index)}
                    >
                      {category}
                    </button>
                  ))}
                </div>
                <p>{t.definitions[item.category]}</p>
                <p>{item.explanation}</p>
                <button className={s.primary} onClick={() => setSorting(true)}>
                  {saved === examples.length
                    ? "See challenge results"
                    : saved
                      ? "Resume sorting →"
                      : "Try the sorting challenge →"}
                </button>
              </>
            )}
          </section>
        </div>
      ) : (
        <section className={s.controls}>
          <h2>All six samples sorted!</h2>
          <p>{t.recall}</p>
          <details>
            <summary>Reveal the answer</summary>
            <p>{t.answer}</p>
          </details>
          <button className={s.primary} onClick={() => setQuestion(0)}>
            Sort again
          </button>
        </section>
      )}
    </main>
  );
}
