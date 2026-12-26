import { useState, type FormEvent } from "react";
import {
  addChild,
  updateChild,
  removeChild,
  setMemberEmails,
  setPin,
  type Family,
  type Child,
} from "../firebase/family";
import { confirmAdult, currentAdult } from "../firebase/app";
import { people, failed } from "../strings/en";
import { Avatar } from "../people/Avatar";
import s from "./parents.module.css";

export function PinReset({ familyId }: { familyId: string }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <details>
      <summary>Change or reset PIN</summary>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const pin = String(new FormData(form).get("pin"));
          setBusy(true);
          setStatus("");
          try {
            await confirmAdult();
            await setPin(familyId, pin);
            form.reset();
            setStatus("PIN saved.");
          } catch {
            setStatus(
              "Could not change the PIN. Sign in with the owner’s Google account and try again.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          New PIN
          <input
            name="pin"
            type="password"
            autoComplete="new-password"
            inputMode="numeric"
            required
            pattern="[0-9]{4}"
            maxLength={4}
          />
        </label>
        <button disabled={busy} className={s.secondary}>
          Confirm with Google
        </button>
      </form>
      <p role="status">{status}</p>
    </details>
  );
}

function ChildForm({
  family,
  child,
  owner,
}: {
  family: Family;
  child?: Child;
  owner: boolean;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(child?.name ?? "");
  const [icon, setIcon] = useState(child?.icon ?? people.icons[0]);
  const [read, setRead] = useState(child?.readAloud ?? false);
  const [confirmation, confirm] = useState("");
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setMessage(people.empty);
      return;
    }
    if (
      family.children.some(
        (other) =>
          other.id !== child?.id &&
          other.name.toLowerCase() === name.trim().toLowerCase(),
      )
    ) {
      setMessage(people.duplicate);
      return;
    }
    if (!child && family.children.length >= 10) {
      setMessage("A family can have up to 10 children.");
      return;
    }
    setBusy(true);
    try {
      const data = { name: name.trim(), icon, readAloud: read };
      if (child) await updateChild(family.id, child.id, data);
      else {
        await addChild(family.id, data);
        setName("");
        setRead(false);
      }
      setMessage("Saved.");
    } catch (error) {
      setMessage(
        error instanceof Error && error.message === "Family full"
          ? "A family can have up to 10 children."
          : failed,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>{child ? `Edit ${child.name}` : "Add a child"}</summary>
      <form onSubmit={save}>
        <label>
          Child’s name
          <input
            value={name}
            required
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <fieldset>
          <legend>Player picture</legend>
          <div className={s.icons}>
            {people.icons.map((value) => (
              <button
                type="button"
                key={value}
                aria-label={value}
                aria-pressed={icon === value}
                onClick={() => setIcon(value)}
              >
                <Avatar icon={value} />
              </button>
            ))}
          </div>
        </fieldset>
        <label className={s.inline}>
          <input
            type="checkbox"
            checked={read}
            onChange={(e) => setRead(e.target.checked)}
          />{" "}
          Read everything aloud
        </label>
        <button disabled={busy} className={s.primary}>
          Save child
        </button>
      </form>
      {owner && child && (
        <details>
          <summary>Remove {child.name}</summary>
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              if (confirmation !== child.name) return;
              setBusy(true);
              try {
                await removeChild(family.id, child.id);
              } catch {
                setMessage(failed);
                setBusy(false);
              }
            }}
          >
            <label>
              Type the child’s name to confirm
              <input
                value={confirmation}
                onChange={(e) => confirm(e.target.value)}
              />
            </label>
            <button
              disabled={busy || confirmation !== child.name}
              className={s.secondary}
            >
              Remove child and progress
            </button>
          </form>
        </details>
      )}
      <p role="status">{message}</p>
    </details>
  );
}
export function Manage({ family, owner }: { family: Family; owner: boolean }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const adult = currentAdult();
  async function update(emails: string[], success: string) {
    setBusy(true);
    try {
      await setMemberEmails(family.id, emails);
      setMessage(success);
    } catch {
      setMessage(failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={s.card}>
      <h2>Manage family</h2>
      {family.children.map((child) => (
        <ChildForm key={child.id} family={family} child={child} owner={owner} />
      ))}
      <ChildForm family={family} owner={owner} />
      {owner && (
        <>
          <details>
            <summary>Invite an adult</summary>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const email = String(new FormData(form).get("email"))
                  .trim()
                  .toLowerCase();
                void update(
                  [...family.memberEmails, email],
                  "Access added. Ask them to sign in with that Google account.",
                );
                form.reset();
              }}
            >
              <label>
                Google email
                <input type="email" name="email" required />
              </label>
              <button className={s.secondary} disabled={busy}>
                Add access
              </button>
            </form>
            <ul className={s.activity}>
              {family.memberEmails
                .filter((email) => email !== adult.email)
                .map((email) => (
                  <li key={email}>
                    <span>{email}</span>
                    <button
                      aria-label={`Remove access for ${email}`}
                      disabled={busy}
                      className={s.secondary}
                      onClick={() =>
                        void update(
                          family.memberEmails.filter(
                            (value) => value !== email,
                          ),
                          "Access removed.",
                        )
                      }
                    >
                      Remove access
                    </button>
                  </li>
                ))}
            </ul>
            <p role="status">{message}</p>
          </details>
          <PinReset familyId={family.id} />
        </>
      )}
    </section>
  );
}
