import { asc } from "drizzle-orm";
import type { DB } from "@/db";
import { pathLinks, pathNodes, type L10n } from "@/db/schema";

export type PathNode = typeof pathNodes.$inferSelect;
export type Choice = { node: PathNode; note: L10n | null; jobs: PathNode[] };

export function careerMap(db: DB) {
  const nodes = db.select().from(pathNodes).orderBy(asc(pathNodes.id)).all();
  const links = db.select().from(pathLinks).all();
  const byId = new Map(nodes.map((n) => [n.id, n]));

  /** Every job that can be reached from here, however many steps away. */
  const jobsFrom = (start: number): PathNode[] => {
    const seen = new Set([start]);
    const queue = [start];
    for (const id of queue)
      for (const link of links)
        if (link.fromId === id && !seen.has(link.toId)) {
          seen.add(link.toId);
          queue.push(link.toId);
        }
    return nodes.filter((n) => n.stage === "job" && seen.has(n.id));
  };

  return {
    nodes,
    find: (code: string) => nodes.find((n) => n.code === code) ?? null,
    choices: (id: number): Choice[] =>
      links
        .filter((l) => l.fromId === id)
        .map((l) => ({ node: byId.get(l.toId)!, note: l.note, jobs: jobsFrom(l.toId) }))
        .sort((a, b) => a.node.id - b.node.id),
    /** The steps that lead here, leaving out the two general starting points. */
    waysIn: (id: number) =>
      links.filter((l) => l.toId === id).map((l) => byId.get(l.fromId)!).filter((n) => n.stage !== "class8" && n.stage !== "class10"),
  };
}
