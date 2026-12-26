import { useEffect, useState, type ReactNode } from "react";
import { checkPin } from "../firebase/family";
import s from "./parents.module.css";
const idleTime = 300_000;
const cooldown = 60_000;
export function PinGate({
  familyId,
  children,
  recovery,
  verify = (pin) => checkPin(familyId, pin),
}: {
  familyId: string;
  children: ReactNode;
  recovery?: ReactNode;
  verify?: (pin: string) => Promise<boolean>;
}) {
  const key = "town.pin." + familyId;
  const [attempts, setAttempts] = useState(
    () =>
      JSON.parse(sessionStorage.getItem(key) ?? '{"count":0,"until":0}') as {
        count: number;
        until: number;
      },
  );
  const [now, setNow] = useState(Date.now);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const blocked = attempts.until > now;
  useEffect(() => {
    if (!blocked) return;
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.max(0, attempts.until - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [attempts.until, blocked]);
  useEffect(() => {
    if (!open) return;
    let timer: ReturnType<typeof setTimeout>;
    let deadline = 0;
    function touch() {
      if (deadline && Date.now() >= deadline) {
        setOpen(false);
        return;
      }
      clearTimeout(timer);
      deadline = Date.now() + idleTime;
      timer = setTimeout(() => setOpen(false), idleTime);
    }
    function visible() {
      if (document.visibilityState === "visible" && Date.now() >= deadline)
        setOpen(false);
    }
    touch();
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [open]);
  function save(count: number, until = 0) {
    const next = { count, until };
    sessionStorage.setItem(key, JSON.stringify(next));
    setAttempts(next);
    setNow(Date.now());
  }
  if (open)
    return (
      <>
        <button className={s.secondary} onClick={() => setOpen(false)}>
          Lock parent section
        </button>
        {children}
      </>
    );
  return (
    <section className={s.card}>
      <h1>Parents</h1>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy || Date.now() < attempts.until || !/^\d{4}$/.test(pin))
            return;
          setBusy(true);
          setMessage("");
          try {
            if (await verify(pin)) {
              save(0);
              setOpen(true);
            } else {
              const count = (attempts.until ? 0 : attempts.count) + 1;
              save(count, count >= 5 ? Date.now() + cooldown : 0);
              setMessage("That PIN did not match.");
            }
          } catch {
            setMessage("Could not check the PIN. Try again.");
          } finally {
            setPin("");
            setBusy(false);
          }
        }}
      >
        <label>
          Family PIN
          <input
            type="password"
            required
            pattern="[0-9]{4}"
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
        </label>
        <button disabled={busy || blocked} className={s.primary}>
          Unlock
        </button>
      </form>
      <p role="status">
        {blocked ? "Too many attempts. Try again in one minute." : message}
      </p>
      {recovery}
    </section>
  );
}
