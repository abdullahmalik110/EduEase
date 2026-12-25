import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VIEWS as EmployerViews } from "@/components/apps/EmployerApp";
import { VIEWS as GovernmentViews } from "@/components/apps/GovernmentApp";
import { VIEWS as GuardianViews } from "@/components/apps/GuardianApp";
import { VIEWS as NgoViews } from "@/components/apps/NgoApp";
import { VIEWS as SchoolViews } from "@/components/apps/SchoolApp";
import { VIEWS as StudentViews } from "@/components/apps/StudentApp";
import { Gate } from "@/components/shell/AppShell";
import { NAV } from "@/components/shell/nav";
import { ACCOUNTS } from "@/data/schools";
import { initialState, reducer, viewsFor } from "@/lib/reducer";
import { Ready } from "@/lib/store";

const APPS = { student: StudentViews, guardian: GuardianViews, school: SchoolViews, government: GovernmentViews, foundation: NgoViews, employer: EmployerViews } as const;

/** Every login, every one of its screens: each draws, has a menu entry and shows no broken values. */
describe("every login and screen", () => {
  for (const a of ACCOUNTS) {
    for (const view of viewsFor(a.id)) {
      for (const lang of ["en"] as const) {
        it(`${a.id} ${view} ${lang}`, () => {
          expect(NAV[view]).toBeDefined();
          expect(APPS[a.portal][view]).toBeDefined();
          let state = reducer(initialState(Date.now()), { type: "sign-in", id: a.id });
          state = reducer(state, { type: "view", view });
          const html = renderToString(<Ready start={state} portal={a.portal}><Gate views={APPS[a.portal]} /></Ready>);
          expect(html.length).toBeGreaterThan(500);
          for (const bad of ["undefined", "NaN", "[object Object]", "Infinity"]) expect(html, bad).not.toContain(bad);
        });
      }
    }
  }
});
