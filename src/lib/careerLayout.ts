import { STOPS } from "@/data/careers";
import type { Branch } from "./careers";
import type { CareerRoute } from "./types";

/**
 * Lays a career tree out as a plain tree that reads left to right, so no two lines cross.
 * - Each stop sits in its own row, beside the stop it comes from. A stop open from several groups is shown under each.
 * - A degree's careers sit together in one cell beside it.
 * - Branches stay folded until opened, except along the route the student is looking at.
 * Each item gets a column and a row; the component turns these into pixels.
 */

export interface MapItem {
  /** The stops from the root to this one, joined by "/". Unique, even when a stop is shown twice. */
  key: string;
  id: string;
  column: number;
  /** Middle of the item, in rows. */
  row: number;
  /** A folded branch: how many next steps it hides. */
  folded?: number;
  /** For a careers cell: the careers, in order. The cell's id is the degree's. */
  careers?: string[];
  /** How the route into this item works. */
  how?: CareerRoute["how"];
}

export interface MapLine { from: string; to: string; how: CareerRoute["how"] }

export interface MapLayout { items: MapItem[]; lines: MapLine[]; rows: number; columns: number[] }

const LEVEL = new Map(STOPS.map((s) => [s.id, s.level]));

export function layoutTree(tree: Branch, open: Set<string>): MapLayout {
  const columns = [0, 1, 2, 3].filter((l) => tree.columns[l]!.length > 0);
  const column = (id: string) => columns.indexOf(LEVEL.get(id)!);
  const order = new Map(tree.columns.flatMap((c) => c.map((id, i) => [id, i] as const)));
  const next = (id: string) => tree.routes.filter((r) => r.from === id).sort((a, b) => order.get(a.to)! - order.get(b.to)!);

  const items: MapItem[] = [];
  const lines: MapLine[] = [];
  let rows = 0;

  const place = (id: string, key: string, how?: CareerRoute["how"]): number => {
    const out = next(id);
    const careers = out.filter((r) => LEVEL.get(r.to) === 3);
    const steps = out.filter((r) => LEVEL.get(r.to) !== 3);
    let row: number;
    if (out.length === 0) {
      row = rows++;
    } else if (steps.length === 0) {
      // A degree, or a diploma that leads straight to work: its careers share one cell beside it.
      row = rows++;
      const cell = `${key}/careers`;
      items.push({ key: cell, id, column: columns.indexOf(3), row, careers: careers.map((r) => r.to), how: careers[0]!.how });
      lines.push({ from: key, to: cell, how: careers.every((r) => r.how === careers[0]!.how) ? careers[0]!.how : "direct" });
    } else if (!open.has(key)) {
      row = rows++;
      items.push({ key, id, column: column(id), row, folded: out.length, how });
      return row;
    } else {
      const childRows = steps.map((r) => {
        const child = `${key}/${r.to}`;
        lines.push({ from: key, to: child, how: r.how });
        return place(r.to, child, r.how);
      });
      if (careers.length) {
        const cell = `${key}/careers`;
        const at = rows++;
        items.push({ key: cell, id, column: columns.indexOf(3), row: at, careers: careers.map((r) => r.to), how: careers[0]!.how });
        lines.push({ from: key, to: cell, how: careers[0]!.how });
        childRows.push(at);
      }
      // Level with its first next step, so the start of the tree stays at the top, also on a phone.
      row = childRows[0]!;
    }
    items.push({ key, id, column: column(id), row, how });
    return row;
  };

  const roots = tree.columns[columns[0]!]!;
  for (const r of roots) place(r, r);
  return { items, lines, rows, columns };
}

/** The keys to open so a route of stops is shown unfolded. */
export function opensFor(path: string[]) {
  return path.map((_, i) => path.slice(0, i + 1).join("/"));
}

/** Is this item on the chosen route? The route is a list of stop ids from the root. */
export function onRoute(item: MapItem, path: string[]) {
  const joined = path.join("/");
  if (item.careers) return joined.startsWith(`${item.key.replace(/\/careers$/, "")}/`) && item.careers.includes(path.at(-1)!);
  return joined === item.key || joined.startsWith(`${item.key}/`);
}
