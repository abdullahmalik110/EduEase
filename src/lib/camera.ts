import type { FaceLandmarker, FaceLandmarkerResult, ObjectDetector } from "@mediapipe/tasks-vision";

/**
 * Camera and microphone checks. Everything runs on the student's own device:
 * frames are looked at and dropped, and nothing is recorded or sent.
 */
interface VisionFiles { loader: string; binary: string; face: string; objects: string }
declare global {
  interface Window { eduEaseVision?: () => Promise<VisionFiles> }
}
const LOCAL: VisionFiles = {
  loader: "/vision/wasm/vision_wasm_internal.js", binary: "/vision/wasm/vision_wasm_internal.wasm",
  face: "/vision/face_landmarker.task", objects: "/vision/efficientdet_lite0.tflite",
};

export interface Detectors { face: FaceLandmarker; objects: ObjectDetector }
let detectors: Promise<Detectors> | undefined;

export function loadDetectors() {
  detectors ??= (async () => {
    const files = window.eduEaseVision ? await window.eduEaseVision() : LOCAL;
    const { FaceLandmarker, ObjectDetector } = await import("@mediapipe/tasks-vision");
    const wasm = { wasmLoaderPath: files.loader, wasmBinaryPath: files.binary };
    const face = await FaceLandmarker.createFromOptions(wasm, {
      baseOptions: { modelAssetPath: files.face, delegate: "CPU" }, runningMode: "VIDEO", numFaces: 3,
      outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true,
    });
    const objects = await ObjectDetector.createFromOptions(wasm, {
      baseOptions: { modelAssetPath: files.objects, delegate: "CPU" }, runningMode: "VIDEO", scoreThreshold: 0.35, maxResults: 6,
      categoryAllowlist: ["cell phone", "person"],
    });
    return { face, objects };
  })().catch((error: unknown) => { detectors = undefined; throw error; });
  return detectors;
}

let photoFaces: Promise<FaceLandmarker> | undefined;

/**
 * The same face model, set up for still photos and for a crowded classroom, so complaint photos can have faces hidden.
 * It runs on the device like the quiz checks: the photo is never sent anywhere to be checked.
 */
export function loadPhotoFaces() {
  photoFaces ??= (async () => {
    const files = window.eduEaseVision ? await window.eduEaseVision() : LOCAL;
    const { FaceLandmarker } = await import("@mediapipe/tasks-vision");
    return FaceLandmarker.createFromOptions({ wasmLoaderPath: files.loader, wasmBinaryPath: files.binary }, {
      baseOptions: { modelAssetPath: files.face, delegate: "CPU" }, runningMode: "IMAGE", numFaces: 20, minFaceDetectionConfidence: 0.35,
    });
  })().catch((error: unknown) => { photoFaces = undefined; throw error; });
  return photoFaces;
}

const VIRTUAL = /virtual|obs|manycam|snap camera|droidcam|xsplit|mmhmm/i;

export type MediaFault = "insecure" | "denied" | "missing" | "busy" | "virtual";

export async function openMedia(): Promise<{ stream: MediaStream } | { fault: MediaFault }> {
  if (!navigator.mediaDevices?.getUserMedia) return { fault: "insecure" };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false },
    });
    if (VIRTUAL.test(stream.getVideoTracks()[0]?.label ?? "")) {
      stream.getTracks().forEach((t) => t.stop());
      return { fault: "virtual" };
    }
    return { stream };
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    return { fault: name === "NotAllowedError" || name === "SecurityError" ? "denied" : name === "NotReadableError" ? "busy" : "missing" };
  }
}

export interface Pose { yaw: number; pitch: number; eyesSide: number; eyesDown: number }

/** Head turn in degrees and eye direction from 0 to 1, for the first face. */
export function readPose(result: FaceLandmarkerResult): Pose | undefined {
  const m = result.facialTransformationMatrixes[0]?.data;
  if (!m) return undefined;
  const degrees = 180 / Math.PI;
  const shapes = new Map(result.faceBlendshapes[0]?.categories.map((c) => [c.categoryName, c.score]));
  const pair = (a: string, b: string) => ((shapes.get(a) ?? 0) + (shapes.get(b) ?? 0)) / 2;
  return {
    yaw: Math.atan2(m[8]!, m[10]!) * degrees,
    pitch: Math.atan2(-m[9]!, Math.hypot(m[8]!, m[10]!)) * degrees,
    eyesSide: Math.max(pair("eyeLookOutLeft", "eyeLookInRight"), pair("eyeLookInLeft", "eyeLookOutRight")),
    eyesDown: pair("eyeLookDownLeft", "eyeLookDownRight"),
  };
}

/** Compared with how the student sat during setup, so any laptop or phone angle works. */
export const isAway = (now: Pose, base: Pose) =>
  Math.abs(now.yaw - base.yaw) > 28 || Math.abs(now.pitch - base.pitch) > 20 ||
  now.eyesSide - base.eyesSide > 0.5 || now.eyesDown - base.eyesDown > 0.5;

/** Loudness of the speech band, from 0 to about 1. */
export function createEar(stream: MediaStream) {
  const context = new AudioContext();
  void context.resume();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  const low = context.createBiquadFilter();
  low.type = "highpass"; low.frequency.value = 250;
  const high = context.createBiquadFilter();
  high.type = "lowpass"; high.frequency.value = 3400;
  context.createMediaStreamSource(stream).connect(low).connect(high).connect(analyser);
  const data = new Float32Array(analyser.fftSize);
  return {
    level() {
      analyser.getFloatTimeDomainData(data);
      return Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);
    },
    close: () => void context.close(),
  };
}

export const hasSecondScreen = () => (window.screen as Screen & { isExtended?: boolean }).isExtended === true;
