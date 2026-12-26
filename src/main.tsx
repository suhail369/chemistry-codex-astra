import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import "./styles/tokens.css";
import { Welcome, Players } from "./people/Welcome";
import { TableScreen } from "./table/PeriodicTable";
import { refresh } from "./strings/en";
function App() {
  const [error, set] = useState("");
  useEffect(() => {
    const receive = (e: Event) => set((e as CustomEvent).detail);
    window.addEventListener("town-error", receive);
    return () => window.removeEventListener("town-error", receive);
  }, []);
  const table = (
    <Routes>
      <Route path="/table/:symbol?" element={<TableScreen />} />
      <Route path="*" element={<TableScreen />} />
    </Routes>
  );
  if (error === refresh) return <p role="alert">{error}</p>;
  if (
    import.meta.env.DEV &&
    new URLSearchParams(location.search).has("preview")
  ) {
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
