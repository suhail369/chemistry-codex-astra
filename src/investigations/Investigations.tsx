import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import { useLessonProgress } from "../modules/lessonProgress";
import { acidsCases, detectiveCases, type Case } from "./model";
import layout from "../mixtures/mixtures.module.css";
import s from "./investigations.module.css";

interface LessonContent {
  id: "acids" | "detective";
  phase: number;
  title: string;
  intro: string;
  cases: readonly Case[];
  end: string;
  recall: string;
  takeaway: string;
  guide?: ReactNode;
  instrument?: (
    index: number,
    measured: boolean,
    measure: () => void,
  ) => ReactNode;
}

const acids: LessonContent = {
  id: "acids",
  phase: 7,
  title: "Acids and bases",
  intro:
    "Use a virtual indicator to measure the pH of three water-based samples.",
  cases: acidsCases,
  end: "All three samples classified!",
  recall: "From memory, how would you classify a sample with a pH of 5?",
  takeaway: "It is acidic because 5 is below 7.",
  guide: (
    <details>
      <summary>How to read pH</summary>
      <p>
        At room temperature, below 7 is acidic, 7 is neutral, and above 7 is
        basic. An indicator can change colour as pH changes. This simulation
        gives you a number as well as a colour.
      </p>
    </details>
  ),
  instrument: (index, measured, measure) => (
    <Indicator
      ph={acidsCases[index].ph}
      measured={measured}
      measure={measure}
    />
  ),
};

const detective: LessonContent = {
  id: "detective",
  phase: 8,
  title: "Chemistry detective",
  intro:
    "The town lab has four cases to solve. Read the evidence and use what you learned about atoms, mixtures, reactions, and pH.",
  cases: detectiveCases,
  end: "All four cases solved!",
  recall: "Pick one case and explain which clue helped you solve it.",
  takeaway:
    "For example, the number of protons was the clue that identified oxygen.",
};

function Indicator({
  ph,
  measured,
  measure,
}: {
  ph: number;
  measured: boolean;
  measure: () => void;
}) {
  return (
    <div className={s.instrument}>
      <div className={s.scale} aria-hidden="true">
        {Array.from({ length: 15 }, (_, value) => (
          <span
            className={value < 7 ? s.acid : value === 7 ? s.neutral : s.base}
            key={value}
          >
            <span className={measured && value === ph ? s.selected : undefined}>
              {value}
            </span>
          </span>
        ))}
      </div>
      <p className={s.reading} role="status">
        {measured ? `Indicator reading: pH ${ph}` : "Ready to measure"}
      </p>
      <button className={layout.primary} onClick={measure}>
        Measure pH
      </button>
    </div>
  );
}

export function AcidsLab() {
  return <Investigation content={acids} />;
}

export function DetectiveLab() {
  return <Investigation content={detective} />;
}

function Investigation({ content }: { content: LessonContent }) {
  const progress = useLessonProgress(content.id, content.cases.length);
  if (progress.saved === undefined) return <p role="status">Loading lesson…</p>;
  return (
    <Lesson
      content={content}
      initial={progress.saved}
      save={progress.save}
      status={progress.status}
    />
  );
}

function Lesson({
  content,
  initial,
  save,
  status,
}: {
  content: LessonContent;
  initial: number;
  save: (step: number) => void;
  status: string;
}) {
  const [index, setIndex] = useState(initial);
  const [choice, setChoice] = useState("");
  const [measured, setMeasured] = useState(false);
  const item = content.cases[index];
  const correct = item && choice === item.answer;

  function go(next: number) {
    setChoice("");
    setMeasured(false);
    setIndex(next);
  }

  function answer(value: string) {
    setChoice(value);
    if (item.answer === value) {
      play("right");
      save(index + 1);
    } else {
      play("not-yet");
    }
  }

  return (
    <main className={layout.page}>
      <nav>
        <Link to="/">← Back to Element Town</Link>
        <span>Phase {content.phase}</span>
      </nav>
      <header>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
        <Speaker text={content.intro} auto={false} />
        {content.guide}
      </header>
      <p role="status">{status}</p>
      {item ? (
        <div className={layout.workbench}>
          <section className={layout.viewer} aria-labelledby="investigation">
            <h2 id="investigation">{item.title}</h2>
            <p>{item.clue}</p>
            <Speaker text={item.clue} />
            {content.instrument?.(index, measured, () => setMeasured(true))}
          </section>
          <section className={layout.controls}>
            <p className={layout.kicker}>
              {index + 1} of {content.cases.length}
            </p>
            <h2>{item.question}</h2>
            {content.instrument && !measured && (
              <p>Measure the sample to unlock the choices.</p>
            )}
            <div className={layout.choices}>
              {item.choices.map((value) => (
                <button
                  key={value}
                  aria-pressed={choice === value}
                  disabled={correct || Boolean(content.instrument && !measured)}
                  onClick={() => answer(value)}
                >
                  {value}
                </button>
              ))}
            </div>
            <p role="status">
              {correct
                ? item.explanation
                : choice
                  ? "Read the evidence again and try a different answer."
                  : ""}
            </p>
            {correct && (
              <button className={layout.primary} onClick={() => go(index + 1)}>
                {index + 1 === content.cases.length
                  ? "Finish challenge"
                  : content.id === "acids"
                    ? "Next sample →"
                    : "Next case →"}
              </button>
            )}
          </section>
        </div>
      ) : (
        <section className={layout.controls}>
          <h2>{content.end}</h2>
          <p>{content.recall}</p>
          <details>
            <summary>Reveal an answer</summary>
            <p>{content.takeaway}</p>
          </details>
          <button className={layout.primary} onClick={() => go(0)}>
            Try again
          </button>
        </section>
      )}
    </main>
  );
}
