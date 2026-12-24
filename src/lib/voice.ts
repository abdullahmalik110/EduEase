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

/** Reads text aloud. Urdu text is read only by an Urdu voice; without one this returns false and reads nothing. */
export function speak(text: string, lang: "ur" | "en"): boolean {
  if (!canSpeak() || !text.trim()) return false;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const voice = voices.find((v) => v.lang.toLowerCase().startsWith(lang === "ur" ? "ur" : "en"));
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
