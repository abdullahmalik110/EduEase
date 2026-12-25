"use client";

import { resetLocalStores } from "./localStore";
import { createContext, use, useCallback, useEffect, useMemo, useReducer, useRef, useState, type Dispatch, type ReactNode } from "react";
import { accountById } from "@/data/schools";
import { buildApplyRun, buildAskRun, maskRequest, runDone, triage, type AskInput } from "./agent";
import { signRecord } from "./crypto";
import { earnedPoints, factsFor, matchAll, pointBalance } from "./eligibility";
import { HOUR } from "./format";
import { tidyEvidence } from "./evidence";
import { demoFromAddress } from "./links";
import { hideName, readWithModel } from "./reading";
import { initialState, reducer, sessionOf, viewsFor, worldOf, type Action, type AppState, type Session, type World } from "./reducer";
import { isLive } from "./summary";
import type { HardshipReason, JobApplication, MatchResult, Portal, SignedRecord, Student, SupportCase } from "./types";

/** One shared copy of the data for all six roles in this browser. */
// Raised when the saved shape changes (jobs and applications now carry strengths), so an old copy is replaced, not misread.
const WORLD_KEY = "eduease-world-5";
/** Each app keeps its own sign-in, so an officer and a student can be open side by side. */
const sessionKey = (portal: Portal) => `eduease-session-1-${portal}`;
/** Deadlines are relative to the start, so an old copy is replaced instead of showing everything late. */
const FRESH_FOR = 12 * HOUR;
const STEP_MS = 520;

interface AppContextValue {
  portal: Portal;
  state: AppState;
  dispatch: Dispatch<Action>;
  student: Student;
  signed: SignedRecord[];
  balance: number;
  earned: number;
  myCases: SupportCase[];
  myJobs: JobApplication[];
  matches: MatchResult[];
  ask: (input: AskInput) => Promise<void>;
  /** True while the language model reads a message. */
  thinking: boolean;
  apply: (programmeId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const parseWorld = (raw: string | null): World | undefined => {
  if (!raw) return undefined;
  const world = JSON.parse(raw) as World;
  return Date.now() - world.seededAt < FRESH_FOR ? world : undefined;
};

function open(portal: Portal): AppState {
  const start = initialState(Date.now());
  try {
    const world = parseWorld(localStorage.getItem(WORLD_KEY));
    // A demo that has started again starts again everywhere: notes, leave, lectures and notices too.
    if (!world) resetLocalStores();
    const saved = JSON.parse(sessionStorage.getItem(sessionKey(portal)) ?? "null") as Pick<Session, "account" | "view" | "studentId"> | null;
    // A demo link names the person to sign in, so an earlier sign-in does not get in the way.
    const mine = !demoFromAddress() && saved?.account && accountById(saved.account)?.portal === portal && viewsFor(saved.account).includes(saved.view);
    return { ...start, ...world, ...(mine ? saved : {}) };
  } catch {
    return start;
  }
}

export function useApp() {
  const value = use(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}

interface ProviderProps { portal: Portal; children: ReactNode; fallback: ReactNode }

/** Dates are relative to today, so the state is made in the browser and never on the server. */
export function AppProvider({ portal, children, fallback }: ProviderProps) {
  const [start, setStart] = useState<AppState | null>(null);
  useEffect(() => setStart(open(portal)), [portal]);
  return start ? <Ready start={start} portal={portal}>{children}</Ready> : fallback;
}

/** The app with a given starting state. Exported so tests can draw every screen without a browser. */
export function Ready({ start, portal, children }: { start: AppState; portal: Portal; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, start);
  const student = state.students[state.studentId];
  const lastWorld = useRef("");

  useEffect(() => {
    try {
      const world = JSON.stringify(worldOf(state));
      if (world !== lastWorld.current) {
        lastWorld.current = world;
        localStorage.setItem(WORLD_KEY, world);
      }
      sessionStorage.setItem(sessionKey(portal), JSON.stringify(sessionOf(state)));
    } catch {
      // Private browsing can refuse storage. The demo still works in this tab until it reloads.
    }
  }, [state, portal]);

  // Another app in this browser changed something: a decision, a mark, an application.
  useEffect(() => {
    const onChange = (e: StorageEvent) => {
      if (e.key !== WORLD_KEY || !e.newValue || e.newValue === lastWorld.current) return;
      const world = parseWorld(e.newValue);
      if (!world) return;
      lastWorld.current = e.newValue;
      dispatch({ type: "sync", world });
    };
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }, []);

  // Files of complaints that no longer exist, once when the app opens.
  useEffect(() => {
    void tidyEvidence(new Set(start.complaints.flatMap((c) => c.evidence.map((e) => e.id))), Date.now()).catch(() => undefined);
  }, [start]);

  const { run } = state;
  const running = run !== null && !runDone(run);
  const cursor = run?.cursor;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => dispatch({ type: "run-step" }), STEP_MS);
    return () => clearTimeout(timer);
  }, [running, cursor, run?.id]);

  const signed = useMemo(() => student.records.map(signRecord), [student.records]);
  const myCases = useMemo(() => state.cases.filter((c) => c.studentId === student.id), [state.cases, student.id]);
  const myJobs = useMemo(() => state.applications.filter((a) => a.studentId === student.id && a.status !== "withdrawn"), [state.applications, student.id]);

  const need = useMemo<HardshipReason[]>(() => {
    const active = myCases.find((c) => c.kind === "hardship" && isLive(c));
    if (!active) return [];
    return active.programmeId === "return-to-school" ? ["child-labour"] : ["guardian-loss"];
  }, [myCases]);

  // A job programme shows only while an officer keeps that job open.
  const matches = useMemo(
    () => matchAll(factsFor(student, Date.now(), need, state.marks)).filter((m) => m.programme.kind !== "job" || state.jobs.some((j) => j.id === m.programme.id && j.status === "open")),
    [student, need, state.jobs, state.marks],
  );

  const [thinking, setThinking] = useState(false);
  // The model answers after a moment, so the run is built from the data as it is then, not as it was when the student pressed send.
  const latest = useRef({ student, cases: state.cases, jobs: state.jobs, myJobs, need, marks: state.marks });
  useEffect(() => { latest.current = { student, cases: state.cases, jobs: state.jobs, myJobs, need, marks: state.marks }; }, [student, state.cases, state.jobs, myJobs, need, state.marks]);
  const ask = useCallback(async (input: AskInput) => {
    // Private details and the student's name are hidden here, in the browser, before anything is sent.
    const masked = hideName(maskRequest(input.text, triage(input.text).sensitive, "private"), latest.current.student.name);
    setThinking(true);
    const { reading, asked } = await readWithModel(masked);
    setThinking(false);
    const now = latest.current;
    const skip = now.jobs.filter((j) => j.status !== "open" || now.myJobs.some((a) => a.jobId === j.id)).map((j) => j.id);
    dispatch({ type: "run", run: buildAskRun({ ...input, reading, modelTried: asked }, { student: now.student, cases: now.cases, need: now.need, marks: now.marks, skip, now: Date.now() }) });
  }, []);
  const apply = useCallback(
    (programmeId: string) => {
      if (state.jobs.some((j) => j.id === programmeId)) {
        dispatch({ type: "job-apply", id: programmeId, now: Date.now() });
        return;
      }
      const next = buildApplyRun(programmeId, { student, cases: state.cases, need, marks: state.marks, now: Date.now() });
      if (next) dispatch({ type: "run", run: next });
    },
    [student, state.cases, state.jobs, state.marks, need],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      portal, state, dispatch, student, signed, myCases, myJobs, matches, ask, apply, thinking,
      balance: pointBalance(student.ledger), earned: earnedPoints(student.ledger),
    }),
    [portal, state, student, signed, myCases, myJobs, matches, ask, apply, thinking],
  );
  return <AppContext value={value}>{children}</AppContext>;
}
