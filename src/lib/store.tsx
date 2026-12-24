"use client";

import { createContext, use, useCallback, useEffect, useMemo, useReducer, useState, type Dispatch, type ReactNode } from "react";
import { buildApplyRun, buildAskRun, runDone, type AskInput } from "./agent";
import { signRecord } from "./crypto";
import { earnedPoints, factsFor, matchAll, pointBalance } from "./eligibility";
import { initialState, reducer, type Action, type AppState } from "./reducer";
import type { HardshipReason, MatchResult, SignedRecord, Student, SupportCase } from "./types";

const STORAGE_KEY = "eduease-demo-4";
const STEP_MS = 520;

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  student: Student;
  signed: SignedRecord[];
  balance: number;
  earned: number;
  myCases: SupportCase[];
  matches: MatchResult[];
  ask: (input: AskInput) => void;
  apply: (programmeId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadSaved(): AppState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AppState) : null;
  } catch {
    return null;
  }
}

export function useApp() {
  const value = use(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}

/** Dates are relative to today, so the state is made in the browser and never on the server. */
export function AppProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [start, setStart] = useState<AppState | null>(null);
  useEffect(() => setStart(loadSaved() ?? initialState(Date.now())), []);
  return start ? <Ready start={start}>{children}</Ready> : fallback;
}

function Ready({ start, children }: { start: AppState; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { ...start, sheets: 0 });
  const student = state.students[state.studentId];

  useEffect(() => {
    try {
      // A half-finished agent run is not saved. Its case is written only when it completes.
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, run: null, popup: [], toasts: [], sheets: 0 }));
    } catch {
      // Private browsing can refuse storage. The demo still works until the page reloads.
    }
  }, [state]);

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

  const need = useMemo<HardshipReason[]>(() => {
    const open = myCases.find((c) => c.kind === "hardship" && c.status !== "withdrawn");
    if (!open) return [];
    return open.programmeId === "return-to-school" ? ["child-labour"] : ["guardian-loss"];
  }, [myCases]);

  const matches = useMemo(() => matchAll(factsFor(student, Date.now(), need)), [student, need]);

  const ask = useCallback(
    (input: AskInput) => dispatch({ type: "run", run: buildAskRun(input, { student, cases: state.cases, need, now: Date.now() }) }),
    [student, state.cases, need],
  );
  const apply = useCallback(
    (programmeId: string) => {
      const next = buildApplyRun(programmeId, { student, cases: state.cases, need, now: Date.now() });
      if (next) dispatch({ type: "run", run: next });
    },
    [student, state.cases, need],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state, dispatch, student, signed, myCases, matches, ask, apply,
      balance: pointBalance(student.ledger), earned: earnedPoints(student.ledger),
    }),
    [state, student, signed, myCases, matches, ask, apply],
  );
  return <AppContext value={value}>{children}</AppContext>;
}
