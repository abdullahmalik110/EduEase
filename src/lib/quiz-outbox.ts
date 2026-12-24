/** Quiz answers kept on the phone until the server confirms them. */
export type Draft = { clientId: string; quizId: number; answers: Record<string, number>; finished: boolean };
export type SendOutcome = { sent: number } | "offline" | "refused";

const key = (studentId: number, quizId: number) => `quiz:${studentId}:${quizId}`;

const newClientId = () => {
  // randomUUID is missing on plain-HTTP pages, such as a demo on a local network.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};

export function loadDraft(studentId: number, quizId: number): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(key(studentId, quizId)) ?? "null") as Draft | null;
    if (saved?.clientId) return saved;
  } catch {
    // Damaged or blocked storage: start again.
  }
  return { clientId: newClientId(), quizId, answers: {}, finished: false };
}

export function saveDraft(studentId: number, draft: Draft) {
  try {
    localStorage.setItem(key(studentId, draft.quizId), JSON.stringify(draft));
  } catch {
    // Storage is full or blocked: the quiz still works while the page is open.
  }
}

export async function sendDraft(studentId: number, draft: Draft): Promise<SendOutcome> {
  let response: Response;
  try {
    response = await fetch("/api/attempts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clientId: draft.clientId, quizId: draft.quizId, answers: draft.answers }),
    });
  } catch {
    return "offline";
  }
  if (response.status >= 500) return "offline";
  if (response.status === 401) return "refused";
  localStorage.removeItem(key(studentId, draft.quizId));
  return response.ok ? { sent: ((await response.json()) as { id: number }).id } : "refused";
}

export function waitingDrafts(studentId: number): Draft[] {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(`quiz:${studentId}:`))
    .map((k) => loadDraft(studentId, Number(k.split(":")[2])))
    .filter((d) => d.finished);
}
