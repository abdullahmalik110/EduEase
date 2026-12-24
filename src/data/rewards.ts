import { DAY, HOUR } from "@/lib/format";
import type { BoardBand, PointRuleId, PointRules, Reward, RewardOrder } from "@/lib/types";

/**
 * One point is worth one rupee, so points are kept scarce: a little for coming to school, and most of it for marks.
 * An officer can change the amounts, and only later entries use the new ones.
 */
export const POINT_RULES: Record<PointRuleId, { label: string; how: string; group: "Class" | "Tests" | "Quizzes" | "Year"; points: number }> = {
  onTime: { label: "A day at school, on time", how: "When the register is saved", group: "Class", points: 1 },
  unitClasses: { label: "Every class of a unit attended", how: "Your teacher confirms", group: "Class", points: 1 },
  unitDone: { label: "A unit finished", how: "Your teacher confirms", group: "Class", points: 2 },
  month: { label: "A full month with no absence", how: "Your teacher gives it", group: "Class", points: 10 },
  test70: { label: "70% to 79%", how: "When marks are published", group: "Tests", points: 5 },
  test80: { label: "80% to 89%", how: "When marks are published", group: "Tests", points: 15 },
  test90: { label: "90% or more", how: "When marks are published", group: "Tests", points: 30 },
  quizRight: { label: "Each right answer", how: "Best try counts once", group: "Quizzes", points: 2 },
  quizBonus: { label: "Four or five right out of five", how: "Added to the answers", group: "Quizzes", points: 5 },
  certificate: { label: "A certificate or competition prize", how: "Your teacher gives it", group: "Year", points: 50 },
  year80: { label: "Yearly result, 80% to 89%", how: "In classes with no board exam", group: "Year", points: 500 },
  year90: { label: "Yearly result, 90% or more", how: "In classes with no board exam", group: "Year", points: 1500 },
  first: { label: "First in the school", how: "Your teacher gives it, once a year", group: "Year", points: 250 },
  second: { label: "Second in the school", how: "Your teacher gives it, once a year", group: "Year", points: 200 },
};

export const defaultRules = () => Object.fromEntries(Object.entries(POINT_RULES).map(([id, r]) => [id, r.points])) as PointRules;

/** What a teacher can give by hand. */
export const TEACHER_AWARDS = ["month", "certificate", "first", "second"] as const;

/** Classes that end in a board exam. */
export const BOARD_CLASSES = [9, 10, 11, 12] as const;
/**
 * Points for a board result, lowest band first. This is what puts the bicycle, laptop and bike in reach:
 * four good board results are enough. An officer sets both the marks and the points of each band.
 */
export const defaultBands = (): BoardBand[] => [
  { from: 70, points: 2500 },
  { from: 80, points: 10_000 },
  { from: 90, points: 30_000 },
  { from: 95, points: 40_000 },
];
export const boardPoints = (bands: BoardBand[], percent: number) => bands.reduce((points, b) => (percent >= b.from ? b.points : points), 0);

/** Only whole tests count, so a two-mark check in class cannot farm points. */
export const MIN_TEST_TOTAL = 20;

export function testRule(percent: number): PointRuleId | undefined {
  return percent >= 90 ? "test90" : percent >= 80 ? "test80" : percent >= 70 ? "test70" : undefined;
}

/** From this price up, an officer decides. */
export const OFFICER_FROM = 2000;

export const seedRewards = (): Reward[] => [
  { id: "gift", tier: "small", title: "Pens pack", detail: "Pens, pencils and a marker", cost: 200, stock: 400, limit: "many", open: true },
  { id: "stationery", tier: "small", title: "Stationery set", detail: "Notebooks, geometry box and pens", cost: 500, stock: 260, limit: "many", open: true },
  { id: "books", tier: "small", title: "Books voucher", detail: "For course books or story books", cost: 1000, stock: 150, limit: "many", open: true },
  { id: "bag", tier: "small", title: "School bag", detail: "Strong, water resistant, 25 litres", cost: 2000, stock: 120, limit: "once", open: true },
  { id: "fee", tier: "fees", title: "One month's school fee", detail: "Paid straight to your school", cost: 2500, stock: 59, limit: "month", minAverage: 75, open: true },
  { id: "exam", tier: "fees", title: "Board exam fee", detail: "One yearly registration", cost: 3000, stock: 80, limit: "once", open: true },
  { id: "bicycle", tier: "big", title: "Bicycle", detail: "For the ride to school", cost: 30_000, stock: 25, limit: "once", specs: ["26 inch wheels, steel frame", "Front and back brakes, lights and lock", "Helmet included"], open: true },
  { id: "laptop", tier: "big", title: "Laptop", detail: "For college, coding and online classes", cost: 120_000, stock: 9, limit: "once", minClass: 9, minAverage: 75, specs: ["14 inch full HD screen", "Intel Core i3 or AMD Ryzen 3", "8 GB memory, 256 GB SSD", "One year warranty"], open: true },
  { id: "ebike", tier: "big", title: "Electric bike", detail: "The highest reward", cost: 150_000, stock: 3, limit: "once", minAge: 18, minAverage: 75, specs: ["About 70 km on one charge", "Top speed 50 km/h", "Charges at home in 6 hours", "Helmet included, driving licence needed"], open: true },
];

/** Requests from other invented students, so the officer's queue is not empty. */
export function seedOrders(now: number): RewardOrder[] {
  const make = (n: number, rewardId: string, title: string, cost: number, maskedName: string, classLabel: string, average: number, openedHours: number, dueHours: number): RewardOrder => ({
    id: `RW-${700 + n}`, rewardId, title, cost, maskedName, classLabel, average, status: "review", at: now - openedHours * HOUR, dueAt: now + dueHours * HOUR,
    events: [{ at: now - openedHours * HOUR, actor: "Student", text: "Asked for this reward. Points held" }],
  });
  return [
    make(1, "fee", "One month's school fee", 2500, "A••••• H.", "Class 8", 84, 20, 28),
    make(2, "laptop", "Laptop", 120_000, "S••••• N.", "Class 12", 91, 2 * DAY / HOUR, 50),
  ];
}
