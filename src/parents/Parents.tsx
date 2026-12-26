import { Link } from "react-router-dom";
import type { Family } from "../firebase/family";
import { currentAdult, logout, report } from "../firebase/app";
import { ChildPanel } from "./ChildPanel";
import { PinGate } from "./PinGate";
import { Manage, PinReset } from "./Manage";
import s from "./parents.module.css";
export function Parents({ family }: { family: Family }) {
  const owner = currentAdult().uid === family.ownerUid;
  return (
    <main className={s.page}>
      <Link to="/who" className={s.back}>
        ← Who is playing?
      </Link>
      <PinGate
        familyId={family.id}
        recovery={owner ? <PinReset familyId={family.id} /> : undefined}
      >
        <h1>Family progress</h1>
        {family.children.map((child) => (
          <ChildPanel key={child.id} familyId={family.id} child={child} />
        ))}
        <Manage family={family} owner={owner} />
        <p>
          Periodic table data from{" "}
          <a href="https://pubchem.ncbi.nlm.nih.gov/periodic-table/">PubChem</a>
          .
        </p>
        <button
          className={s.secondary}
          onClick={() => void logout().catch(report)}
        >
          Sign out
        </button>
      </PinGate>
    </main>
  );
}
