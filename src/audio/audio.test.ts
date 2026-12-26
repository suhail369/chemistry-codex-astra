// @vitest-environment jsdom
import { test, expect, vi, afterEach } from "vitest";
import { play, unlock } from "./sounds";
import { speak, canSpeak } from "./speech";
afterEach(() => vi.unstubAllGlobals());
test("no unavailable speaker or autoplay", () => {
  expect(canSpeak()).toBe(false);
  const ctx = vi.fn();
  vi.stubGlobal("AudioContext", ctx);
  play("passed");
  expect(ctx).not.toHaveBeenCalled();
});
test("muting does not prevent manual speech, Indian English preferred", () => {
  localStorage.muted = "true";
  const say = vi.fn();
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(public text: string) {}
    },
  );
  vi.stubGlobal("speechSynthesis", {
    getVoices: () => [{ lang: "en-US" }, { lang: "en-IN" }],
    speak: say,
    cancel: vi.fn(),
  });
  unlock();
  play("right");
  speak("Calcium");
  expect(say.mock.calls[0][0].voice.lang).toBe("en-IN");
});
test("a browser without voices does not offer a silent button", () => {
  vi.stubGlobal("SpeechSynthesisUtterance", class {});
  vi.stubGlobal("speechSynthesis", { getVoices: () => [] });
  expect(canSpeak()).toBe(false);
});
