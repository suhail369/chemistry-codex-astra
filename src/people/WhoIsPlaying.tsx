import { people as t } from "../strings/en";
import type { Child } from "../firebase/family";
import { Avatar } from "./Avatar";
import s from "./people.module.css";
export function WhoIsPlaying({
  players,
  pick,
}: {
  players: Child[];
  pick: (id: string) => void;
}) {
  return (
    <main className={s.who}>
      <h1>{t.who}</h1>
      <p>{t.choose}</p>
      <section>
        {players.map((c) => (
          <button key={c.id} onClick={() => pick(c.id)}>
            <Avatar icon={c.icon} />
            <span>{c.name}</span>
          </button>
        ))}
      </section>
    </main>
  );
}
