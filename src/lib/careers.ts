import { FIELDS, ROUTES, STOPS } from "@/data/careers";
import type { CareerRoute, FieldId } from "./types";

export interface Branch {
  /** Stop ids in each of the four columns, ordered so that lines cross as little as possible. */
  columns: string[][];
  routes: CareerRoute[];
}

const reach = (start: string[], routes: CareerRoute[], forward: boolean) => {
  const found = new Set(start);
  // A Set also visits what is added while it is being read.
  for (const at of found) for (const r of routes) if ((forward ? r.from : r.to) === at) found.add(forward ? r.to : r.from);
  return found;
};

function arrange(ids: Set<string>, routes: CareerRoute[]): Branch {
  const columns = [0, 1, 2, 3].map((level) => STOPS.filter((s) => s.level === level && ids.has(s.id)).map((s) => s.id));
  const place = () => new Map(columns.flatMap((c) => c.map((id, i) => [id, (i + 0.5) / c.length] as const)));
  for (let pass = 0; pass < 8; pass += 1) {
    for (const at of pass % 2 ? [2, 1, 0] : [1, 2, 3]) {
      const spot = place();
      const pull = (id: string) => {
        const near = routes.flatMap((r) => (pass % 2 ? r.from === id ? [r.to] : [] : r.to === id ? [r.from] : [])).map((n) => spot.get(n)!);
        return near.length ? near.reduce((a, b) => a + b, 0) / near.length : spot.get(id)!;
      };
      columns[at] = columns[at]!.map((id) => ({ id, at: pull(id) })).sort((a, b) => a.at - b.at).map((x) => x.id);
    }
  }
  return { columns, routes };
}

const between = (ids: Set<string>) => ROUTES.filter((r) => ids.has(r.from) && ids.has(r.to));

/** Every route that ends in one of the field's jobs, plus its marked exits. */
export function treeForField(id: FieldId) {
  const field = FIELDS.find((f) => f.id === id)!;
  const ids = reach(field.ends, ROUTES, false);
  for (const exit of field.exits ?? []) ids.add(exit);
  // An exit brings in only itself, so the tree does not grow back into the other field.
  return arrange(ids, between(ids));
}

/** Everything a student can still reach from one stop. */
export function treeFromStop(id: string) {
  const ids = reach([id], ROUTES, true);
  return arrange(ids, between(ids));
}

/** Every stop on any route that passes through this one, inside the tree on screen. */
export const throughStop = (tree: Branch, id: string) => new Set([...reach([id], tree.routes, true), ...reach([id], tree.routes, false)]);
