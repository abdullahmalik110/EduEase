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

/** Changes of field are hidden unless the student asks to see them, so the first look stays simple. */
const usable = (switches: boolean) => (switches ? ROUTES : ROUTES.filter((r) => r.how !== "switch"));
const between = (ids: Set<string>, routes: CareerRoute[]) => routes.filter((r) => ids.has(r.from) && ids.has(r.to));

/** Every route that ends in one of the field's jobs, plus its marked exits. */
export function treeForField(id: FieldId, switches = true) {
  const field = FIELDS.find((f) => f.id === id)!;
  const routes = usable(switches);
  const ids = reach(field.ends, routes, false);
  // An exit brings in only itself, so the tree does not grow back into the other field.
  if (switches) for (const exit of field.exits ?? []) ids.add(exit);
  return arrange(ids, between(ids, routes));
}

/** Everything a student can still reach from one stop. */
export function treeFromStop(id: string, switches = true) {
  const routes = usable(switches);
  const ids = reach([id], routes, true);
  return arrange(ids, between(ids, routes));
}

/** The first field whose tree holds this stop, so a search can open the right tab. */
export const fieldOfStop = (id: string): FieldId => (FIELDS.find((f) => f.ends.includes(id)) ?? FIELDS.find((f) => treeForField(f.id, false).columns.some((c) => c.includes(id))) ?? FIELDS[0]!).id;

/**
 * One route through the chosen stop, from where the student stands (or the tree's first column) to a career.
 * Straight-on steps are preferred to tests, and tests to changes of field.
 */
export function routeThrough(tree: Branch, id: string, hereId?: string): string[] {
  const cost = (r: CareerRoute) => (r.how === "direct" ? 1 : r.how === "test" ? 1.4 : 3);
  const walk = (start: string, forward: boolean, done: (at: string) => boolean) => {
    const best = new Map<string, { d: number; prev?: string }>([[start, { d: 0 }]]);
    const open = [start];
    while (open.length) {
      open.sort((a, b) => best.get(a)!.d - best.get(b)!.d);
      const at = open.shift()!;
      if (done(at)) {
        const path = [at];
        for (let p = best.get(at)!.prev; p; p = best.get(p)!.prev) path.push(p);
        return forward ? path.reverse() : path;
      }
      for (const r of tree.routes) {
        const [from, to] = forward ? [r.from, r.to] : [r.to, r.from];
        if (from !== at) continue;
        const d = best.get(at)!.d + cost(r);
        if (d < (best.get(to)?.d ?? Infinity)) { best.set(to, { d, prev: at }); open.push(to); }
      }
    }
    return [start];
  };
  const first = tree.columns.find((c) => c.length > 0) ?? [];
  const here = hereId && tree.columns.some((c) => c.includes(hereId)) ? hereId : undefined;
  const back = walk(id, false, (at) => (here ? at === here : first.includes(at)));
  // When the student's own stop can't reach this one, start from the tree's first column instead.
  const start = here && back.at(0) !== here ? walk(id, false, (at) => first.includes(at)) : back;
  const ahead = walk(id, true, (at) => !tree.routes.some((r) => r.from === at));
  return [...start, ...ahead.slice(1)];
}

/** Every stop on any route that passes through this one, inside the tree on screen. */
export const throughStop = (tree: Branch, id: string) => new Set([...reach([id], tree.routes, true), ...reach([id], tree.routes, false)]);
