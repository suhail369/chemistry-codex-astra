import type { Progress, ActivityRecorder } from "../firebase/progress";
const key = (id: string) => "town.preview.v1." + id;
export function readDemo(id: string): Progress {
  return JSON.parse(localStorage.getItem(key(id)) ?? '{"cards":[],"packs":{}}');
}
export function demoRecorder(id: string): ActivityRecorder {
  return {
    save({ cards, pack }) {
      const p = readDemo(id);
      if (cards)
        p.cards = [
          ...p.cards.filter((c) => !cards.some((v) => v.id === c.id)),
          ...cards,
        ];
      if (pack) p.packs[pack.key] = { ...p.packs[pack.key], ...pack.state };
      localStorage.setItem(key(id), JSON.stringify(p));
      window.dispatchEvent(new Event("preview-save"));
    },
    finish() {},
  };
}
export function watchDemo(id: string, set: (p: Progress) => void) {
  const read = () => set(readDemo(id));
  window.addEventListener("preview-save", read);
  window.addEventListener("storage", read);
  return () => {
    window.removeEventListener("preview-save", read);
    window.removeEventListener("storage", read);
  };
}
