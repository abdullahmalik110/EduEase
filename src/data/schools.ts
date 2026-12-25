import { DAY, HOUR } from "@/lib/format";
import { FOUNDATIONS } from "./mockData";
import type {
  Account, AccountId, Complaint, ComplaintKind, Course, Homework, Mark, Notice, Presence, ProofClaim, School, SchoolAspect, SchoolId,
  SchoolReview, TeacherRating,
} from "@/lib/types";

/** Every school, teacher and classmate here is invented. */

const course = (id: string, subject: string, teacher: string, unit: string, unitsDone: number, unitsTotal: number): Course => ({
  id, subject, teacher: { id: `t-${id}`, name: teacher }, unit, unitsDone, unitsTotal,
});

export const SCHOOLS: Record<SchoolId, School> = {
  township: {
    id: "township", name: "Govt. Boys High School, Township", area: "Township, Lahore", className: "Class 9, Section A",
    head: "Rashid Mahmood", studentCount: 1140,
    staff: { id: "staff-township", name: "Naveed Akhtar", role: "Class teacher" },
    courses: [
      course("phy9", "Physics", "Asif Mehmood", "Work and energy", 4, 9),
      course("che9", "Chemistry", "Kamran Ali", "States of matter", 5, 13),
      course("bio9", "Biology", "Bilal Anwar", "Cells and tissues", 4, 9),
      course("mat9", "Mathematics", "Naveed Akhtar", "Coordinate geometry", 7, 13),
      course("eng9", "English", "Shahid Iqbal", "Essay writing", 6, 12),
      course("urd9", "Urdu", "Tahir Abbas", "Ghazal", 8, 14),
      course("isl9", "Islamiyat", "Usman Ghani", "Seerat", 4, 7),
    ],
    roster: [
      { id: "hamza", name: "Hamza Tariq" }, { id: "tw-02", name: "Abdul Rehman" }, { id: "tw-03", name: "Danish Raza" },
      { id: "tw-04", name: "Faizan Butt" }, { id: "tw-05", name: "Moiz Akram" }, { id: "tw-06", name: "Saad Yousaf" },
    ],
    periods: ["08:00", "08:45", "09:30", "10:45", "11:30", "12:15"],
    timetable: [
      ["mat9", "phy9", "eng9", "che9", "urd9", "isl9"], ["phy9", "mat9", "bio9", "eng9", "che9", "urd9"],
      ["che9", "eng9", "mat9", "bio9", "isl9", "phy9"], ["bio9", "mat9", "urd9", "phy9", "eng9", "che9"],
      ["mat9", "eng9", "isl9", "bio9", "urd9"], ["phy9", "che9", "mat9", "eng9"],
    ],
  },
  samanabad: {
    id: "samanabad", name: "Govt. Graduate College for Women, Samanabad", area: "Samanabad, Lahore", className: "FSc Pre-Medical, second year",
    head: "Saima Noreen", studentCount: 2360,
    staff: { id: "staff-samanabad", name: "Rabia Aslam", role: "Class tutor" },
    courses: [
      course("bio12", "Biology", "Rabia Aslam", "Inheritance", 8, 13),
      course("che12", "Chemistry", "Farah Naz", "Hydrocarbons", 9, 16),
      course("phy12", "Physics", "Hina Javed", "Electromagnetic induction", 4, 10),
      course("eng12", "English", "Sadaf Malik", "Prose and grammar", 7, 12),
      course("urd12", "Urdu", "Nasreen Akhtar", "Nazm", 6, 11),
      course("pak12", "Pakistan Studies", "Uzma Khalid", "Resources and economy", 5, 8),
    ],
    roster: [
      { id: "ayesha", name: "Ayesha Siddiqui" }, { id: "sm-02", name: "Fatima Zahra" }, { id: "sm-03", name: "Iqra Bashir" },
      { id: "sm-04", name: "Mahnoor Ali" }, { id: "sm-05", name: "Sana Waheed" }, { id: "sm-06", name: "Zainab Latif" },
    ],
    periods: ["08:30", "09:20", "10:10", "11:20", "12:10"],
    timetable: [
      ["bio12", "che12", "phy12", "eng12", "urd12"], ["che12", "bio12", "eng12", "phy12", "pak12"],
      ["phy12", "che12", "bio12", "urd12", "eng12"], ["bio12", "phy12", "che12", "eng12", "pak12"],
      ["che12", "bio12", "phy12", "urd12"], ["phy12", "bio12", "che12"],
    ],
  },
};

export const ACCOUNTS: Account[] = [
  { id: "hamza", portal: "student", name: "Hamza Tariq", role: "Student, class 9", schoolId: "township" },
  { id: "ayesha", portal: "student", name: "Ayesha Siddiqui", role: "Student, FSc second year", schoolId: "samanabad" },
  { id: "parent-hamza", portal: "guardian", name: "Sadia Tariq", role: "Mother of Hamza Tariq", schoolId: "township", childId: "hamza" },
  { id: "parent-ayesha", portal: "guardian", name: "Imran Siddiqui", role: "Father of Ayesha Siddiqui", schoolId: "samanabad", childId: "ayesha" },
  ...Object.values(SCHOOLS).map((s): Account => ({ id: s.staff.id, portal: "school", name: s.staff.name, role: `${s.staff.role}, ${s.area.split(",")[0]}`, schoolId: s.id })),
  ...Object.values(SCHOOLS).map((s): Account => ({ id: `head-${s.id}` as Account["id"], portal: "school", name: s.head, role: `Principal, ${s.area.split(",")[0]}`, schoolId: s.id })),
  { id: "gov-lahore", portal: "government", name: "Nadia Rehman", role: "District education officer", org: "District Education Office, Lahore" },
  { id: "gov-cases", portal: "government", name: "Imran Qureshi", role: "Case officer", org: "District Education Office, Lahore" },
  { id: "org-roshan", portal: "foundation", name: "Omar Siddique", role: "Roshan Kal Foundation", org: FOUNDATIONS[0] },
  { id: "org-taleem", portal: "foundation", name: "Hira Malik", role: "Taleem Dost Trust", org: FOUNDATIONS[1] },
  { id: "job-library", portal: "employer", name: "Kashif Raza", role: "Punjab Public Libraries", org: "Punjab Public Libraries", employerId: "library" },
  { id: "job-chenab", portal: "employer", name: "Maryam Iqbal", role: "Chenab Softworks", org: "Chenab Softworks", employerId: "chenab" },
];

export const accountById = (id: AccountId) => ACCOUNTS.find((a) => a.id === id)!;

/** Marks of the two demo students, in percent, for three tests in each course. */
const OWN: Record<string, [number, number, number]> = {
  phy9: [72, 80, 84], che9: [68, 76, 80], bio9: [80, 84, 88], mat9: [88, 84, 92], eng9: [72, 76, 72], urd9: [84, 80, 88], isl9: [92, 88, 92],
  bio12: [84, 88, 92], che12: [80, 84, 80], phy12: [76, 80, 84], eng12: [84, 88, 84], urd12: [88, 84, 92], pak12: [80, 88, 88],
};
const TESTS: [string, number][] = [["September test", 88], ["October test", 57], ["November test", 25]];

export function seedMarks(now: number): Mark[] {
  return Object.values(SCHOOLS).flatMap((school) =>
    school.roster.flatMap((person, p) =>
      school.courses.flatMap((c, i) =>
        TESTS.map(([title, days], t) => {
          const percent = p === 0 ? OWN[c.id]![t]! : 52 + ((p * 17 + i * 11 + t * 7) % 11) * 4;
          return { id: `${person.id}-${c.id}-${t}`, personId: person.id, courseId: c.id, title, got: percent / 4, of: 25, at: now - days * DAY };
        }),
      ),
    ),
  );
}

export function seedClaims(now: number): ProofClaim[] {
  return [
    { id: "PC-41", personId: "tw-02", title: "District spelling contest, third place", issuer: "Lahore Education Authority", at: now - 20 * HOUR, status: "waiting" },
    { id: "PC-42", personId: "sm-04", title: "First aid course", issuer: "Rescue 1122 training centre", at: now - 2 * DAY, status: "waiting" },
  ];
}

export const seedToday = (): Record<string, Presence> => ({ hamza: "present", ayesha: "present" });

export function seedHomework(now: number): Homework[] {
  const due = (days: number) => now + days * DAY;
  return [
    { id: "hw-1", schoolId: "township", courseId: "mat9", title: "Exercise 7.2, questions 1 to 6", dueAt: due(1) },
    { id: "hw-2", schoolId: "township", courseId: "phy9", title: "Numericals on kinetic energy", dueAt: due(2) },
    { id: "hw-3", schoolId: "township", courseId: "eng9", title: "Essay: A visit to the Lahore Museum", dueAt: due(4) },
    { id: "hw-4", schoolId: "samanabad", courseId: "bio12", title: "Practice crosses, set 3", dueAt: due(1) },
    { id: "hw-5", schoolId: "samanabad", courseId: "phy12", title: "Faraday's law numericals", dueAt: due(3) },
  ];
}

export function seedNotices(now: number): Notice[] {
  return [
    { id: "nt-1", schoolId: "township", title: "Parent and teacher meeting", body: "Saturday at 9:00 in the main hall. Please bring your guardian.", at: now - 1 * DAY },
    { id: "nt-2", schoolId: "township", title: "Board registration forms", body: "Check your name and date of birth with the office before the last date.", at: now - 5 * DAY },
    { id: "nt-3", schoolId: "samanabad", title: "MDCAT guidance session", body: "Thursday after the last period in room 12.", at: now - 2 * DAY },
  ];
}

export const ASPECTS: Record<SchoolAspect, string> = {
  teaching: "Teaching", safety: "Safety and respect", cleanliness: "Cleanliness", facilities: "Labs, library and grounds",
};

/** Ratings stay hidden until this many students have answered, so nobody can be worked out. */
export const MIN_REVIEWS = 5;

export function seedReviews(now: number): SchoolReview[] {
  const make = (schoolId: SchoolId, n: number, r: [number, number, number, number], comment: string): SchoolReview => ({
    id: `rv-${schoolId}-${n}`, schoolId, comment, at: now - (n * 6 + 3) * DAY,
    ratings: { teaching: r[0], safety: r[1], cleanliness: r[2], facilities: r[3] },
  });
  return [
    make("township", 1, [5, 4, 3, 4], "Science teachers explain with experiments. The lab needs more beakers."),
    make("township", 2, [4, 4, 2, 3], "The washrooms need cleaning twice a day."),
    make("township", 3, [4, 5, 3, 4], "Teachers stay after class if you ask for help."),
    make("township", 4, [4, 3, 3, 3], ""),
    make("township", 5, [5, 4, 4, 4], "The library is open during break now, which helps."),
    make("township", 6, [3, 4, 3, 2], "We need fans in the back rooms before summer."),
    make("samanabad", 1, [5, 5, 4, 4], "Very supportive teachers in biology."),
    make("samanabad", 2, [4, 4, 4, 3], "More computers in the library, please."),
    make("samanabad", 3, [5, 4, 3, 4], ""),
    make("samanabad", 4, [4, 5, 4, 4], "I feel safe on campus."),
    make("samanabad", 5, [4, 4, 3, 3], "The canteen is crowded at break."),
  ];
}

export function seedTeacherRatings(): TeacherRating[] {
  return Object.values(SCHOOLS).flatMap((s, k) =>
    s.courses.flatMap((c, i) =>
      Array.from({ length: 6 }, (_, n) => ({
        teacherId: c.teacher.id, clear: 3 + ((n + i + k) % 3), respectful: 3 + ((n * 2 + i) % 3),
      })),
    ),
  );
}

export const COMPLAINT_KINDS: Record<ComplaintKind, { label: string; hint: string; direct?: boolean }> = {
  teaching: { label: "Teaching or lessons", hint: "Classes missed, syllabus behind" },
  facilities: { label: "Building and facilities", hint: "Water, washrooms, fans, labs" },
  records: { label: "Marks or records", hint: "Wrong marks, name or attendance" },
  fees: { label: "Fees or funds", hint: "Extra charges, stipend trouble" },
  safety: { label: "Bullying or safety", hint: "Goes to the district officer", direct: true },
  conduct: { label: "How staff behave", hint: "Goes to the district officer", direct: true },
};

/** The urgency is worked out from the words, the same way as for a new complaint. */
export type ComplaintSeed = Omit<Complaint, "urgency" | "urgencyWhy" | "urgencyBy" | "evidence">;

export function seedComplaints(now: number): ComplaintSeed[] {
  return [
    {
      id: "CP-LHR-510", schoolId: "township", kind: "facilities", handler: "school", status: "sent", hideName: true, authorName: "A student",
      detail: "The fans in room 9 are off again and it gets too hot to write.", dueAt: now + 21 * HOUR,
      events: [{ at: now - 3 * HOUR, actor: "Student", text: "Complaint sent" }],
    },
    {
      id: "CP-LHR-509", schoolId: "township", kind: "facilities", handler: "school", status: "sent", hideName: true, authorName: "A student",
      detail: "Room 9 ke pankhe band hain.", dueAt: now + 21 * HOUR,
      events: [{ at: now - 26 * HOUR, actor: "Student", text: "Complaint sent" }],
    },
    {
      id: "CP-LHR-508", schoolId: "township", kind: "facilities", handler: "school", status: "sent", hideName: true, authorName: "A student",
      detail: "Two fans in room 9 have not worked since October.", dueAt: now + 21 * HOUR,
      events: [{ at: now - 51 * HOUR, actor: "Student", text: "Complaint sent" }],
    },
    {
      id: "CP-LHR-497", schoolId: "township", studentId: "hamza", kind: "facilities", handler: "school", status: "closed", hideName: false, authorName: "Hamza Tariq",
      detail: "The water cooler near the science block is broken.", dueAt: now - 9 * DAY,
      events: [
        { at: now - 13 * DAY, actor: "Student", text: "Complaint sent" },
        { at: now - 12 * DAY, actor: "School", text: "Started work" },
        { at: now - 10 * DAY, actor: "School", text: "The filter and tap were replaced this morning." },
        { at: now - 10 * DAY + 5 * HOUR, actor: "Student", text: "Confirmed as solved" },
      ],
    },
    {
      id: "CP-LHR-511", schoolId: "samanabad", kind: "teaching", handler: "school", status: "sent", hideName: true, authorName: "A student",
      detail: "The chemistry practical has been cancelled three weeks in a row.", dueAt: now + 40 * HOUR,
      events: [{ at: now - 32 * HOUR, actor: "Student", text: "Complaint sent" }],
    },
    {
      id: "CP-LHR-503", schoolId: "samanabad", kind: "fees", handler: "district", status: "sent", hideName: true, authorName: "A student",
      detail: "The office asks for a computer fee, but we have no computer class.", dueAt: now + 14 * HOUR,
      events: [
        { at: now - 6 * DAY, actor: "Student", text: "Complaint sent" },
        { at: now - 4 * DAY, actor: "School", text: "The fee is the same for every class." },
        { at: now - 10 * HOUR, actor: "Student", text: "Not solved. Sent to the district officer" },
      ],
    },
  ];
}
