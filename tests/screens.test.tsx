import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VIEWS as EmployerViews } from "@/components/apps/EmployerApp";
import { VIEWS as GovernmentViews } from "@/components/apps/GovernmentApp";
import { VIEWS as NgoViews } from "@/components/apps/NgoApp";
import { VIEWS as SchoolViews } from "@/components/apps/SchoolApp";
import { VIEWS as StudentViews } from "@/components/apps/StudentApp";
import { VIEWS as GuardianViews } from "@/components/apps/GuardianApp";
import { initialState, reducer, viewsFor } from "@/lib/reducer";
import { Ready } from "@/lib/store";
import { Gate } from "@/components/shell/AppShell";
import type { AccountId, Portal } from "@/lib/types";

const APPS = { student: StudentViews, guardian: GuardianViews, school: SchoolViews, government: GovernmentViews, foundation: NgoViews, employer: EmployerViews } as const;
const PEOPLE: [AccountId, Portal][] = [["hamza", "student"], ["ayesha", "student"], ["parent-hamza", "guardian"], ["parent-ayesha", "guardian"], ["head-township", "school"], ["staff-township", "school"], ["staff-samanabad", "school"], ["gov-lahore", "government"], ["gov-cases", "government"], ["org-roshan", "foundation"], ["job-chenab", "employer"], ["job-library", "employer"]];

/** Draws every screen of every role, signed in, as the server would. A screen that throws fails here. */
describe("every screen draws", () => {
  for (const [id, portal] of PEOPLE) {
    for (const view of viewsFor(id)) {
      it(`${id} ${view}`, () => {
        const state = reducer(reducer(initialState(Date.now()), { type: "sign-in", id }), { type: "view", view });
                const html = renderToString(<Ready start={state} portal={portal}><Gate views={APPS[portal]} /></Ready>);
        expect(html.length).toBeGreaterThan(500);
        expect(html).not.toContain("undefined%");
        expect(html).not.toContain("NaN");
      });
    }
  }
});
