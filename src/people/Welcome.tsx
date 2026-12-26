import { Parents } from "../parents/Parents";
import { readDemo, watchDemo } from "./demo";
import { silence } from "../audio/speech";
import { unlock, play } from "../audio/sounds";
import { useState, useEffect, type ReactNode } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { watchUser, login, logout, report } from "../firebase/app";
import {
  updateChild,
  watchMyFamily,
  canSetup,
  type Family,
  type Child,
} from "../firebase/family";
import { watchProgress, type Progress } from "../firebase/progress";
import { ChildContext } from "./ChildContext";
import { Avatar } from "./Avatar";
import { WhoIsPlaying } from "./WhoIsPlaying";
import { Setup } from "./Setup";
import { people as t } from "../strings/en";
import s from "./people.module.css";
function Bar({ child, back }: { child?: Child; back?: () => void }) {
  const [muted, set] = useState(() => localStorage.muted === "true");
  return (
    <header className={s.bar}>
      <div>
        <strong>
          {child ? (
            <Link to="/">
              <img src="/mark.svg" alt="" />
              {t.brand}
            </Link>
          ) : (
            <>
              <img src="/mark.svg" alt="" />
              {t.brand}
            </>
          )}
        </strong>
        <button
          className={s.sound}
          aria-label={muted ? t.unmute : t.mute}
          onClick={() => {
            localStorage.muted = String(!muted);
            set(!muted);
            if (muted) {
              unlock();
              play("right");
            }
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 9H6L12 4V20L6 15H2Z" />
            <path
              d={muted ? "M16 9l6 6m-6 0l6-6" : "M16 8q4 4 0 8m3-11q7 7 0 14"}
            />
          </svg>
        </button>
        {child && (
          <button className={s.profile} onClick={back}>
            <Avatar icon={child.icon} />
            <span>{child.name}</span>
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path
                d="M4 7L9 12L14 7"
                stroke="currentColor"
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}
type Props = { children: ReactNode; family: Family; demo?: boolean };
function Active({
  family,
  child,
  back,
  children,
  demo,
}: Props & { child: Child; back: () => void }) {
  const key = "town.speech." + child.id;
  const [auto, toggle] = useState(() => localStorage.getItem(key) === "true");
  function setRead(readAloud: boolean) {
    if (demo) {
      localStorage.setItem(key, String(readAloud));
      toggle(readAloud);
    } else void updateChild(family.id, child.id, { readAloud }).catch(report);
  }
  const [progress, set] = useState<Progress | undefined>(() =>
    demo ? readDemo(child.id) : undefined,
  );
  useEffect(() => {
    if (demo) return watchDemo(child.id, set);
    return watchProgress(family.id, child.id, "periodic-table", set);
  }, [family.id, child.id, demo]);
  return (
    <>
      <Bar child={child} back={back} />
      {progress ? (
        <ChildContext.Provider
          value={{
            child: demo ? { ...child, readAloud: auto } : child,
            family,
            progress,
            switchChild: back,
            demo,
            setRead,
          }}
        >
          {children}
        </ChildContext.Provider>
      ) : (
        t.loading
      )}
    </>
  );
}
export function Players(props: Props) {
  const nav = useNavigate(),
    loc = useLocation();
  const [id, set] = useState("");
  const players = props.family.children.filter((child) => !child.deleting);
  const child = players.find((c) => c.id === id);
  const parents = !props.demo && loc.pathname === "/parents";
  useEffect(() => {
    if (loc.pathname === "/who") set("");
  }, [loc.pathname]);
  useEffect(() => {
    if (!child && loc.pathname !== "/who" && !parents)
      nav("/who", { replace: true });
  }, [child, loc.pathname, nav, parents]);
  if (parents)
    return (
      <>
        <Bar />
        <Parents key={props.family.id} family={props.family} />
      </>
    );
  if (!child || loc.pathname === "/who")
    return (
      <div className={s.scene}>
        <Bar />
        {!props.demo && (
          <Link className={s.parentsLink} to="/parents">
            Parents
          </Link>
        )}
        <WhoIsPlaying
          players={players}
          pick={(id) => {
            set(id);
            nav("/");
          }}
        />
      </div>
    );
  return (
    <Active
      {...props}
      key={child.id}
      child={child}
      back={() => {
        silence();
        set("");
        nav("/who", { replace: true });
      }}
    />
  );
}
export function Welcome({ children }: { children: ReactNode }) {
  const [state, set] = useState<
    Family | "loading" | "setup" | "invite" | "login"
  >("loading");
  const nav = useNavigate();
  useEffect(() => {
    let stop: () => void = () => {},
      generation = 0;
    const unsubscribe = watchUser((id) => {
      stop();
      const version = ++generation;
      set(id ? "loading" : "login");
      if (!id) {
        nav("/welcome", { replace: true });
        return;
      }
      let seq = 0;
      stop = watchMyFamily(async (f) => {
        const current = ++seq;
        if (f) return set(f);
        const allowed = await canSetup();
        if (version === generation && seq === current) {
          set(allowed ? "setup" : "invite");
          nav("/welcome", { replace: true });
        }
      });
    });
    return () => {
      generation++;
      unsubscribe?.();
      stop?.();
    };
  }, []);
  if (typeof state !== "string")
    return <Players family={state}>{children}</Players>;
  return (
    <div className={s.scene}>
      <Bar />
      <main className={s.login}>
        {state === "loading" ? (
          t.loading
        ) : state === "setup" ? (
          <Setup />
        ) : state === "login" ? (
          <>
            <h1>{t.brand}</h1>
            <p>{t.adult}</p>
            <button className={s.primary} onClick={() => login().catch(report)}>
              {t.login}
            </button>
          </>
        ) : (
          <>
            <p>{t.invite}</p>
            <button onClick={logout}>{t.out}</button>
          </>
        )}
      </main>
    </div>
  );
}
