import { describe, expect, it } from "vitest";
import { careerMap } from "@/server/careers";
import { demoDb } from "./helpers";

const map = careerMap(demoDb());

describe("career paths", () => {
  it("has no dead ends: every step leads on to at least one job", () => {
    for (const node of map.nodes.filter((n) => n.stage !== "job")) {
      const choices = map.choices(node.id);
      expect(choices.length, node.code).toBeGreaterThan(0);
      for (const c of choices) expect(c.node.stage === "job" || c.jobs.length > 0, `${node.code} to ${c.node.code}`).toBe(true);
    }
  });
  it("can reach every step from class 8 or class 10", () => {
    const starts = ["after-8", "after-10"].map((c) => map.find(c)!);
    const seen = new Set(starts.map((n) => n.id));
    const queue = [...starts];
    for (const n of queue) for (const c of map.choices(n.id)) if (!seen.has(c.node.id)) { seen.add(c.node.id); queue.push(c.node); }
    expect(map.nodes.filter((n) => !seen.has(n.id)).map((n) => n.code)).toEqual([]);
  });
  it("follows entry rules that matter", () => {
    const jobs = (code: string) => map.choices(map.find(code)!.id).flatMap((c) => [c.node, ...c.jobs]).map((n) => n.code);
    expect(jobs("matric-bio")).toContain("job-doctor");
    expect(jobs("dae")).toContain("job-engineer");
    expect(map.choices(map.find("matric-arts")!.id).map((c) => c.node.code)).not.toContain("dae");
  });
  it("is written in both languages", () => {
    for (const n of map.nodes) for (const text of [n.name, n.summary, n.duration, n.needs]) if (text) expect(text.ur, n.code).toBeTruthy();
  });
});
