import { AcidsLab, DetectiveLab } from "./investigations/Investigations";
import { ReactionsLab } from "./reactions/ReactionsLab";
import { BondsLab } from "./bonds/BondsLab";
import { MixturesLab } from "./mixtures/MixturesLab";
import { AtomsLab } from "./atoms/AtomsLab";
import { StatesLab } from "./states/StatesLab";
import { Home, packAvailable } from "./home/Home";
import { Lab } from "./lab/Lab";
import { Mission } from "./mission/Mission";
import { TestScreen } from "./test/TestScreen";
import { townTestOpen } from "./test/buildTest";
import { today } from "./mission/session";
import { useChild } from "./people/ChildContext";
import { silence } from "./audio/speech";
import styles from "./home/home.module.css";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import "./styles/tokens.css";
import { Welcome, Players } from "./people/Welcome";
import { TableScreen } from "./table/PeriodicTable";
import { refresh } from "./strings/en";
function Challenge() {
  const { pack } = useParams();
  const { progress } = useChild();
  if (
    pack === "town" &&
    townTestOpen(progress.packs[6]?.testPassedOn ?? null, today())
  )
    return <TestScreen pack={null} />;
  if (pack && /^[1-6]$/.test(pack) && progress.packs[pack]?.learned)
    return <TestScreen key={pack} pack={Number(pack)} />;
  return <Navigate to="/" replace />;
}
function Learn() {
  const pack = Number(useParams().pack);
  const { progress } = useChild();
  return packAvailable(progress, pack, today()) ? (
    <Mission key={pack} pack={pack} />
  ) : (
    <Navigate to="/" replace />
  );
}
function App() {
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    return silence;
  }, [loc.pathname.split("/")[1]]);

  const [error, set] = useState("");
  useEffect(() => {
    const receive = (e: Event) => set((e as CustomEvent).detail);
    window.addEventListener("town-error", receive);
    return () => window.removeEventListener("town-error", receive);
  }, []);
  const preview =
    import.meta.env.DEV && new URLSearchParams(location.search).has("preview");
  const table = (
    <Routes>
      <Route path="/atoms" element={<AtomsLab />} />
      <Route path="/mixtures" element={<MixturesLab />} />
      <Route path="/bonds" element={<BondsLab />} />
      <Route path="/reactions" element={<ReactionsLab />} />
      <Route path="/acids" element={<AcidsLab />} />
      <Route path="/detective" element={<DetectiveLab />} />
      <Route path="/states" element={<StatesLab />} />
      <Route path="/table/:symbol?" element={<TableScreen />} />
      <Route
        path="/mission/:pack"
        element={
          <main className={styles.stage}>
            <Learn />
          </main>
        }
      />
      <Route
        path="/test/:pack"
        element={
          <main className={styles.stage}>
            <Challenge />
          </main>
        }
      />
      <Route
        path="/lab"
        element={
          <main className={styles.stage}>
            <Lab />
          </main>
        }
      />
      <Route path="*" element={<Home />} />
    </Routes>
  );
  if (error === refresh) return <p role="alert">{error}</p>;
  if (preview) {
    const children = ["Asha", "Ravi"].map((name, i) => ({
      id: String(i + 1),
      name,
      icon: i ? "Rocket" : "Fox",
      introSeen: false,
      readAloud: false,
    }));
    return (
      <Players
        demo
        family={{
          id: "preview",
          ownerUid: "preview",
          memberEmails: [],
          children,
        }}
      >
        {table}
      </Players>
    );
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <Welcome>{table}</Welcome>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
