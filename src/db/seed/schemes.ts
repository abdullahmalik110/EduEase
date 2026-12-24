import type { DB } from "../index";
import { eligibilityRules, schemes, type RuleField, type RuleOp, type RuleValue } from "../schema";

type Pair = [en: string, ur: string];
const l10n = ([en, ur]: Pair) => ({ en, ur });
/** Counted from today so the demo never opens with every scheme closed. */
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

type Rule = [field: RuleField, op: RuleOp, value: RuleValue, label: Pair];
const VERIFIED: Rule = ["schoolVerified", "eq", true, ["Your school is verified", "آپ کا اسکول تصدیق شدہ ہے"]];
const average = (n: number): Rule => ["average", "gte", n, [`Average of ${n}% or more in the latest checked results`, `تازہ جانچے ہوئے نتائج میں ${n}% یا زیادہ اوسط`]];
const fromClass = (n: number): Rule => ["classLevel", "gte", n, [`Class ${n} or above`, `جماعت ${n} یا اس سے اوپر`]];
const income = (n: number): Rule => {
  const amount = n.toLocaleString("en-PK");
  return ["familyIncome", "lte", n, [`Family income of Rs ${amount} a month or less`, `گھر کی ماہانہ آمدنی ${amount} روپے یا کم`]];
};

const SCHEMES: { code: string; kind: "scholarship" | "loan"; name: Pair; summary: Pair; terms: Pair; amount: number; days: number; rules: Rule[] }[] = [
  {
    code: "demo-merit", kind: "scholarship", amount: 12_000, days: 60,
    name: ["Demo Merit Scholarship", "نمونہ میرٹ وظیفہ"],
    summary: ["For students with strong results.", "اچھے نتائج والے طلبہ کے لیے۔"],
    terms: ["Paid once a year. You do not pay it back.", "سال میں ایک بار ملتا ہے۔ واپس نہیں کرنا ہوتا۔"],
    rules: [fromClass(6), average(75), VERIFIED],
  },
  {
    code: "demo-support", kind: "scholarship", amount: 18_000, days: 75,
    name: ["Demo School Support Grant", "نمونہ تعلیمی امداد"],
    summary: ["Helps families with books, uniform and travel.", "کتابوں، وردی اور سفر کے خرچ میں مدد۔"],
    terms: ["Paid once a year. You do not pay it back.", "سال میں ایک بار ملتی ہے۔ واپس نہیں کرنی ہوتی۔"],
    rules: [income(50_000), average(50), VERIFIED],
  },
  {
    code: "demo-girls-science", kind: "scholarship", amount: 24_000, days: 90,
    name: ["Demo Girls in Science Scholarship", "نمونہ سائنس وظیفہ برائے طالبات"],
    summary: ["For girls in class 9 and above.", "جماعت 9 اور اس سے اوپر کی طالبات کے لیے۔"],
    terms: ["Paid once a year. You do not pay it back.", "سال میں ایک بار ملتا ہے۔ واپس نہیں کرنا ہوتا۔"],
    rules: [["gender", "eq", "girl", ["For girls", "طالبات کے لیے"]], fromClass(9), average(60)],
  },
  {
    code: "demo-sindh", kind: "scholarship", amount: 15_000, days: 45,
    name: ["Demo Sindh Student Stipend", "نمونہ سندھ طلبہ وظیفہ"],
    summary: ["For students at schools in Sindh.", "سندھ کے اسکولوں کے طلبہ کے لیے۔"],
    terms: ["Paid once a year. You do not pay it back.", "سال میں ایک بار ملتا ہے۔ واپس نہیں کرنا ہوتا۔"],
    rules: [["province", "in", ["PK-SD"], ["Your school is in Sindh", "آپ کا اسکول سندھ میں ہے"]], VERIFIED],
  },
  {
    code: "demo-diploma-loan", kind: "loan", amount: 60_000, days: 80,
    name: ["Demo Technical Diploma Loan", "نمونہ ٹیکنیکل ڈپلومہ قرض"],
    summary: ["Pays the fees for a technical diploma after class 10.", "جماعت 10 کے بعد ٹیکنیکل ڈپلومے کی فیس کے لیے۔"],
    terms: ["This is a loan. Your family pays back Rs 60,000: Rs 2,500 a month for 24 months, with no interest, starting after the diploma.", "یہ قرض ہے۔ آپ کے گھر والے 60,000 روپے واپس کریں گے: ڈپلومے کے بعد 24 ماہ تک ہر ماہ 2,500 روپے، بغیر سود۔"],
    rules: [fromClass(10), average(50), VERIFIED],
  },
  {
    code: "demo-laptop-loan", kind: "loan", amount: 45_000, days: 100,
    name: ["Demo Laptop Loan", "نمونہ لیپ ٹاپ قرض"],
    summary: ["Helps older students buy a laptop for study.", "بڑی جماعتوں کے طلبہ کو پڑھائی کے لیے لیپ ٹاپ خریدنے میں مدد۔"],
    terms: ["This is a loan. Your family pays back Rs 45,000: Rs 1,500 a month for 30 months, with no interest.", "یہ قرض ہے۔ آپ کے گھر والے 45,000 روپے واپس کریں گے: 30 ماہ تک ہر ماہ 1,500 روپے، بغیر سود۔"],
    rules: [fromClass(10), average(65), income(80_000)],
  },
];

export function seedSchemes(db: DB) {
  for (const { name, summary, terms, days, rules, ...rest } of SCHEMES) {
    const scheme = db
      .insert(schemes)
      .values({ ...rest, name: l10n(name), summary: l10n(summary), terms: l10n(terms), deadline: inDays(days) })
      .returning()
      .get();
    for (const [field, op, value, label] of rules) db.insert(eligibilityRules).values({ schemeId: scheme.id, field, op, value, label: l10n(label) }).run();
  }
}
