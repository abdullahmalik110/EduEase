import { loadPhotoFaces } from "./camera";
import type { Evidence } from "./types";

/**
 * Photos and videos for complaints. They stay in this browser, in IndexedDB, because the shared demo data
 * is too small a store for them. A real service would upload them to private, access-checked storage.
 */
export const MAX_FILES = 4;
export const MAX_VIDEO_MB = 30;
const MAX_SIDE = 1600;
const MB = 1024 * 1024;
const STORE = "files";
/** A file is saved just before its complaint, so a new one is never tidied away. */
const YOUNG = 10 * 60_000;

interface Row { blob: Blob; at: number }

/** A chosen file that has been checked and prepared but not sent. */
export interface Draft extends Evidence {
  blob: Blob;
  /** Faces blurred in a photo. Left out when the faces could not be checked. */
  facesHidden?: number;
}

/** Turns one part of the picture into large squares, which works in every browser, unlike a canvas blur filter. */
function pixelate(pen: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const block = Math.max(6, Math.round(Math.max(w, h) / 7));
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.round(w / block));
  small.height = Math.max(1, Math.round(h / block));
  small.getContext("2d")!.drawImage(pen.canvas, x, y, w, h, 0, 0, small.width, small.height);
  pen.save();
  pen.imageSmoothingEnabled = false;
  pen.drawImage(small, 0, 0, small.width, small.height, x, y, w, h);
  pen.restore();
}

/** Finds faces on the device and blurs each one, with room for hair and chin. Returns how many, or nothing if the check failed. */
async function hideFaces(pen: CanvasRenderingContext2D): Promise<number | undefined> {
  try {
    const finder = await loadPhotoFaces();
    const { width, height } = pen.canvas;
    const faces = finder.detect(pen.canvas).faceLandmarks;
    for (const points of faces) {
      const xs = points.map((p) => p.x * width);
      const ys = points.map((p) => p.y * height);
      const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
      const padX = (right - left) * 0.25, padTop = (bottom - top) * 0.45, padBottom = (bottom - top) * 0.15;
      const x = Math.max(0, Math.floor(left - padX));
      const y = Math.max(0, Math.floor(top - padTop));
      const w = Math.min(width, Math.ceil(right + padX)) - x;
      const h = Math.min(height, Math.ceil(bottom + padBottom)) - y;
      if (w > 0 && h > 0) pixelate(pen, x, y, w, h);
    }
    return faces.length;
  } catch {
    return undefined;
  }
}

let opening: Promise<IDBDatabase> | undefined;
function open() {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("eduease-evidence", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  // A failed attempt may work later, for example after the person frees some space.
  opening.catch(() => { opening = undefined; });
  return opening;
}

const answer = <T>(request: IDBRequest<T>) => new Promise<T>((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });

/** Draws the photo again at a sensible size and blurs faces. Drawing it again also drops the place and phone details that cameras hide in a photo. */
async function cleanPhoto(file: File): Promise<{ blob: Blob; facesHidden?: number }> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const facesHidden = await hideFaces(pen);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The photo could not be saved"))), "image/jpeg", 0.78));
  return { blob, facesHidden };
}

/** Returns a draft, or a sentence for the student saying why the file can't be used. */
export async function prepare(file: File): Promise<Draft | string> {
  const id = `ev-${crypto.randomUUID()}`;
  if (file.type.startsWith("video/")) {
    if (file.size > MAX_VIDEO_MB * MB) return `${file.name} is too large. A video can be up to ${MAX_VIDEO_MB} MB.`;
    return { id, kind: "video", blob: file };
  }
  if (!file.type.startsWith("image/")) return `${file.name} is not a photo or a video.`;
  try {
    return { id, kind: "photo", ...(await cleanPhoto(file)) };
  } catch {
    return `${file.name} can't be opened here. Try a JPG or PNG photo.`;
  }
}

export async function saveEvidence(drafts: Draft[]): Promise<Evidence[]> {
  if (drafts.length === 0) return [];
  const db = await open();
  const work = db.transaction(STORE, "readwrite");
  for (const { id, blob } of drafts) work.objectStore(STORE).put({ blob, at: Date.now() } satisfies Row, id);
  await new Promise<void>((resolve, reject) => { work.oncomplete = () => resolve(); work.onabort = work.onerror = () => reject(work.error); });
  return drafts.map(({ id, kind }) => ({ id, kind }));
}

export async function loadEvidence(id: string): Promise<Blob | undefined> {
  const row = await answer<Row | undefined>((await open()).transaction(STORE).objectStore(STORE).get(id));
  return row?.blob;
}

/** Deletes files whose complaint is gone, for example after the demo was reset. */
export async function tidyEvidence(keep: Set<string>, now: number) {
  const files = (await open()).transaction(STORE, "readwrite").objectStore(STORE);
  const cursor = files.openCursor();
  cursor.onsuccess = () => {
    const at = cursor.result;
    if (!at) return;
    if (!keep.has(String(at.key)) && now - (at.value as Row).at > YOUNG) at.delete();
    at.continue();
  };
}
