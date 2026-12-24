import { COMPLAINT_KINDS, SCHOOLS } from "@/data/schools";
import { triage } from "./agent";
import { HOUR } from "./format";
import { isOpen } from "./summary";
import type { Complaint, ComplaintKind, Urgency } from "./types";

/**
 * Reads a complaint and says how urgent it is, and which complaints are about the same issue.
 * Like the companion, it uses fixed rules on English and Roman Urdu, so the same words always give the same answer.
 * It only suggests: the officer or the school can change the urgency.
 */

export const URGENCY: Record<Urgency, { label: string; rank: number; hours: number }> = {
  emergency: { label: "Emergency", rank: 3, hours: 4 },
  high: { label: "High", rank: 2, hours: 24 },
  medium: { label: "Medium", rank: 1, hours: 72 },
  low: { label: "Low", rank: 0, hours: 120 },
};
export const URGENCIES = Object.keys(URGENCY) as Urgency[];
const LEVELS: Urgency[] = ["low", "medium", "high", "emergency"];
const higher = (a: Urgency, b: Urgency) => (URGENCY[a].rank >= URGENCY[b].rank ? a : b);

/** This many different students with one issue move it up a level. */
export const MANY = 3;

const SIGNS: { why: string; weight: number; pattern: RegExp }[] = [
  { why: "Someone may be in danger now", weight: 9, pattern: /\b(?:on fire|caught fire|fire (?:broke|started)|aag lag|gas (?:leak|smell)\w*|electric(?:al)? shock|got a shock|current lag\w*|collaps\w+|gir ga(?:yi|ya) (?:chat|deewar)|(?:has|with|brought) an? (?:gun|knife|weapon)|threaten\w*|kidnap\w*|snake|saanp)\b/gi },
  { why: "Someone is hurt or sick", weight: 4, pattern: /\b(?:injur\w+|bleed\w*|blood|faint\w*|unconscious|burnt|broke (?:his|her|my|their|an?) (?:arm|leg|hand)|got hurt|are hurt|is hurt|food poisoning|vomit\w*|fell (?:sick|ill|down)|zakhmi|chot lag\w*|behosh)\b/gi },
  { why: "It could hurt someone", weight: 3, pattern: /\b(?:(?:bare|open|loose|hanging|naked|live) (?:electric |electrical )?wir\w+|nangi taar\w*|short circuit|spark\w*|crack\w* (?:in|on)|roof (?:is |may )?(?:fall|leak|crack)\w*|(?:wall|ceiling|roof) (?:is |may |might |could |will )?(?:fall|crack)\w*|(?:fan|blade|railing|gate|switch|ceiling)s? (?:is |are )?(?:very )?(?:loose|falling)|open manhole|broken glass|stray dogs?|dengue)\b/gi },
  { why: "A basic need is missing", weight: 2, pattern: /\b(?:no (?:clean |drinking |running )?water|water (?:is |has been )?(?:dirty|finished|smells)|dirty water|pani (?:nahi|ganda)|no (?:toilets?|washrooms?|electricity|teacher)|(?:toilets?|washrooms?|bathrooms?) (?:is |are |has been |have been )?(?:locked|closed|blocked|broken|band)|too hot|garmi)\b/gi },
  { why: "Money is being asked for", weight: 2, pattern: /\b(?:bribe\w*|rishwat|illegal fees?|extra (?:fees?|money|charges?)|(?:asks?|asked|asking|demand\w*|charg\w+|forc\w+)[^.!?]{0,20}\b(?:fees?|money|paise|rupees)|paise mang\w*)\b/gi },
  { why: "A date is close", weight: 2, pattern: /\b(?:last date|deadline|tomorrow|today|kal|exams? (?:is|are|start\w*)|before (?:the )?(?:board )?exams?|admit card|roll number slip|registration (?:closes|ends|form\w*))\b/gi },
  { why: "It stops learning or shuts a student out", weight: 2, pattern: /\b(?:expel\w*|struck off|name (?:was |has been )?(?:cut|removed)|not allowed (?:in|to)|sent (?:me |us |him |her )?(?:home|out)|no classes|cancelled|canceled|teacher (?:is |has been )?absent|nahi aat[ae])\b/gi },
  { why: "It affects many students", weight: 1, pattern: /\b(?:(?:all|every|whole|many|most|hundreds of)[^.!?]{0,14}(?:students?|class|classes|school|girls|boys|children|us)|everyone|sab bach\w+|poori class)\b/gi },
  { why: "It has gone on for a long time", weight: 1, pattern: /\b(?:(?:for|since|past|last|two|three|four|five|six|\d+)[^.!?]{0,14}(?:weeks?|months?|year)|weeks in a row|hafte|haft[ao]n|mahin\w+|since (?:january|february|march|april|may|june|july|august|september|october|november|december))\b/gi },
];
/** "Nobody was injured" must not count as an injury. "No water" is a sign of its own and starts the match itself. */
const NEGATED = /\b(?:not|never|no|no one|nobody|none|isn't|wasn't|aren't|weren't|koi)\s+(?:\w+\s+){0,2}$/i;

const KIND_WEIGHT: Record<ComplaintKind, number> = { safety: 3, conduct: 3, records: 1, fees: 1, facilities: 0, teaching: 0 };

export interface Assessment { urgency: Urgency; why: string[] }

export function assess(kind: ComplaintKind, detail: string): Assessment {
  const found = SIGNS.filter(({ pattern }) => [...detail.matchAll(pattern)].some((m) => !NEGATED.test(detail.slice(0, m.index))));
  const abuse = triage(detail).safety;
  const why = [...(abuse ? ["A student may be unsafe"] : []), ...found.map((s) => s.why)];
  const score = KIND_WEIGHT[kind] + (abuse ? 9 : 0) + found.reduce((sum, s) => sum + s.weight, 0);
  const urgency: Urgency = score >= 9 ? "emergency" : score >= 3 ? "high" : score >= 1 ? "medium" : "low";
  if (why.length === 0) why.push(kind === "safety" || kind === "conduct" ? "Safety and staff conduct always come first" : score > 0 ? `${COMPLAINT_KINDS[kind].label} can affect a student's place` : "No danger, date or missing need was mentioned");
  return { urgency, why: why.slice(0, 3) };
}

export const dueAfter = (urgency: Urgency, now: number) => now + URGENCY[urgency].hours * HOUR;

/** What a complaint is about. Checked in order, and words already used are taken out, so a water cooler is not also a tap. */
const TOPICS: [string, RegExp][] = [
  ["drinking water", /\b(?:water cooler|cooler|water filter|drinking water|peene ka pani)\b/g],
  ["toilets", /\b(?:toilets?|washrooms?|bathrooms?|latrines?)\b/g],
  ["water", /\b(?:water|taps?|pani|pump)\b/g],
  ["fans", /\b(?:fans?|pankh[aeo]n?)\b/g],
  ["electricity", /\b(?:electricity|lights?|bulbs?|wires?|wiring|bijli|taar\w*|switch(?:es)?)\b/g],
  ["furniture", /\b(?:bench(?:es)?|desks?|chairs?|kursi\w*)\b/g],
  ["building", /\b(?:roof|ceiling|wall|chat|deewar)\b/g],
  ["transport", /\b(?:bus|van|transport)\b/g],
  ["canteen", /\b(?:canteen|food|khana)\b/g],
  ["cleaning", /\b(?:garbage|rubbish|dirty|trash|kachra)\b/g],
];
const PLACE_THINGS = new Set(TOPICS.map(([t]) => t));
const COMMON = new Set("a about after again all also am an and any are as at be been because before but by can cannot class do does done for from get had has have he her here him his i in is it its just make me more my near no not now of off on one or our out over please room school she since so some student sir still that the their them then there they this to too up us very was we were what when which who will with work working worked would you your hai hain ho ka ke ki ko mein me nahi se aur bohat ek din week month year ask asks asked".split(" "));

interface Topic { things: Set<string>; places: Set<string>; people: Set<string>; words: Set<string> }
const seen = new Map<string, Topic>();

function topicOf(c: Pick<Complaint, "schoolId" | "detail">): Topic {
  const key = `${c.schoolId}|${c.detail}`;
  const known = seen.get(key);
  if (known) return known;
  let text = c.detail.toLowerCase();
  const places = new Set([...text.matchAll(/\b(?:room|class ?room|kamra)(?: (?:no|number)\.?)? ?(\d+)\b/g)].map((m) => m[1]!));
  const people = new Set(SCHOOLS[c.schoolId].courses.map((x) => x.teacher.name.toLowerCase()).filter((n) => n.split(" ").some((part) => part.length > 3 && new RegExp(`\\b${part}\\b`).test(text))));
  const things = new Set<string>();
  for (const [thing, pattern] of TOPICS) text = text.replace(pattern, () => { things.add(thing); return " "; });
  const words = new Set((text.match(/[a-z]{3,}/g) ?? []).filter((w) => !COMMON.has(w)).map((w) => w.replace(/(?:ies|es|s)$/, "")));
  const topic = { things, places, people, words };
  seen.set(key, topic);
  return topic;
}

const shared = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length;
const overlap = (a: Set<string>, b: Set<string>) => shared(a, b) / Math.max(1, a.size + b.size - shared(a, b));
const clash = (a: Set<string>, b: Set<string>) => a.size > 0 && b.size > 0 && shared(a, b) === 0;

type Report = Pick<Complaint, "schoolId" | "detail" | "kind">;
/** Two reports are one issue when they name the same thing, in places and with people that do not contradict each other. */
export function sameIssue(a: Report, b: Report): boolean {
  if (a.schoolId !== b.schoolId) return false;
  const x = topicOf(a);
  const y = topicOf(b);
  if (clash(x.places, y.places) || clash(x.people, y.people)) return false;
  if (a.kind === "facilities" && b.kind === "facilities" && x.things.size > 0 && overlap(x.things, y.things) >= 0.5) return true;
  if (shared(x.people, y.people) > 0 && a.kind === b.kind) return true;
  return a.kind === b.kind && shared(x.words, y.words) >= 2 && overlap(x.words, y.words) >= 0.3;
}

export interface Issue {
  /** The most urgent report, shown first. */
  lead: Complaint;
  reports: Complaint[];
  /** Different students. One student who writes five times still counts once. */
  students: number;
  urgency: Urgency;
  /** True when the number of students moved it up. */
  raised: boolean;
  dueAt: number;
}

const studentsIn = (reports: Complaint[]) => new Set(reports.map((c) => c.studentId ?? c.id)).size;

function issueFrom(reports: Complaint[]): Issue {
  const sorted = [...reports].sort((a, b) => URGENCY[b.urgency].rank - URGENCY[a.urgency].rank || a.dueAt - b.dueAt);
  const base = reports.map((c) => c.urgency).reduce(higher);
  const students = studentsIn(reports);
  // Numbers lift an issue to High at most. Emergency is for danger. A level set by a person stays as it is.
  const raised = students >= MANY && URGENCY[base].rank < URGENCY.high.rank && !reports.some((c) => c.urgencyBy === "person");
  return { lead: sorted[0]!, reports: sorted, students, raised, urgency: raised ? LEVELS[URGENCY[base].rank + 1]! : base, dueAt: Math.min(...reports.map((c) => c.dueAt)) };
}

/** Puts open complaints about one issue together, most pressing first. Pass only complaints the reader may see. */
export function issuesOf(complaints: Complaint[]): Issue[] {
  const groups: Complaint[][] = [];
  for (const c of complaints.filter(isOpen)) {
    const near = groups.filter((g) => g[0]!.handler === c.handler && g.some((o) => sameIssue(o, c)));
    const joined = [c, ...near.flat()];
    for (const g of near) groups.splice(groups.indexOf(g), 1);
    groups.push(joined);
  }
  return groups.map(issueFrom).sort((a, b) => URGENCY[b.urgency].rank - URGENCY[a.urgency].rank || b.students - a.students || a.dueAt - b.dueAt);
}

/** The open issue that one complaint belongs to. */
export const issueOf = (complaints: Complaint[], own: Complaint) =>
  issuesOf(complaints.filter((c) => c.schoolId === own.schoolId && c.handler === own.handler)).find((i) => i.reports.some((c) => c.id === own.id));

/** Shown to a student before they send: how many others report it, and the urgency it will get. */
export function preview(complaints: Complaint[], report: Report & Pick<Complaint, "studentId">) {
  const { urgency, why } = assess(report.kind, report.detail);
  const draft: Complaint = { ...report, id: "draft", hideName: true, authorName: "", handler: "school", status: "sent", urgency, urgencyWhy: why, urgencyBy: "ai", evidence: [], dueAt: Infinity, events: [] };
  const issue = issueOf([draft, ...complaints], draft)!;
  return { urgency: issue.urgency, why, others: issue.students - 1, raised: issue.raised };
}
