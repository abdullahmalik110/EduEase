/**
 * Speaking and listening with the browser's own speech features. Nothing here calls our server.
 * Some browsers turn speech into text with their maker's online service, so the app says so next to the microphone.
 */

interface Recognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecognitionClass = new () => Recognition;

function recognitionClass(): RecognitionClass | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const canListen = () => !!recognitionClass();
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Listens once and hands back what was said. Returns a function that stops listening. */
export function listen(lang: "ur" | "en", onText: (text: string) => void, onEnd: () => void): () => void {
  const Class = recognitionClass();
  if (!Class) { onEnd(); return () => undefined; }
  const r = new Class();
  r.lang = lang === "ur" ? "ur-PK" : "en-PK";
  r.interimResults = false;
  r.maxAlternatives = 1;
  r.onresult = (e) => { const text = e.results[0]?.[0]?.transcript?.trim(); if (text) onText(text); };
  r.onend = onEnd;
  r.onerror = onEnd;
  try { r.start(); } catch { onEnd(); }
  return () => { try { r.stop(); } catch { /* already stopped */ } };
}

/**
 * Waits for the browser's voices. Chrome loads them a moment after the page, so asking straight away can find none,
 * and an Urdu voice that is there would be missed.
 */
export function voicesReady(): Promise<number> {
  if (!canSpeak()) return Promise.resolve(0);
  const synth = window.speechSynthesis;
  if (synth.getVoices().length) return Promise.resolve(synth.getVoices().length);
  return new Promise((resolve) => {
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      synth.removeEventListener?.("voiceschanged", done);
      resolve(synth.getVoices().length);
    };
    synth.addEventListener?.("voiceschanged", done);
    setTimeout(done, 2000);
  });
}

const isVoiceFor = (v: SpeechSynthesisVoice, lang: "ur" | "en") =>
  lang === "ur" ? v.lang.toLowerCase().replace("_", "-").startsWith("ur") || /urdu/i.test(v.name) : v.lang.toLowerCase().startsWith("en");

/** True when this browser has an Urdu voice. Microsoft Edge and most Android phones do; Chrome on a computer often doesn't. */
export const hasUrduVoice = () => canSpeak() && window.speechSynthesis.getVoices().some((v) => isVoiceFor(v, "ur"));

/** Reads text aloud. Urdu text is read only by an Urdu voice; without one this returns false and reads nothing. */
export function speak(text: string, lang: "ur" | "en"): boolean {
  if (!canSpeak() || !text.trim()) return false;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const voice = voices.find((v) => isVoiceFor(v, lang));
  if (lang === "ur" && !voice) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "ur" ? "ur-PK" : "en-GB";
  if (voice) u.voice = voice;
  u.rate = 0.95;
  synth.speak(u);
  return true;
}

export const stopSpeaking = () => { if (canSpeak()) window.speechSynthesis.cancel(); };
