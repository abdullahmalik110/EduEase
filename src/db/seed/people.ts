import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo";
import { hashPassword } from "@/lib/password";
import type { DB } from "../index";
import { auditLog, consents, guardians, students, teachers, users, verificationRequests } from "../schema";
import type { Places } from "./places";

const DAY = 86_400_000;

export function seedPeople(db: DB, places: Places) {
  const passwordHash = hashPassword(DEMO_PASSWORD);
  const user = (email: string, name: string, role: "student" | "teacher" | "admin") =>
    db.insert(users).values({ email, name, role, passwordHash }).returning().get().id;
  const demo = Object.fromEntries(DEMO_ACCOUNTS.map((a) => [a.key, user(a.email, a.name, a.role)])) as Record<
    (typeof DEMO_ACCOUNTS)[number]["key"],
    number
  >;

  db.insert(teachers).values({ userId: demo.teacher, schoolId: places.sunrise, status: "approved" }).run();
  const newTeacherUser = user("new.teacher@demo.eduease.pk", "Farhan Baloch", "teacher");
  const newTeacher = db.insert(teachers).values({ userId: newTeacherUser, schoolId: places.hilltop }).returning().get();
  db.insert(verificationRequests)
    .values([
      { kind: "school", targetId: places.hilltop, requestedBy: newTeacherUser },
      { kind: "teacher", targetId: newTeacher.id, requestedBy: newTeacherUser },
    ])
    .run();
  const pendingActor = { actorId: newTeacherUser, actor: "Farhan Baloch (teacher)" };
  db.insert(auditLog)
    .values([
      { ...pendingActor, action: "school.registered", entity: "school", entityId: places.hilltop },
      { ...pendingActor, action: "teacher.registered", entity: "teacher", entityId: newTeacher.id },
    ])
    .run();

  const student = (
    userId: number,
    schoolId: number,
    classLevel: number,
    gender: "girl" | "boy",
    familyIncome: number | null,
    guardian: { name: string; relation: "mother" | "father"; phone: string },
  ) => {
    const s = db.insert(students).values({ userId, schoolId, classLevel, gender, familyIncome }).returning().get();
    const g = db.insert(guardians).values({ studentId: s.id, ...guardian }).returning().get();
    return { studentId: s.id, guardianId: g.id };
  };

  const ayesha = student(demo.student, places.sunrise, 6, "girl", 42_000, { name: "Nadia Khan", relation: "mother", phone: "0300-0000001" });
  db.insert(consents)
    .values({ ...ayesha, status: "granted", decidedAt: new Date(Date.now() - 30 * DAY), expiresAt: new Date(Date.now() - 25 * DAY) })
    .run();
  // Bilal has no consent and no income on record, to show what the app does then.
  const bilal = student(demo.student2, places.sunrise, 10, "boy", null, { name: "Tariq Ahmed", relation: "father", phone: "0300-0000002" });
  const zara = student(user("zara@demo.eduease.pk", "Zara Hussain", "student"), places.sunrise, 5, "girl", null, {
    name: "Rabia Hussain", relation: "mother", phone: "0300-0000003",
  });
  // At another school, so the demo teacher must not be able to see him.
  const omar = student(user("omar@demo.eduease.pk", "Omar Siddiqui", "student"), places.seaview, 9, "boy", null, {
    name: "Hina Siddiqui", relation: "mother", phone: "0300-0000004",
  });

  return { users: demo, ayesha: ayesha.studentId, bilal: bilal.studentId, zara: zara.studentId, omar: omar.studentId };
}
export type People = ReturnType<typeof seedPeople>;
