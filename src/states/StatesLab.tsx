import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Speaker } from "../audio/Speaker";
import { play } from "../audio/sounds";
import {
  descriptions,
  positions,
  samples,
  stateAt,
  type MatterState,
  type Sample,
} from "./model";
import { report } from "../firebase/app";
import { useChild } from "../people/ChildContext";
import {
  questionCount,
  saveStatesProgress,
  watchStatesProgress,
  type StatesProgress,
} from "./progress";
import s from "./states.module.css";

const challenge = [
  {
    name: "Ice",
    answer: "solid",
    hint: "Look for particles arranged in rows.",
  },
  {
    name: "Liquid water",
    answer: "liquid",
    hint: "Look for close particles that can slide.",
  },
  {
    name: "Water vapour",
    answer: "gas",
    hint: "Look for particles spread throughout the container.",
  },
] as const;
const layouts = [
  ["gas", "solid", "liquid"],
  ["liquid", "gas", "solid"],
  ["solid", "liquid", "gas"],
] as const;

function Chamber({ state }: { state: MatterState | "evaporating" }) {
  return (
    <svg aria-hidden="true" className={s.chamber} viewBox="0 0 304 182">
      <rect
        x="4"
        y="4"
        width="296"
        height="174"
        rx="21"
        fill="#e6f6f6"
        stroke="#497879"
        strokeWidth="2"
      />
      {(state === "liquid" ||
        state === "evaporating" ||
        state === "boiling") && (
        <path
          d="M5 101Q32 92 60 101T116 101T172 101T228 101T299 101V156Q299 177 279 177H25Q5 177 5 156Z"
          fill="#9ce0ec"
        />
      )}
      {state === "boiling" && (
        <g fill="none" stroke="#497879" strokeWidth="2">
          <circle cx="72" cy="130" r="13" />
          <circle cx="167" cy="109" r="16" />
          <circle cx="232" cy="138" r="10" />
        </g>
      )}
      {positions[state].map(([x, y], i) => (
        <circle
          key={i}
          className={s.particle}
          cx={x}
          cy={y}
          r="10"
          fill="#1b6777"
          stroke="#15364d"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}

export function StatesLab() {
  const { family, child, demo } = useChild();
  const [progress, setProgress] = useState<StatesProgress>();
  useEffect(
    () => watchStatesProgress(family.id, child.id, setProgress, demo),
    [family.id, child.id, demo],
  );
  const [pending, setPending] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  function save(step: "lab" | "challenge" | number) {
    setPending((count) => count + 1);
    void saveStatesProgress(family.id, child.id, step, demo)
      .catch((error) => {
        setSaveFailed(true);
        report(error);
      })
      .finally(() => setPending((count) => count - 1));
  }
  function startChallenge(index: number) {
    save("challenge");
    setQuestion(index);
    setMissed(false);
    setStage("test");
  }

  const [stage, setStage] = useState<"intro" | "lab" | "test">("intro");
  const [sample, setSample] = useState<Sample>(samples[0]);
  const [temperature, setTemperature] = useState<number>(samples[0].start);
  const [evaporation, setEvaporation] = useState(false);
  const [question, setQuestion] = useState(0);
  const [missed, setMissed] = useState(false);
  const state = evaporation ? "evaporating" : stateAt(temperature, sample);
  const task = challenge[question];

  return (
    <main className={s.page}>
      <nav>
        <Link to="/">← Back to Element Town</Link>
        <span>Phase 2</span>
      </nav>
      {progress?.started && (
        <p role="status">
          {saveFailed
            ? "Some progress could not be saved."
            : pending
              ? "Saving progress…"
              : "Progress saved"}
        </p>
      )}
      {stage === "intro" && (
        <section className={s.intro}>
          <div>
            <p className={s.kicker}>States of matter</p>
            <h1>Why does ice melt?</h1>
            <p>Remember atoms? They can join together to make molecules.</p>
            <p>Each dot will stand for one particle.</p>
            <div className={s.actions}>
              <button
                className={s.primary}
                disabled={!progress}
                onClick={() => {
                  save("lab");
                  setStage("lab");
                }}
              >
                {progress?.started ? "Return to the lab →" : "Enter the lab →"}
              </button>
              {progress?.challengeStarted && (
                <button onClick={() => startChallenge(progress.answered)}>
                  {progress.answered === questionCount
                    ? "See completed challenge"
                    : "Resume the particle challenge"}
                </button>
              )}
              <Speaker text="Remember atoms? They can join together to make molecules. Each dot will stand for one particle." />
            </div>
          </div>
          <Chamber state="solid" />
        </section>
      )}
      {stage === "lab" && (
        <>
          <header>
            <p className={s.kicker}>States of matter</p>
            <h1>Change the temperature</h1>
          </header>
          <div className={s.lab}>
            <section className={s.instrument} aria-label="Particle chamber">
              <div className={s.reading}>
                <div>
                  <span>
                    {sample.name} · {sample.symbol}
                  </span>
                  <strong>{temperature} °C</strong>
                </div>
                <span className={s.badge}>{state}</span>
              </div>
              <Chamber state={state} />
              <div className={s.observation}>
                <p aria-live="polite">{descriptions[state]}</p>
                <Speaker text={descriptions[state]} />
              </div>
            </section>
            <section className={s.controls} aria-label="Temperature controls">
              <fieldset>
                <legend>Choose a substance</legend>
                <div className={s.actions}>
                  {samples.map((item) => (
                    <button
                      aria-pressed={sample === item}
                      key={item.name}
                      onClick={() => {
                        setSample(item);
                        setTemperature(item.start);
                        setEvaporation(false);
                      }}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label htmlFor="temperature">Temperature</label>
              <input
                id="temperature"
                type="range"
                min={sample.min}
                max={sample.max}
                value={temperature}
                onChange={(e) => {
                  setTemperature(Number(e.target.value));
                  setEvaporation(false);
                }}
              />
              <div className={s.scale}>
                <span>{sample.min} °C</span>
                <span>{sample.max} °C</span>
              </div>
              <div className={s.actions}>
                <button
                  onClick={() => {
                    setTemperature(sample.melt);
                    setEvaporation(false);
                  }}
                >
                  Melting point
                </button>
                <button
                  onClick={() => {
                    setTemperature(sample.boil);
                    setEvaporation(false);
                  }}
                >
                  Boiling point
                </button>
                {sample.name === "Water" && (
                  <button
                    aria-pressed={evaporation}
                    onClick={() => {
                      setTemperature(20);
                      setEvaporation(!evaporation);
                    }}
                  >
                    See evaporation
                  </button>
                )}
              </div>
              <details>
                <summary>Tell me more</summary>
                <p>
                  Heating changes how particles move and are arranged. The
                  particles stay the same size. This model shows rounded
                  temperatures at normal air pressure and skips the time each
                  change takes.
                </p>
                <p>
                  Evaporation happens at the surface. Boiling forms bubbles
                  through the liquid.
                </p>
                <a href={sample.source} target="_blank" rel="noreferrer">
                  About {sample.name.toLowerCase()}
                </a>{" "}
                ·{" "}
                <a
                  href="https://www.acs.org/middleschoolchemistry/lessonplans/chapter2/lesson2.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  About evaporation
                </a>
              </details>
              <button
                className={s.primary}
                onClick={() =>
                  startChallenge(
                    progress?.answered === questionCount
                      ? 0
                      : (progress?.answered ?? 0),
                  )
                }
              >
                {progress?.answered === questionCount
                  ? "Replay"
                  : progress?.challengeStarted
                    ? "Resume"
                    : "Try"}{" "}
                the particle challenge →
              </button>
            </section>
          </div>
        </>
      )}
      {stage === "test" && (
        <section className={s.test}>
          <p className={s.kicker}>Particle challenge</p>
          {task ? (
            <>
              <h1>Which model shows {task.name.toLowerCase()}?</h1>
              <div className={s.actions}>
                <p aria-live="polite">
                  {missed ? task.hint : "Choose a particle picture."}
                </p>
                <Speaker
                  text={
                    missed
                      ? task.hint
                      : `Which model shows ${task.name.toLowerCase()}? Choose a particle picture.`
                  }
                />
              </div>
              <div className={s.choices}>
                {layouts[question].map((layout, index) => (
                  <button
                    key={layout}
                    aria-label={
                      [
                        "Particles spread apart",
                        "Particles in rows",
                        "Particles close together",
                      ][["gas", "solid", "liquid"].indexOf(layout)]
                    }
                    onClick={() => {
                      if (layout !== task.answer) {
                        play("not-yet");
                        setMissed(true);
                        return;
                      }
                      play("right");
                      setMissed(false);
                      save(question);
                      setQuestion(question + 1);
                    }}
                  >
                    <Chamber state={layout} />
                    <span>Picture {index + 1}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1>Draw what you noticed</h1>
              <p>
                Sketch particles in ice, liquid water and water vapour. Keep the
                dots the same size.
              </p>
              <Speaker text="Sketch particles in ice, liquid water and water vapour. Keep the dots the same size." />
              <details>
                <summary>Compare your drawings</summary>
                <div className={s.choices}>
                  {challenge.map((item) => (
                    <figure key={item.name}>
                      <Chamber state={item.answer} />
                      <figcaption>{item.name}</figcaption>
                    </figure>
                  ))}
                </div>
              </details>
            </>
          )}
          <button onClick={() => setStage("lab")}>← Back to the lab</button>
        </section>
      )}
    </main>
  );
}
