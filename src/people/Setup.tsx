import { useState } from "react";
import { createFamily } from "../firebase/family";
import { people as t, failed } from "../strings/en";
import { Avatar } from "./Avatar";
import s from "./people.module.css";
export function Setup() {
  const [icons, set] = useState(t.icons.slice(0, 2)),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  return (
    <form
      className={s.setup}
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const list = icons
          .map((icon, i) => ({
            icon,
            name: String(data.get("name" + i)).trim(),
            readAloud: false,
          }))
          .filter((c) => c.name);
        if (!list.length) return warn(t.empty);
        if (new Set(list.map((c) => c.name.toLowerCase())).size !== list.length)
          return warn(t.duplicate);
        const pin = String(data.get("pin"));
        if (pin !== data.get("repeat") || !/^\d{4}$/.test(pin))
          return warn(t.invalid);
        wait(true);
        try {
          await createFamily(list, pin);
        } catch {
          warn(failed);
          wait(false);
        }
      }}
    >
      <h1>{t.setup}</h1>
      {(/iPad/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" &&
          navigator.maxTouchPoints > 1)) && <p>{t.ipad}</p>}
      {icons.map((icon, i) => (
        <fieldset key={i}>
          <label>
            {t.name} {i + 1}
            <input name={"name" + i} maxLength={32} />
          </label>
          <div>
            {t.icons.map((v) => (
              <button
                type="button"
                key={v}
                aria-label={v}
                aria-pressed={icon === v}
                onClick={() => set(icons.map((old, j) => (i === j ? v : old)))}
              >
                <Avatar icon={v} />
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {icons.length < 10 && (
        <button
          type="button"
          onClick={() => set([...icons, t.icons[icons.length % 4]])}
        >
          {t.add}
        </button>
      )}
      {(["pin", "repeat"] as const).map((k) => (
        <label key={k}>
          {t[k]}
          <input
            type="password"
            inputMode="numeric"
            name={k}
            maxLength={4}
            autoComplete="new-password"
          />
        </label>
      ))}
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className={s.primary}>
        {t.create}
      </button>
    </form>
  );
}
