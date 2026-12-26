import { useSyncExternalStore } from "react";
function voicesChanged(update: () => void) {
  const engine = window.speechSynthesis;
  engine?.addEventListener?.("voiceschanged", update);
  return () => engine?.removeEventListener?.("voiceschanged", update);
}
export function useSpeechAvailable() {
  return useSyncExternalStore(voicesChanged, canSpeak);
}
export function canSpeak() {
  return (
    typeof window !== "undefined" &&
    !!window.speechSynthesis &&
    typeof SpeechSynthesisUtterance !== "undefined" &&
    window.speechSynthesis.getVoices().some((v) => /^en(-|_|$)/i.test(v.lang))
  );
}
export function silence() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
export function speak(text: string) {
  if (!canSpeak()) return;
  silence();
  const synth = window.speechSynthesis;
  const voices = synth.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
  const voice = voices.find((v) => /^en[-_]IN$/i.test(v.lang)) ?? voices[0];
  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? "en-IN";
  utterance.rate = 0.88;
  synth.speak(utterance);
}
