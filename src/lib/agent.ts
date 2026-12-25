import { REASONS, programmeById } from "@/data/mockData";
import { URDU } from "@/data/urdu";
import { shortCode, signRecord, verifyRecord } from "./crypto";
import { factsFor, matchAll, matchProgramme } from "./eligibility";
import { HOUR, ageAt, maskName } from "./format";
import type { ModelReading } from "./reading";
import { isLive } from "./summary";
import type {
  AgentRun, AgentStage, HardshipReason, Mark, MatchResult, Programme, Student, SupportCase, TraceLine, Triage,
} from "./types";

/**
 * The agent pipeline runs in the browser on fixed rules: no language model and no network call.
 * It reads English and common Roman Urdu phrases.
 */
const FAMILY = "(?:father|mother|dad|mum|mom|parents?|guardian|abbu|abba|abu|walid|walida|baap|ammi|maa)";
const PATTERNS: [HardshipReason, RegExp][] = [
  ["guardian-loss", new RegExp(`\\b(?:lost|losing) (?:my|his|her|their|our) (?:late )?${FAMILY}\\b(?!'s|’s)`, "gi")],
  ["guardian-loss", new RegExp(`\\b(?:my |his |her |our )?${FAMILY}\\b(?:(?!${FAMILY})[^.!?]){0,30}?\\b(?:died|dead|passed away|is no more|expired|martyred|inteqal|intiqal|wafat|faut|guzar ga(?:ye|ya|i))\\b`, "gi")],
  ["guardian-loss", new RegExp(`\\bdeath of (?:my|his|her|their) ${FAMILY}\\b`, "gi")],
  ["guardian-loss", /\b(?:orphan(?:ed)?|yateem|yatim)\b/gi],
  ["child-labour", /\bchild labou?r\b/gi],
  ["child-labour", /\b(?:i |he |she |my (?:son|daughter|brother|sister|child) )?(?:have to |has to |had to )?(?:work|works|working|worked)\b[^.!?]{0,20}?\b(?:workshop|shop|factory|brick kiln|kiln|garage|hotel|tea stall|dhaba|market|people's homes|as a maid)\b/gi],
  ["child-labour", /\b(?:mazdoori|bhatt[ae]|(?:dukaan|dukan|workshop|factory) (?:par|pe|mein|me) kaam)\b/gi],
  ["income-shock", /\b(?:lost (?:his|her|their|my) (?:job|work|income)|unemployed|laid off|no income|berozgar|naukri (?:chali|khatam)[a-z ]{0,8})\b/gi],
  ["illness", new RegExp(`\\b(?:my |his |her |our )?${FAMILY}\\b[^.!?]{0,25}?\\b(?:ill|sick|cancer|hospital(?:ised|ized)?|paralysed|paralyzed|disabled|be?emaar|bimar)\\b`, "gi")],
];
const NEGATED = /\b(?:not|never|no|haven't|hasn't|didn't|don't|isn't|nahi)\s*$/i;
const SAFETY = /\b(?:beats?|beaten|beating|abus(?:e|ed|es|ive)|hurts? me|unsafe|violen(?:ce|t)|forced marriage|forced to marry|harass(?:ed|ment)?|suicide|kill myself|end my life)\b/i;

const WANTS: [Triage["wants"][number], RegExp][] = [
  ["support", /\b(?:fees?|afford|stipend|support|help|madad|money|financial|back to school)\b/i],
  ["scholarships", /\b(?:scholarships?|grants?|qualify|eligible|wazifa|funding|laptop|award)\b/i],
  ["job", /\b(?:jobs?|internships?|employment|naukri|earn)\b/i],
  ["career", /\b(?:career|become|doctor|engineer|css|after matric|which subjects?)\b/i],
  ["complaint", /\b(?:complain(?:t|ts|ing)?|shikayat|report (?:my|a|the) (?:school|teacher)|review my school)\b/i],
  ["quiz", /\b(?:quiz|practice|test me|revise|revision)\b/i],
];

const GREETING = /^\s*(?:hi+|hello|hey|salaam?|salam|assalam[\w\s]*|aoa|good (?:morning|evening|afternoon)|how are you|kaise ho|kese ho|kya hal hai|السلام[\s\S]*|سلام|ہیلو|آپ کیسے ہیں|کیسے ہو)[\s!.?,]*$/i;
/** True for a message that is only a greeting, so the answer can say hello and point back to school matters. */
export const isGreeting = (text: string) => text.trim().length <= 60 && GREETING.test(text.trim());
/** Urdu script in the message means the answer comes back in Urdu. */
export const writesUrdu = (text: string) => /[\u0600-\u06FF]/.test(text);
const ur = (text: string) => URDU[text] ?? text;

export function triage(text: string): Triage {
  const reasons = new Set<HardshipReason>();
  const sensitive: string[] = [];
  for (const [reason, pattern] of PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      if (NEGATED.test(text.slice(0, match.index))) continue;
      reasons.add(reason);
      sensitive.push(match[0].trim());
    }
  }
  const classMatch = /\b(\d{1,2})(?:st|nd|rd|th)?[ -]*(?:class|grade)\b|\b(?:class|grade|jamaat)[ -]*(\d{1,2})\b/i.exec(text);
  const statedClass = classMatch ? Number(classMatch[1] ?? classMatch[2]) : undefined;
  // "lost his job" is a hardship, not a request for work.
  let rest = text;
  for (const phrase of sensitive) rest = rest.replace(phrase, " ");
  const wants = WANTS.filter(([, p]) => p.test(rest)).map(([w]) => w);
  const list = [...reasons];
  const safety = SAFETY.test(text);
  const urgent = safety || list.some((r) => REASONS[r].tier === "Tier 1");
  return {
    reasons: list, wants, statedClass, sensitive, safety,
    urgency: urgent ? "Urgent" : list.length ? "Raised" : "Routine",
  };
}

/** Replaces sensitive phrases with the hardship tag, and hides ID and phone numbers. */
export function maskRequest(text: string, sensitive: string[], tag: string) {
  let out = text;
  for (const phrase of [...sensitive].sort((a, b) => b.length - a.length)) out = out.split(phrase).join(`[${tag}]`);
  return out
    .replace(/\b\d{5}-?\d{7}-?\d\b/g, "[ID hidden]")
    .replace(/(?:\+92|\b0)3\d{2}[- ]?\d{7}\b/g, "[number hidden]");
}

/**
 * Joins the fixed rules with what the language model read. Either one can raise a reason, a wish or a safety alarm;
 * nothing the model says can remove what the rules found, so the model can only make the check more careful.
 */
export function mergeReading(rules: Triage, reading?: ModelReading): Triage {
  if (!reading) return rules;
  const reasons = [...new Set([...rules.reasons, ...reading.reasons])];
  const safety = rules.safety || reading.safety;
  const urgent = safety || reasons.some((r) => REASONS[r].tier === "Tier 1");
  return {
    reasons,
    wants: [...new Set([...rules.wants, ...reading.wants])],
    statedClass: rules.statedClass ?? reading.statedClass,
    sensitive: [...new Set([...rules.sensitive, ...reading.sensitive])],
    safety,
    urgency: urgent ? "Urgent" : reasons.length ? "Raised" : "Routine",
  };
}

const line = (text: string, tone: TraceLine["tone"] = "info"): TraceLine => ({ text, tone });

export interface AgentContext {
  student: Student;
  cases: SupportCase[];
  need: HardshipReason[];
  now: number;
  /** Published class marks, so class tests count towards the strengths profile. */
  marks?: Mark[];
  /** Jobs that are closed or already applied for. The companion leaves them out. */
  skip?: string[];
}

const ACTIVE = isLive;

function draftCase(ctx: AgentContext, programme: Programme, reasons: HardshipReason[], urgent: boolean, raisedBy: string): SupportCase {
  const { student, now, cases } = ctx;
  const n = 2045 + cases.filter((c) => c.studentId).length;
  const id = `case-${student.id}-${n}`;
  const reason = reasons[0];
  const hardship = programme.kind === "aid";
  return {
    id, ticket: `FV-LHR-${n}`, kind: hardship ? "hardship" : "application",
    programmeId: programme.id, programmeTitle: programme.title, studentId: student.id,
    maskedName: maskName(student.name), classLabel: `Class ${student.classLevel}`, area: "Lahore district",
    tag: hardship ? `HT-${shortCode(id)}` : "No sensitive data",
    tier: hardship && reason ? REASONS[reason].tier : "Merit",
    sealed: hardship && reason ? reasons.map((r) => REASONS[r].label).join(". ") : undefined,
    revealed: false, tuition: programme.tuition, stipend: programme.stipend, status: "review",
    createdAt: now, dueAt: now + (urgent ? 24 : 72) * HOUR,
    events: [
      { at: now, text: `Request sent by ${raisedBy}`, actor: raisedBy === "guardian" ? "Guardian" : "Student" },
      { at: now, text: "Draft filled from the Verified CV and sent to a human reviewer", actor: "Workflow agent" },
    ],
  };
}

const ruleSummary = (m: MatchResult): TraceLine => {
  if (m.eligible) return line(`${m.programme.title}: ${m.results.length} of ${m.results.length} rules passed`, "good");
  const miss = m.results.find((r) => !r.pass)!;
  return line(
    miss.field === "need"
      ? `${m.programme.title}: only for a support need the student has not shared`
      : `${m.programme.title}: needs ${miss.label.toLowerCase()} ${miss.needed}, record shows ${miss.actual}`,
  );
};

function verifiedLine(student: Student): TraceLine {
  const ok = student.records.filter((r) => verifyRecord(signRecord(r))).length;
  return line(`Checked ${ok} of ${student.records.length} signatures on the Verified CV`, ok === student.records.length ? "good" : "warn");
}

function workflowLines(c: SupportCase): TraceLine[] {
  return [
    line("Filled name, class, school, results and attendance from the Verified CV", "good"),
    line(c.kind === "hardship" ? `Opened field verification ticket ${c.ticket}` : `Opened application ${c.ticket}`, "good"),
    line("Money decisions are never automatic. Sent to the human reviewer queue", "warn"),
  ];
}

export interface AskInput {
  text: string;
  /** Set by the support form, where the reason is picked from a list. */
  reason?: HardshipReason;
  raisedBy?: "student" | "guardian";
  /** What the language model read from the masked message, when it answered. */
  reading?: ModelReading;
  /** True when the model was asked, so the trace can say it did not answer. */
  modelTried?: boolean;
}

export function buildAskRun(input: AskInput, ctx: AgentContext): AgentRun {
  const { student, now } = ctx;
  const rules = triage(input.text);
  const found = mergeReading(rules, input.reading);
  const adult = ageAt(student.dateOfBirth, now) >= 18;
  let reasons = [...new Set(input.reason ? [input.reason, ...found.reasons] : found.reasons)];
  // An adult with a job is not a child in work.
  if (adult) reasons = reasons.filter((r) => r !== "child-labour");
  const urgent = found.safety || reasons.some((r) => REASONS[r].tier === "Tier 1");
  const id = `run-${now}`;
  const open = ctx.cases.filter((c) => c.studentId === student.id && ACTIVE(c));
  const applied = new Set(open.map((c) => c.programmeId));
  const existing = reasons.length ? open.find((c) => c.kind === "hardship") : undefined;

  const matched = matchAll(factsFor(student, now, reasons, ctx.marks)).filter((m) => !ctx.skip?.includes(m.programme.id));
  const aid = matched.find((m) => m.eligible && m.programme.kind === "aid" && reasons.length > 0);
  const newCase = aid && !existing ? draftCase(ctx, aid.programme, reasons, urgent, input.raisedBy ?? "student") : undefined;
  const tag = newCase?.tag ?? existing?.tag ?? `HT-${shortCode(id)}`;
  const request = maskRequest(input.text, found.sensitive, tag);

  const lookingUp = reasons.length > 0 || (!found.wants.includes("complaint") && found.wants.some((w) => w !== "career" && w !== "quiz" && w !== "complaint"));
  const matches = matched.filter((m) => m.eligible && m.programme.kind !== "aid" && !applied.has(m.programme.id));
  const near = matched.filter((m) => m.failed === 1 && m.programme.kind !== "aid" && m.results.some((r) => !r.pass && (r.field === "strength" || r.field === "age")));

  const triageLines: TraceLine[] = [line(`Read the request: “${request}”`)];
  if (input.reading) {
    const summary = maskRequest(input.reading.summary, found.sensitive, tag);
    triageLines.push(line(`Language model read it in ${input.reading.language}${summary ? `: ${summary}` : ""}`, "good"));
    const extra = input.reading.reasons.filter((r) => !rules.reasons.includes(r));
    if (extra.length) triageLines.push(line("The model found a private reason the fixed rules missed. It is sealed the same way", "mask"));
    if (input.reading.safety && !rules.safety) triageLines.push(line("The model saw a possible danger the fixed rules missed", "warn"));
  } else if (input.modelTried) {
    triageLines.push(line("The language model did not answer, so the fixed rules read it alone", "warn"));
  }
  if (found.statedClass !== undefined) {
    triageLines.push(
      found.statedClass === student.classLevel
        ? line(`Class ${found.statedClass} matches the verified school record`, "good")
        : line(`Request says class ${found.statedClass}, verified record says class ${student.classLevel}. Using the record`, "warn"),
    );
  }
  if (reasons.length) {
    triageLines.push(line(`Hardship reason sealed under tag ${tag}`, "mask"));
    triageLines.push(line(`School and donors will see only “Support ${newCase?.tier ?? existing?.tier ?? "need"}”`, "mask"));
  } else {
    triageLines.push(line("No sensitive details found to hide"));
  }
  if (found.safety) triageLines.push(line("Possible danger. Showing emergency contacts first", "warn"));

  const stages: AgentStage[] = [
    {
      id: "triage", name: "Triage agent", lines: triageLines,
      outcome: urgent ? "Urgent, 24-hour review" : reasons.length ? "Raised priority" : "Routine request",
    },
    lookingUp
      ? {
          id: "matching", name: "Eligibility and matching agent",
          lines: [verifiedLine(student), ...matched.map(ruleSummary)],
          outcome: `${matched.filter((m) => m.eligible).length} of ${matched.length} programmes match`,
        }
      : { id: "matching", name: "Eligibility and matching agent", lines: [line("No programme search needed for this request")], outcome: "Skipped" },
    newCase
      ? { id: "workflow", name: "Workflow and escalation agent", lines: workflowLines(newCase), outcome: "With a human reviewer", escalated: true }
      : existing
        ? { id: "workflow", name: "Workflow and escalation agent", lines: [line(`Found open ticket ${existing.ticket}, so no second one was made`, "warn")], outcome: "Linked to open ticket", escalated: true }
        : {
            id: "workflow", name: "Workflow and escalation agent",
            lines: [line(lookingUp && matches.length ? "Applications are ready to fill from the Verified CV. Nothing is sent until the student taps apply" : "Nothing to send")],
            outcome: lookingUp && matches.length ? "Waiting for the student" : "No action taken",
          },
  ];

  // Every answer has an English and an Urdu version. The screen shows the one that fits the app language and the message.
  let reply: string;
  let replyUr: string;
  let suggestView: AgentRun["suggestView"];
  const nothingAsked = !reasons.length && !found.wants.length;
  if (found.safety) {
    reply = "Your safety comes first. If you are in danger, call Rescue 1122 now. For child protection in Punjab, call 1121. An adult you trust can call for you.";
    replyUr = "آپ کی حفاظت سب سے پہلے ہے۔ اگر آپ خطرے میں ہیں تو ابھی ریسکیو 1122 پر کال کریں۔ پنجاب میں بچوں کے تحفظ کے لیے 1121 پر کال کریں۔ کوئی بھروسے والا بڑا آپ کی طرف سے بھی کال کر سکتا ہے۔";
  } else if (newCase) {
    const hours = urgent ? 24 : 72;
    reply = `I'm sorry you're dealing with this. Your request for the ${newCase.programmeTitle} is with a human reviewer, who should answer within ${hours} hours. Your reason stays private.`;
    replyUr = `مجھے افسوس ہے کہ آپ اس مشکل میں ہیں۔ ${ur(newCase.programmeTitle)} کے لیے آپ کی درخواست ایک انسانی جائزہ کار کے پاس ہے، جو ${hours} گھنٹوں میں جواب دے گا۔ آپ کی وجہ نجی رہے گی۔`;
  } else if (existing) {
    reply = `Your request ${existing.ticket} is already open, so I linked this message to it. You don't need to apply again.`;
    replyUr = `آپ کی درخواست ${existing.ticket} پہلے سے کھلی ہے، اس لیے یہ پیغام اسی سے جوڑ دیا گیا ہے۔ دوبارہ درخواست دینے کی ضرورت نہیں۔`;
  } else if (reasons.length) {
    reply = "Your record doesn't fit an aid programme, but a person can still look. Please send the form in Support.";
    replyUr = "آپ کا ریکارڈ کسی امدادی پروگرام پر پورا نہیں اترتا، لیکن ایک شخص پھر بھی دیکھ سکتا ہے۔ براہِ کرم سپورٹ میں فارم بھیجیں۔";
    suggestView = "support";
  } else if (nothingAsked && (input.reading?.topic === "greeting" || (!input.reading && isGreeting(input.text)))) {
    reply = "Hello! I'm here to help with your studies, scholarships, admissions and career. What would you like help with today?";
    replyUr = "السلام علیکم! میں آپ کی پڑھائی، وظائف، داخلوں اور کیریئر میں مدد کے لیے حاضر ہوں۔ آج آپ کو کس چیز میں مدد چاہیے؟";
  } else if (nothingAsked && input.reading?.topic === "other") {
    reply = "I can only help with studies, scholarships, admissions, careers and using EduEase. Ask me about one of those.";
    replyUr = "میں صرف پڑھائی، وظائف، داخلوں، کیریئر اور EduEase کے استعمال میں مدد کر سکتا ہوں۔ ان میں سے کسی کے بارے میں پوچھیں۔";
  } else if (lookingUp && matches.length) {
    const n = matches.length;
    suggestView = "programmes";
    reply = `You qualify for ${n} ${n === 1 ? "programme" : "programmes"} right now. Tap apply and I'll fill the form from your Verified CV.`;
    replyUr = `آپ ابھی ${n} ${n === 1 ? "پروگرام" : "پروگراموں"} کے اہل ہیں۔ اپلائی دبائیں، فارم آپ کے تصدیق شدہ سی وی سے خود بھر جائے گا۔`;
  } else if (lookingUp) {
    if (found.wants.includes("job") && !adult) {
      reply = "Verified jobs open at 18. If your family needs income now, tell me what happened and I can ask for a household stipend.";
      replyUr = "تصدیق شدہ نوکریاں 18 سال کی عمر میں کھلتی ہیں۔ اگر آپ کے گھر کو ابھی آمدنی چاہیے تو بتائیں کیا ہوا، گھریلو وظیفے کی درخواست بھیجی جا سکتی ہے۔";
    } else if (applied.size) {
      reply = "You have applied for everything you qualify for today. New matches will pop up as your strengths grow.";
      replyUr = "آپ آج ہر اُس پروگرام کے لیے درخواست دے چکے ہیں جس کے آپ اہل ہیں۔ آپ کی خوبیاں بڑھنے پر نئے مواقع خود سامنے آئیں گے۔";
    } else {
      reply = "Nothing fits today. The closest options are below, with what each one still needs.";
      replyUr = "آج کوئی پروگرام پورا نہیں اترتا۔ قریب ترین مواقع نیچے ہیں، ساتھ لکھا ہے کہ ہر ایک کے لیے ابھی کیا چاہیے۔";
    }
  } else if (found.wants.length) {
    suggestView = found.wants.includes("complaint") ? "school" : "pathways";
    if (found.wants.includes("complaint")) {
      reply = "You can send a complaint in School. It is tracked until you say it is solved, and safety problems go past the school to the district officer.";
      replyUr = "آپ اسکول والے حصے میں شکایت بھیج سکتے ہیں۔ جب تک آپ نہ کہیں کہ مسئلہ حل ہو گیا، اس پر نظر رکھی جاتی ہے، اور حفاظت کے مسائل اسکول سے آگے ضلعی افسر تک جاتے ہیں۔";
    } else if (found.wants.includes("quiz")) {
      reply = "The quizzes are in Pathways. Each right answer adds Merit Points.";
      replyUr = "کوئز پاتھ ویز میں ہیں۔ ہر درست جواب پر میرٹ پوائنٹس ملتے ہیں۔";
    } else {
      reply = "The career map in Pathways shows each step, the subjects you need and other routes.";
      replyUr = "پاتھ ویز میں کیریئر کا نقشہ ہر قدم، ضروری مضامین اور دوسرے راستے دکھاتا ہے۔";
    }
  } else {
    reply = "I'm not sure what you need yet. Tell me your class and what is hard right now, or ask me to find scholarships.";
    replyUr = "مجھے ابھی واضح نہیں کہ آپ کو کیا چاہیے۔ اپنی کلاس اور اس وقت کی مشکل بتائیں، یا مجھ سے وظائف ڈھونڈنے کو کہیں۔";
  }

  return {
    id, mode: "ask", request, studentId: student.id, stages, cursor: 0, committed: false, newCase,
    existingCaseId: existing?.id, reply, replyUr, wroteUrdu: writesUrdu(input.text) || /urdu/i.test(input.reading?.language ?? ""), safety: found.safety, suggestView,
    matches: lookingUp ? matches.map((m) => m.programme.id) : [],
    nearMisses: lookingUp ? near.map((m) => m.programme.id) : [],
  };
}

export function buildApplyRun(programmeId: string, ctx: AgentContext): AgentRun | undefined {
  const { student, now, need, cases } = ctx;
  const programme = programmeById(programmeId);
  if (!programme) return undefined;
  if (cases.some((c) => c.studentId === student.id && c.programmeId === programmeId && ACTIVE(c))) return undefined;
  const match = matchProgramme(programme, factsFor(student, now, need, ctx.marks));
  if (!match.eligible) return undefined;
  const newCase = draftCase(ctx, programme, programme.kind === "aid" ? need : [], false, "student");
  return {
    id: `run-${now}`, mode: "apply", request: `Apply for ${programme.title}`, studentId: student.id,
    cursor: 0, committed: false, newCase, matches: [], nearMisses: [], safety: false,
    reply: `Your application for the ${programme.title} is with a human reviewer. You didn't have to fill in a single field.`,
    replyUr: `${ur(programme.title)} کے لیے آپ کی درخواست ایک انسانی جائزہ کار کے پاس ہے۔ آپ کو ایک بھی خانہ نہیں بھرنا پڑا۔`,
    stages: [
      {
        id: "triage", name: "Triage agent", outcome: "Routine request",
        lines: [
          line(`One-tap application for ${programme.title}`),
          programme.kind === "aid"
            ? line(`Hardship reason stays sealed under tag ${newCase.tag}`, "mask")
            : line("This programme doesn't ask about hardship, so none is shared", "mask"),
        ],
      },
      {
        id: "matching", name: "Eligibility and matching agent", outcome: `${match.results.length} of ${match.results.length} rules passed`,
        lines: [
          verifiedLine(student),
          ...match.results.map((r) => line(`${r.label}: ${r.actual} (needs ${r.needed})`, "good")),
        ],
      },
      { id: "workflow", name: "Workflow and escalation agent", outcome: "With a human reviewer", escalated: true, lines: workflowLines(newCase) },
    ],
  };
}

export const traceLength = (run: AgentRun) => run.stages.reduce((n, s) => n + s.lines.length, 0);
export const runDone = (run: AgentRun) => run.cursor >= traceLength(run);
