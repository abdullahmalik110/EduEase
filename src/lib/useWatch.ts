"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createEar, hasSecondScreen, isAway, loadDetectors, openMedia, readPose, type Detectors, type MediaFault, type Pose,
} from "./camera";
import type { WatchEvent, WatchKind } from "./types";
import { createJudge, WEIGHT } from "./watch";

export interface LiveSigns { faces: number; phone: boolean; level: number; calm: boolean; second: boolean; away: boolean }
export type WatchPhase = "idle" | "opening" | "ready" | "watching" | "failed";

const FACE_EVERY = 220;
const PHONE_EVERY = 900;
/** One slip should not count twice, such as a tab change that also closes full screen. */
const QUIET = 4000;
/** Speech-band loudness that counts as someone talking near the device. */
const SPEECH = 0.018;
/** The loudest background the talking check allows for, such as a fan. */
const NOISY = 0.02;

export function useWatch(onEvent: (event: WatchEvent) => void) {
  const [phase, setPhase] = useState<WatchPhase>("idle");
  const [fault, setFault] = useState<MediaFault | "engine">();
  const [stream, setStream] = useState<MediaStream>();
  const [signs, setSigns] = useState<LiveSigns>({ faces: 0, phone: false, level: 0, calm: true, second: false, away: false });
  const engine = useRef<Detectors>(undefined);
  const base = useRef<Pose>(undefined);
  const floor = useRef(0.01);
  const startedAt = useRef(0);
  const session = useRef(0);
  const notify = useRef(onEvent);
  useEffect(() => { notify.current = onEvent; }, [onEvent]);

  const open = useCallback(async () => {
    const mine = ++session.current;
    setFault(undefined);
    setPhase("opening");
    const media = await openMedia();
    const stale = () => session.current !== mine;
    if ("fault" in media) { if (!stale()) { setFault(media.fault); setPhase("failed"); } return; }
    if (stale()) { media.stream.getTracks().forEach((t) => t.stop()); return; }
    setStream(media.stream);
    try {
      const loaded = await loadDetectors();
      if (stale()) return;
      engine.current = loaded;
      setPhase("ready");
    } catch {
      media.stream.getTracks().forEach((t) => t.stop());
      if (!stale()) { setStream(undefined); setFault("engine"); setPhase("failed"); }
    }
  }, []);

  const close = useCallback(() => { session.current++; setStream(undefined); setPhase("idle"); }, []);
  const begin = useCallback(() => { startedAt.current = performance.now(); setPhase("watching"); }, []);
  useEffect(() => () => { session.current++; }, []);
  // The camera light goes off as soon as the stream is let go, however the quiz ends.
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);

  const looking = phase === "ready" || phase === "watching";
  const watching = phase === "watching";

  useEffect(() => {
    const detect = engine.current;
    if (!stream || !looking || !detect) return;
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    void video.play().catch(() => undefined);
    const ear = createEar(stream);
    const judge = createJudge();
    let stopped = false;
    let phoneAt = 0;
    let phone = false;
    let loud = 0;
    let quiet: number[] = [];
    let calm = true;
    let timer: ReturnType<typeof setTimeout>;

    const look = () => {
      if (stopped) return;
      const t = performance.now();
      const level = ear.level();
      if (!watching) {
        // The quietest moments of the last few seconds. Talking during setup must not pass as background noise.
        quiet = [...quiet.slice(-19), level];
        floor.current = Math.min(NOISY, [...quiet].sort((a, b) => a - b)[Math.floor(quiet.length / 4)]!);
        calm = quiet.filter((v) => v > SPEECH).length < quiet.length / 3;
      }
      // Speech has gaps between words, so loudness fades out instead of dropping at once.
      loud = level > Math.max(SPEECH, floor.current * 2.6) ? 1 : loud * 0.72;
      if (video.readyState >= 2) {
        const seen = detect.face.detectForVideo(video, t);
        const pose = readPose(seen);
        let faces = seen.faceLandmarks.length;
        if (t - phoneAt > PHONE_EVERY) {
          phoneAt = t;
          const found = detect.objects.detectForVideo(video, t).detections.map((d) => d.categories[0]);
          phone = found.some((c) => c?.categoryName === "cell phone");
          // Someone turned away has no visible face, but still counts as a second person.
          if (faces === 1 && found.filter((c) => c?.categoryName === "person" && c.score > 0.6).length > 1) faces = 2;
        }
        if (!watching && faces === 1 && pose) base.current = pose;
        const away = !!pose && !!base.current && isAway(pose, base.current);
        setSigns({ faces, phone, level, calm, second: hasSecondScreen(), away });
        if (watching) {
          const second = Math.round((t - startedAt.current) / 1000);
          for (const kind of judge({ at: t, faces, away, phone, voice: loud > 0.5 })) notify.current({ kind, second, weight: WEIGHT[kind] });
        }
      }
      timer = setTimeout(look, FACE_EVERY);
    };
    look();
    return () => { stopped = true; clearTimeout(timer); ear.close(); video.srcObject = null; };
  }, [stream, looking, watching]);

  useEffect(() => {
    if (!watching || !stream) return;
    const last = new Map<string, number>();
    const report = (kind: WatchKind) => {
      const t = performance.now();
      const group = kind === "fullscreen" ? "left" : kind;
      if (t - (last.get(group) ?? -Infinity) < QUIET) return;
      last.set(group, t);
      notify.current({ kind, second: Math.round((t - startedAt.current) / 1000), weight: WEIGHT[kind] });
    };
    const block = (e: Event) => { e.preventDefault(); report("copy"); };
    const quietBlock = (e: Event) => e.preventDefault();
    const hidden = () => document.hidden && report("left");
    const blur = () => report("left");
    const full = () => !document.fullscreenElement && report("fullscreen");
    const key = (e: KeyboardEvent) => {
      const combo = e.ctrlKey || e.metaKey;
      if (e.key === "F12" || e.key === "PrintScreen" || (combo && /^[cpsuxva]$/i.test(e.key)) || (combo && e.shiftKey && /^[ijcs345]$/i.test(e.key))) block(e);
    };
    const print = (e: KeyboardEvent) => e.key === "PrintScreen" && report("copy");
    const camera = stream.getVideoTracks()[0];
    const mic = stream.getAudioTracks()[0];
    const cameraOff = () => report("camera");
    const micOff = () => report("microphone");
    const screens = setInterval(() => hasSecondScreen() && report("screen"), 3000);
    const on: [EventTarget | undefined, string, EventListener][] = [
      [document, "visibilitychange", hidden], [window, "blur", blur], [document, "fullscreenchange", full],
      [document, "copy", block], [document, "cut", block], [document, "paste", block], [window, "beforeprint", block],
      [document, "contextmenu", quietBlock], [document, "dragstart", quietBlock],
      [document, "keydown", key as EventListener], [document, "keyup", print as EventListener],
      [camera, "ended", cameraOff], [camera, "mute", cameraOff], [mic, "ended", micOff], [mic, "mute", micOff],
    ];
    on.forEach(([target, name, fn]) => target?.addEventListener(name, fn));
    return () => { clearInterval(screens); on.forEach(([target, name, fn]) => target?.removeEventListener(name, fn)); };
  }, [watching, stream]);

  return { phase, fault, stream, signs, open, close, begin };
}
