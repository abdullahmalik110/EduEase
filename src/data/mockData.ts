import { appendBlock, shortCode } from "@/lib/crypto";
import { DAY, HOUR, yearsBefore } from "@/lib/format";
import type {
  Cohort, FundingBlock, HardshipReason, Programme, Reward, SchoolTask, Student, StudentId, SupportCase,
} from "@/lib/types";

/** Everything here is invented. No real child, school, foundation or award is described. */

const BOARD = "BISE Lahore";
const EDUEASE = "EduEase Learning";

export function seedStudents(now: number): Record<StudentId, Student> {
  const ago = (days: number, hours = 0) => now - days * DAY - hours * HOUR;
  return {
    hamza: {
      id: "hamza",
      name: "Hamza Tariq",
      mrzName: "TARIQ<<HAMZA",
      nationalId: "3520248192031",
      dateOfBirth: yearsBefore(now, 15, 3),
      classLevel: 9,
      classLabel: "Class 9, Science with Biology",
      school: "Govt. Boys High School, Township",
      schoolId: "township",
      district: "Lahore",
      incomeMonthly: 34_000,
      attendance: 93,
      sciencePercent: 82,
      guardian: { name: "Sadia Tariq", relation: "Mother", phoneMasked: "0301 ••• ••42" },
      cohortId: "LHR-09-10",
      goalId: "health",
      stopId: "sci-bio",
      records: [
        { id: "HZ-01", subject: "Hamza Tariq", kind: "exam", title: "Class 9, first term", issuer: "Govt. Boys High School, Township", result: "462 of 550", percent: 84, issuedAt: ago(38) },
        { id: "HZ-02", subject: "Hamza Tariq", kind: "exam", title: "Class 8 annual result", issuer: "School Education Department", result: "405 of 500", percent: 81, issuedAt: ago(236) },
        { id: "HZ-03", subject: "Hamza Tariq", kind: "attendance", title: "Attendance this session", issuer: "Govt. Boys High School, Township", result: "93% present", issuedAt: ago(4) },
        { id: "HZ-04", subject: "Hamza Tariq", kind: "certificate", title: "District Science Fair, second place", issuer: "District Education Authority Lahore", result: "Low-cost water filter", issuedAt: ago(61) },
        { id: "HZ-05", subject: "Hamza Tariq", kind: "certificate", title: "Digital literacy, level 1", issuer: EDUEASE, result: "Completed", issuedAt: ago(97) },
      ],
      ledger: [
        { id: "HP-07", label: "November attendance", detail: "23 of 24 school days", kind: "attendance", points: 80, at: ago(4) },
        { id: "HP-06", label: "General science review quiz", detail: "7 of 7 correct", kind: "quiz", points: 140, at: ago(19) },
        { id: "HP-05", label: "Class 9 first term verified", detail: "84%, signed by school", kind: "grade", points: 250, at: ago(38) },
        { id: "HP-04", label: "October attendance", detail: "22 of 25 school days", kind: "attendance", points: 60, at: ago(44) },
        { id: "HP-03", label: "District Science Fair", detail: "Second place", kind: "certificate", points: 150, at: ago(61) },
        { id: "HP-02", label: "Digital literacy, level 1", detail: "Certificate added", kind: "certificate", points: 120, at: ago(97) },
        { id: "HP-01", label: "Class 8 annual result verified", detail: "81%, signed by department", kind: "grade", points: 400, at: ago(236) },
      ],
    },
    ayesha: {
      id: "ayesha",
      name: "Ayesha Siddiqui",
      mrzName: "SIDDIQUI<<AYESHA",
      nationalId: "3520177305142",
      dateOfBirth: yearsBefore(now, 18, 4),
      classLevel: 12,
      classLabel: "FSc Pre-Medical, second year",
      school: "Govt. Graduate College for Women, Samanabad",
      schoolId: "samanabad",
      district: "Lahore",
      incomeMonthly: 41_000,
      attendance: 91,
      sciencePercent: 86,
      guardian: { name: "Imran Siddiqui", relation: "Father", phoneMasked: "0333 ••• ••18" },
      cohortId: "LHR-11-12",
      goalId: "health",
      stopId: "premed",
      records: [
        { id: "AY-01", subject: "Ayesha Siddiqui", kind: "exam", title: "FSc Part I result", issuer: BOARD, result: "Grade A+", percent: 85, issuedAt: ago(74) },
        { id: "AY-02", subject: "Ayesha Siddiqui", kind: "exam", title: "Matric Science result", issuer: BOARD, result: "Grade A+", percent: 91, issuedAt: ago(502) },
        { id: "AY-03", subject: "Ayesha Siddiqui", kind: "attendance", title: "Attendance this session", issuer: "Govt. Graduate College for Women, Samanabad", result: "91% present", issuedAt: ago(5) },
        { id: "AY-04", subject: "Ayesha Siddiqui", kind: "certificate", title: "Inter-college Urdu debate, finalist", issuer: "Higher Education Department", result: "Finalist", issuedAt: ago(120) },
        { id: "AY-05", subject: "Ayesha Siddiqui", kind: "certificate", title: "Volunteer tutor, 60 hours", issuer: "Samanabad Community Library", result: "60 hours", issuedAt: ago(152) },
      ],
      ledger: [
        { id: "AP-08", label: "November attendance", detail: "22 of 24 college days", kind: "attendance", points: 80, at: ago(5) },
        { id: "AP-07", label: "Chemistry review quiz", detail: "6 of 7 correct", kind: "quiz", points: 120, at: ago(16) },
        { id: "AP-06", label: "October attendance", detail: "24 of 25 college days", kind: "attendance", points: 90, at: ago(45) },
        { id: "AP-05", label: "FSc Part I verified", detail: "85%, signed by board", kind: "grade", points: 500, at: ago(74) },
        { id: "AP-04", label: "Inter-college Urdu debate", detail: "Finalist", kind: "certificate", points: 180, at: ago(120) },
        { id: "AP-03", label: "Volunteer tutoring", detail: "60 hours", kind: "certificate", points: 200, at: ago(152) },
        { id: "AP-02", label: "English review quiz", detail: "Full marks", kind: "quiz", points: 130, at: ago(170) },
        { id: "AP-01", label: "Matric result verified", detail: "91%, signed by board", kind: "grade", points: 600, at: ago(502) },
      ],
    },
  };
}

export const REWARDS: Reward[] = [
  { id: "books", title: "Books and stationery voucher", detail: "Worth PKR 5,000 at the school shop", cost: 1000 },
  { id: "exam", title: "Board exam fee waiver", detail: "One annual exam registration", cost: 1500 },
  { id: "camp", title: "Summer science camp seat", detail: "Two weeks, travel included", cost: 2500 },
];

export const PROGRAMMES: Programme[] = [
  {
    id: "fee-shield", title: "Guardian Loss Fee Shield", provider: "Punjab School Support Programme", kind: "aid",
    award: "PKR 11,500 a month", awardNote: "PKR 3,500 school fees and PKR 8,000 for the household",
    summary: "Keeps a child in class after a parent dies, falls seriously ill or loses work.",
    closesInDays: 30, priority: 100, highStakes: true, tuition: 3500, stipend: 8000,
    rules: [
      { field: "need", op: "includes", value: ["guardian-loss", "income-shock", "illness"] },
      { field: "classLevel", op: "between", value: [1, 12] },
      { field: "income", op: "max", value: 50_000 },
    ],
  },
  {
    id: "return-to-school", title: "Workshop to Classroom Stipend", provider: "Punjab School Support Programme", kind: "aid",
    award: "PKR 15,500 a month", awardNote: "PKR 3,500 school fees and PKR 12,000 to replace a child's wage",
    summary: "Replaces what a working child earns, so the family can send them back to school.",
    closesInDays: 30, priority: 110, highStakes: true, tuition: 3500, stipend: 12_000,
    rules: [
      { field: "need", op: "includes", value: ["child-labour"] },
      { field: "age", op: "between", value: [5, 17] },
      { field: "income", op: "max", value: 50_000 },
    ],
  },
  {
    id: "district-merit", title: "District Merit Stipend", provider: "District Education Authority Lahore", kind: "scholarship",
    award: "PKR 2,500 a month", awardNote: "Paid for 12 months to the guardian's account",
    summary: "For steady students in government schools who attend and score well.",
    closesInDays: 12, priority: 70, highStakes: false, tuition: 0, stipend: 2500,
    rules: [
      { field: "classLevel", op: "between", value: [9, 10] },
      { field: "score", op: "min", value: 75 },
      { field: "attendance", op: "min", value: 85 },
      { field: "points", op: "min", value: 1000 },
    ],
  },
  {
    id: "stem-talent", title: "Young Scientist Award", provider: "Punjab Science Education Fund", kind: "scholarship",
    award: "PKR 40,000 once", awardNote: "Plus a mentor from a Lahore university lab",
    summary: "For science students who keep learning outside class. Quiz points count.",
    closesInDays: 21, priority: 80, highStakes: false, tuition: 0, stipend: 40_000,
    rules: [
      { field: "classLevel", op: "between", value: [9, 12] },
      { field: "science", op: "min", value: 75 },
      { field: "points", op: "min", value: 1250 },
    ],
  },
  {
    id: "undergrad-merit", title: "Undergraduate Merit Scholarship", provider: "Honhaar-style provincial scheme", kind: "scholarship",
    award: "Full tuition, 4 to 5 years", awardNote: "At a public university in Punjab",
    summary: "Covers degree tuition for high scorers from families on modest incomes.",
    closesInDays: 45, priority: 90, highStakes: true, tuition: 20_000, stipend: 0,
    rules: [
      { field: "classLevel", op: "min", value: 12 },
      { field: "score", op: "min", value: 80 },
      { field: "income", op: "max", value: 300_000 },
      { field: "points", op: "min", value: 1500 },
    ],
  },
  {
    id: "need-grant", title: "University Need-Based Grant", provider: "HEC-style national scheme", kind: "grant",
    award: "Tuition and PKR 6,000 a month", awardNote: "Renewed each year with passing grades",
    summary: "For students with a university place whose families cannot cover the cost.",
    closesInDays: 60, priority: 85, highStakes: true, tuition: 15_000, stipend: 6000,
    rules: [
      { field: "classLevel", op: "min", value: 12 },
      { field: "score", op: "min", value: 60 },
      { field: "income", op: "max", value: 45_000 },
    ],
  },
  {
    id: "library-job", title: "Digital Library Assistant", provider: "Punjab Public Libraries, verified employer", kind: "job",
    award: "PKR 24,000 a month", awardNote: "Part time, 20 hours a week in Lahore",
    summary: "Help visitors use computers and online learning. Hours fit around college.",
    closesInDays: 9, priority: 60, highStakes: false, tuition: 0, stipend: 24_000,
    rules: [
      { field: "age", op: "min", value: 18 },
      { field: "classLevel", op: "min", value: 12 },
      { field: "points", op: "min", value: 1000 },
    ],
  },
];

export const programmeById = (id: string) => PROGRAMMES.find((p) => p.id === id);

export const REASONS: Record<HardshipReason, { label: string; tier: "Tier 1" | "Tier 2" }> = {
  "guardian-loss": { label: "A parent or guardian has died", tier: "Tier 1" },
  "child-labour": { label: "The child is working instead of studying", tier: "Tier 1" },
  "income-shock": { label: "The family has lost its income", tier: "Tier 2" },
  illness: { label: "A parent is seriously ill", tier: "Tier 2" },
};

export function seedCases(now: number): SupportCase[] {
  const make = (
    n: number, programmeId: string, maskedName: string, classLabel: string, area: string,
    tier: SupportCase["tier"], openedHours: number, dueHours: number, sealed?: string,
  ): SupportCase => {
    const programme = programmeById(programmeId)!;
    const createdAt = now - openedHours * HOUR;
    return {
      id: `seed-${n}`, ticket: `FV-LHR-${2040 + n}`, kind: sealed ? "hardship" : "application",
      programmeId, programmeTitle: programme.title, maskedName, classLabel, area,
      tag: sealed ? `HT-${shortCode(`seed-${n}`)}` : "No sensitive data", tier, sealed, revealed: false,
      tuition: programme.tuition, stipend: programme.stipend, status: "review",
      createdAt, dueAt: now + dueHours * HOUR,
      events: [{ at: createdAt, text: "Sent to a human reviewer", actor: "Workflow agent" }],
    };
  };
  return [
    make(1, "return-to-school", "B••••• B.", "Class 6", "Shahdara", "Tier 1", 45, 2.6, REASONS["child-labour"].label),
    make(2, "fee-shield", "M••••• K.", "Class 7", "Baghbanpura", "Tier 1", 30, 17, REASONS["guardian-loss"].label),
    make(3, "fee-shield", "Z••••• A.", "Class 10", "Kot Lakhpat", "Tier 2", 20, 51, REASONS.illness.label),
    make(4, "district-merit", "N••••• F.", "Class 9", "Ichhra", "Merit", 26, 92),
  ];
}

export function seedSchoolTasks(now: number): SchoolTask[] {
  return [
    { id: "ST-311", kind: "grievance", title: "Fees asked of a sponsored student", detail: "A guardian says the school asked for PKR 1,200 already covered by a stipend.", school: "Iqra Model School, Shahdara", dueAt: now - 5.4 * HOUR, status: "open" },
    { id: "ST-318", kind: "verification", title: "New school wants to join", detail: "Registration certificate and head teacher details uploaded.", school: "Al-Noor Public School, Kot Lakhpat", dueAt: now + 7.2 * HOUR, status: "open" },
    { id: "ST-320", kind: "grievance", title: "Wrong marks on a report card", detail: "Class 8 mathematics entered as 34 instead of 84.", school: "Govt. Girls High School, Ichhra", dueAt: now + 33 * HOUR, status: "open" },
    { id: "ST-322", kind: "verification", title: "Yearly school re-check", detail: "Teacher list and attendance register due for review.", school: "Govt. Boys High School, Township", dueAt: now + 76 * HOUR, status: "open" },
  ];
}

const TERM_MONTHS = 6;
const shield = { tuitionPerTerm: 3500 * TERM_MONTHS, stipendPerTerm: 8000 * TERM_MONTHS };

export const seedCohorts = (): Cohort[] => [
  { id: "LHR-RTS", title: "Returning from work", area: "Lahore district", detail: "Ages 8 to 16, leaving workshops and domestic work", students: 14, funded: 6, averageScore: 58, tuitionPerTerm: 3500 * TERM_MONTHS, stipendPerTerm: 12_000 * TERM_MONTHS },
  { id: "LHR-09-10", title: "Classes 9 and 10", area: "Lahore district", detail: "Preparing for matric board exams", students: 23, funded: 15, averageScore: 76, ...shield },
  { id: "LHR-11-12", title: "Classes 11 and 12", area: "Lahore district", detail: "FSc and ICS students in public colleges", students: 11, funded: 7, averageScore: 81, ...shield },
  { id: "KSR-01-08", title: "Classes 1 to 8", area: "Kasur district", detail: "Primary and middle school children", students: 38, funded: 21, averageScore: 69, ...shield },
];

/** Cohorts smaller than this are hidden from foundations, so nobody can be picked out. */
export const MIN_COHORT = 5;

export const FOUNDATIONS = ["Roshan Kal Foundation", "Taleem Dost Trust", "Sutlej Industries CSR Fund"] as const;

export function seedFunding(now: number, cohorts: Cohort[]): FundingBlock[] {
  const gifts: [number, string, string, number][] = [
    [96, FOUNDATIONS[1], "KSR-01-08", 12],
    [81, FOUNDATIONS[0], "LHR-09-10", 15],
    [57, FOUNDATIONS[2], "LHR-RTS", 6],
    [33, FOUNDATIONS[0], "KSR-01-08", 9],
    [12, FOUNDATIONS[1], "LHR-11-12", 7],
  ];
  return gifts.reduce<FundingBlock[]>((chain, [days, foundation, cohortId, students]) => {
    const cohort = cohorts.find((c) => c.id === cohortId)!;
    return appendBlock(chain, {
      at: now - days * DAY, foundation, cohortId, students,
      tuition: cohort.tuitionPerTerm * students, stipend: cohort.stipendPerTerm * students,
    });
  }, []);
}

export const SUGGESTIONS = [
  "I am in 9th grade, lost my father, and need school fee support",
  "Find scholarships I qualify for",
  "Mere abbu ka inteqal ho gaya, fees nahi de sakte",
  "I work at a workshop but want to go back to school",
] as const;
