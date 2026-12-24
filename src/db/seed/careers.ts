import type { DB } from "../index";
import { pathLinks, pathNodes, type L10n, type PathStage } from "../schema";

/**
 * Real education routes, checked on 24 December 2026 against the pages in SOURCES
 * (src/lib/career-sources.ts). Rules change, so the app tells students to ask their board.
 */
type Pair = [en: string, ur: string];
type Node = { stage: PathStage; name: Pair; summary: Pair; duration?: Pair; needs?: Pair; to?: string[]; note?: Record<string, Pair> };

const l10n = ([en, ur]: Pair): L10n => ({ en, ur });

const TWO_YEARS: Pair = ["2 years", "2 سال"];
const FOUR_YEARS: Pair = ["4 years", "4 سال"];
const CLASS_8: Pair = ["Pass class 8", "جماعت 8 پاس"];
const OPEN_RULE: Pair = [
  "Open to arts students too, under a rule made in December 2025. Ask your board if it has started.",
  "دسمبر 2025 کے فیصلے کے تحت آرٹس والوں کے لیے بھی کھلا ہے۔ اپنے بورڈ سے پوچھیں کہ یہ لاگو ہوا یا نہیں۔",
];

const NODES: Record<string, Node> = {
  "after-8": {
    stage: "class8", name: ["After class 8", "جماعت 8 کے بعد"],
    summary: ["You choose a subject group for classes 9 and 10.", "آپ جماعت 9 اور 10 کے لیے مضامین کا گروپ چنتے ہیں۔"],
    to: ["matric-bio", "matric-computer", "matric-arts", "matric-tech", "skill-course"],
  },
  "matric-bio": {
    stage: "class9", name: ["Matric Science with Biology", "میٹرک سائنس، بائیولوجی کے ساتھ"], duration: TWO_YEARS, needs: CLASS_8,
    summary: ["Biology, chemistry, physics and maths. It keeps the most doors open.", "بائیولوجی، کیمسٹری، فزکس اور ریاضی۔ اس سے سب سے زیادہ راستے کھلے رہتے ہیں۔"],
    to: ["fsc-medical", "fsc-engineering", "ics", "icom", "fa", "dae", "nursing-assistant", "midwife"],
  },
  "matric-computer": {
    stage: "class9", name: ["Matric Science with Computer", "میٹرک سائنس، کمپیوٹر کے ساتھ"], duration: TWO_YEARS, needs: CLASS_8,
    summary: ["Computer science, chemistry, physics and maths.", "کمپیوٹر سائنس، کیمسٹری، فزکس اور ریاضی۔"],
    to: ["fsc-engineering", "ics", "icom", "fa", "dae", "midwife"],
  },
  "matric-arts": {
    stage: "class9", name: ["Matric Arts", "میٹرک آرٹس"], duration: TWO_YEARS, needs: CLASS_8,
    summary: ["General science, general maths and subjects such as civics or home economics.", "جنرل سائنس، جنرل ریاضی اور شہریت یا ہوم اکنامکس جیسے مضامین۔"],
    to: ["fa", "icom", "midwife", "skill-course", "fsc-medical", "fsc-engineering", "ics"],
    note: { "fsc-medical": OPEN_RULE, "fsc-engineering": OPEN_RULE, ics: OPEN_RULE },
  },
  "matric-tech": {
    stage: "class9", name: ["Matric Tech", "میٹرک ٹیک"], duration: TWO_YEARS,
    needs: ["Pass class 8. Only some public schools offer it so far.", "جماعت 8 پاس۔ ابھی صرف کچھ سرکاری اسکولوں میں ہے۔"],
    summary: ["School subjects plus a trade, such as electrician, chef, plumbing and solar, or graphic design.", "اسکول کے مضامین کے ساتھ ایک ہنر، جیسے الیکٹریشن، شیف، پلمبنگ اور سولر، یا گرافک ڈیزائن۔"],
    to: ["inter-tech", "skill-course", "job-trade"],
  },
  "after-10": {
    stage: "class10", name: ["After class 10", "جماعت 10 کے بعد"],
    summary: ["You choose between college, a technical diploma, health training or a skill.", "آپ کالج، ٹیکنیکل ڈپلومہ، صحت کی تربیت یا ہنر میں سے چنتے ہیں۔"],
    to: ["fsc-medical", "fsc-engineering", "ics", "icom", "fa", "dae", "inter-tech", "nursing-assistant", "midwife", "skill-course"],
  },
  "fsc-medical": {
    stage: "class11", name: ["FSc Pre-Medical", "ایف ایس سی پری میڈیکل"], duration: TWO_YEARS,
    needs: ["Matric, usually Science with Biology", "میٹرک، عموماً سائنس بائیولوجی کے ساتھ"],
    summary: ["Biology, chemistry and physics.", "بائیولوجی، کیمسٹری اور فزکس۔"],
    to: ["mbbs", "bs-nursing", "bs-health", "bs-education"],
  },
  "fsc-engineering": {
    stage: "class11", name: ["FSc Pre-Engineering", "ایف ایس سی پری انجینئرنگ"], duration: TWO_YEARS,
    needs: ["Matric, usually Science", "میٹرک، عموماً سائنس"],
    summary: ["Maths, chemistry and physics.", "ریاضی، کیمسٹری اور فزکس۔"],
    to: ["bs-engineering", "bs-computing", "bs-business", "bs-education"],
  },
  ics: {
    stage: "class11", name: ["ICS (Computer Science)", "آئی سی ایس (کمپیوٹر سائنس)"], duration: TWO_YEARS,
    needs: ["Matric, usually Science", "میٹرک، عموماً سائنس"],
    summary: ["Computer science, maths, and physics or statistics.", "کمپیوٹر سائنس، ریاضی، اور فزکس یا شماریات۔"],
    to: ["bs-computing", "bs-business", "bs-education"],
  },
  icom: {
    stage: "class11", name: ["ICom (Commerce)", "آئی کام (کامرس)"], duration: TWO_YEARS, needs: ["Matric, any group", "میٹرک، کوئی بھی گروپ"],
    summary: ["Accounting, business maths and commerce.", "اکاؤنٹنگ، بزنس ریاضی اور کامرس۔"],
    to: ["bs-business", "law"],
  },
  fa: {
    stage: "class11", name: ["FA (Arts)", "ایف اے (آرٹس)"], duration: TWO_YEARS, needs: ["Matric, any group", "میٹرک، کوئی بھی گروپ"],
    summary: ["Subjects such as economics, psychology, languages and fine arts.", "معاشیات، نفسیات، زبانیں اور فائن آرٹس جیسے مضامین۔"],
    to: ["law", "bs-education", "bs-arts"],
  },
  "inter-tech": {
    stage: "class11", name: ["Inter Tech", "انٹر ٹیک"], duration: TWO_YEARS,
    needs: ["Matric Tech. Ask which colleges offer it.", "میٹرک ٹیک۔ پوچھیں کہ کون سے کالج میں ہے۔"],
    summary: ["The next step after Matric Tech, in the same trade.", "میٹرک ٹیک کے بعد اسی ہنر میں اگلا قدم۔"],
    to: ["btech", "job-trade"],
  },
  dae: {
    stage: "class11", name: ["Diploma of Associate Engineer (DAE)", "ڈپلومہ آف ایسوسی ایٹ انجینئر (DAE)"], duration: ["3 years", "3 سال"],
    needs: ["Matric Science", "میٹرک سائنس"],
    summary: ["A technical diploma, such as civil, electrical or mechanical. You can work after it or go on to university.", "ٹیکنیکل ڈپلومہ، جیسے سول، الیکٹریکل یا مکینیکل۔ اس کے بعد کام بھی کر سکتے ہیں اور یونیورسٹی بھی جا سکتے ہیں۔"],
    to: ["job-technician", "btech", "bs-engineering"],
  },
  "nursing-assistant": {
    stage: "class11", name: ["Certified Nursing Assistant", "سرٹیفائیڈ نرسنگ اسسٹنٹ"], duration: TWO_YEARS,
    needs: ["Matric Science with Biology, at least 45%", "میٹرک سائنس بائیولوجی کے ساتھ، کم از کم 45%"],
    summary: ["Training to care for patients in hospitals and clinics.", "ہسپتالوں اور کلینکوں میں مریضوں کی دیکھ بھال کی تربیت۔"],
    to: ["job-care"],
  },
  midwife: {
    stage: "class11", name: ["Community Midwife", "کمیونٹی مڈوائف"], duration: ["18 months", "18 ماہ"],
    needs: ["Matric Arts or Science, at least 40%", "میٹرک آرٹس یا سائنس، کم از کم 40%"],
    summary: ["Training to help mothers and babies in the community.", "علاقے میں ماؤں اور بچوں کی مدد کی تربیت۔"],
    to: ["job-care"],
  },
  "skill-course": {
    stage: "class11", name: ["Short skills course", "مختصر ہنر کورس"],
    duration: ["Usually a few months to a year", "عموماً چند ماہ سے ایک سال"],
    needs: ["Depends on the course. Many ask for class 8 or matric.", "کورس پر منحصر ہے۔ اکثر جماعت 8 یا میٹرک مانگتے ہیں۔"],
    summary: ["Hands-on training in one trade, for work soon after.", "ایک ہنر کی عملی تربیت، تاکہ جلد کام مل سکے۔"],
    to: ["job-trade", "job-designer"],
  },
  mbbs: {
    stage: "after12", name: ["Medicine (MBBS)", "میڈیکل (ایم بی بی ایس)"], duration: ["5 years, then hospital training", "5 سال، پھر ہسپتال میں تربیت"],
    needs: ["FSc Pre-Medical and the MDCAT entry test", "ایف ایس سی پری میڈیکل اور MDCAT داخلہ ٹیسٹ"],
    summary: ["The degree to become a doctor. Places are few, so have a second choice.", "ڈاکٹر بننے کی ڈگری۔ نشستیں کم ہیں، اس لیے دوسرا انتخاب بھی رکھیں۔"], to: ["job-doctor"],
  },
  "bs-nursing": {
    stage: "after12", name: ["Nursing degree", "نرسنگ کی ڈگری"], duration: FOUR_YEARS, needs: ["FSc Pre-Medical", "ایف ایس سی پری میڈیکل"],
    summary: ["The degree to become a registered nurse.", "رجسٹرڈ نرس بننے کی ڈگری۔"], to: ["job-nurse"],
  },
  "bs-health": {
    stage: "after12", name: ["Pharmacy, physiotherapy or lab science", "فارمیسی، فزیوتھراپی یا لیب سائنس"], duration: ["4 to 5 years", "4 سے 5 سال"],
    needs: ["FSc Pre-Medical", "ایف ایس سی پری میڈیکل"],
    summary: ["Health careers besides doctor and nurse.", "ڈاکٹر اور نرس کے علاوہ صحت کے شعبے۔"], to: ["job-health"],
  },
  "bs-engineering": {
    stage: "after12", name: ["Engineering degree", "انجینئرنگ کی ڈگری"], duration: FOUR_YEARS,
    needs: ["FSc Pre-Engineering or a DAE, and an entry test", "ایف ایس سی پری انجینئرنگ یا DAE، اور داخلہ ٹیسٹ"],
    summary: ["Civil, electrical, mechanical and other branches.", "سول، الیکٹریکل، مکینیکل اور دیگر شعبے۔"], to: ["job-engineer"],
  },
  "bs-computing": {
    stage: "after12", name: ["Computing degree", "کمپیوٹنگ کی ڈگری"], duration: FOUR_YEARS,
    needs: ["ICS or FSc Pre-Engineering", "آئی سی ایس یا ایف ایس سی پری انجینئرنگ"],
    summary: ["Computer science, software, data and cyber security.", "کمپیوٹر سائنس، سافٹ ویئر، ڈیٹا اور سائبر سیکیورٹی۔"], to: ["job-software"],
  },
  "bs-business": {
    stage: "after12", name: ["Business or accounting", "بزنس یا اکاؤنٹنگ"], duration: FOUR_YEARS,
    needs: ["ICom, ICS or FSc", "آئی کام، آئی سی ایس یا ایف ایس سی"],
    summary: ["A business degree, or professional accounting such as CA or ACCA.", "بزنس کی ڈگری، یا CA اور ACCA جیسی پیشہ ورانہ اکاؤنٹنگ۔"], to: ["job-accountant"],
  },
  law: {
    stage: "after12", name: ["Law degree (LLB)", "قانون کی ڈگری (ایل ایل بی)"], duration: ["5 years", "5 سال"],
    needs: ["Any class 12 group and an entry test", "بارہویں کا کوئی بھی گروپ اور داخلہ ٹیسٹ"],
    summary: ["The degree to become a lawyer.", "وکیل بننے کی ڈگری۔"], to: ["job-lawyer"],
  },
  "bs-education": {
    stage: "after12", name: ["Teaching degree", "تدریس کی ڈگری"], duration: FOUR_YEARS, needs: ["Any class 12 group", "بارہویں کا کوئی بھی گروپ"],
    summary: ["Learn to teach the subject you love.", "اپنے پسندیدہ مضمون کو پڑھانا سیکھیں۔"], to: ["job-teacher"],
  },
  "bs-arts": {
    stage: "after12", name: ["Media, design or social sciences", "میڈیا، ڈیزائن یا سماجی علوم"], duration: FOUR_YEARS,
    needs: ["Any class 12 group", "بارہویں کا کوئی بھی گروپ"],
    summary: ["Journalism, graphic design, psychology and social work.", "صحافت، گرافک ڈیزائن، نفسیات اور سماجی کام۔"], to: ["job-designer", "job-social"],
  },
  btech: {
    stage: "after12", name: ["Technology degree (B-Tech)", "ٹیکنالوجی کی ڈگری (بی ٹیک)"], duration: FOUR_YEARS,
    needs: ["DAE or Inter Tech", "DAE یا انٹر ٹیک"],
    summary: ["A practical degree in the trade you already know.", "جس ہنر کو آپ جانتے ہیں اس میں عملی ڈگری۔"], to: ["job-technician"],
  },
  "job-doctor": { stage: "job", name: ["Doctor", "ڈاکٹر"], summary: ["Finds out what is wrong and treats patients.", "بیماری کا پتا لگاتے اور مریضوں کا علاج کرتے ہیں۔"] },
  "job-nurse": { stage: "job", name: ["Registered nurse", "رجسٹرڈ نرس"], summary: ["Looks after patients and works with doctors.", "مریضوں کی دیکھ بھال اور ڈاکٹروں کے ساتھ کام۔"] },
  "job-care": { stage: "job", name: ["Nursing assistant or midwife", "نرسنگ اسسٹنٹ یا مڈوائف"], summary: ["Cares for patients, mothers and babies close to home.", "اپنے علاقے میں مریضوں، ماؤں اور بچوں کی دیکھ بھال۔"] },
  "job-health": { stage: "job", name: ["Pharmacist, physiotherapist or lab scientist", "فارماسسٹ، فزیوتھراپسٹ یا لیب سائنسدان"], summary: ["Works with medicines, movement or medical tests.", "دواؤں، جسمانی حرکت یا طبی ٹیسٹ کا کام۔"] },
  "job-engineer": { stage: "job", name: ["Engineer", "انجینئر"], summary: ["Designs roads, buildings, machines or power systems.", "سڑکیں، عمارتیں، مشینیں یا بجلی کے نظام ڈیزائن کرتے ہیں۔"] },
  "job-technician": { stage: "job", name: ["Technician or sub-engineer", "ٹیکنیشن یا سب انجینئر"], summary: ["Builds, runs and repairs equipment on site.", "موقع پر آلات بناتے، چلاتے اور ٹھیک کرتے ہیں۔"] },
  "job-software": { stage: "job", name: ["Software developer", "سافٹ ویئر ڈویلپر"], summary: ["Builds apps and websites, in an office or from home.", "دفتر یا گھر سے ایپس اور ویب سائٹس بناتے ہیں۔"] },
  "job-accountant": { stage: "job", name: ["Accountant or manager", "اکاؤنٹنٹ یا مینیجر"], summary: ["Keeps track of money and helps run a business.", "پیسوں کا حساب رکھتے اور کاروبار چلانے میں مدد کرتے ہیں۔"] },
  "job-lawyer": { stage: "job", name: ["Lawyer", "وکیل"], summary: ["Advises people on the law and speaks for them in court.", "لوگوں کو قانونی مشورہ دیتے اور عدالت میں ان کی بات رکھتے ہیں۔"] },
  "job-teacher": { stage: "job", name: ["Teacher", "استاد"], summary: ["Teaches children or young people.", "بچوں یا نوجوانوں کو پڑھاتے ہیں۔"] },
  "job-designer": { stage: "job", name: ["Designer or media worker", "ڈیزائنر یا میڈیا ورکر"], summary: ["Makes images, videos, clothes or news stories.", "تصویریں، ویڈیو، لباس یا خبریں تیار کرتے ہیں۔"] },
  "job-social": { stage: "job", name: ["Social worker or counsellor", "سماجی کارکن یا کونسلر"], summary: ["Helps families and communities with problems.", "خاندانوں اور علاقے کے مسائل میں مدد کرتے ہیں۔"] },
  "job-trade": { stage: "job", name: ["Skilled trade", "ہنر مند پیشہ"], summary: ["Electrician, plumber, solar installer, tailor or chef, employed or in your own business.", "الیکٹریشن، پلمبر، سولر انسٹالر، درزی یا شیف، ملازمت یا اپنا کاروبار۔"] },
};

export function seedCareers(db: DB) {
  const ids = new Map<string, number>();
  for (const [code, n] of Object.entries(NODES))
    ids.set(
      code,
      db
        .insert(pathNodes)
        .values({
          code, stage: n.stage, name: l10n(n.name), summary: l10n(n.summary),
          duration: n.duration && l10n(n.duration), needs: n.needs && l10n(n.needs),
        })
        .returning()
        .get().id,
    );
  for (const [code, n] of Object.entries(NODES))
    for (const to of n.to ?? []) {
      const note = n.note?.[to];
      db.insert(pathLinks).values({ fromId: ids.get(code)!, toId: ids.get(to)!, note: note && l10n(note) }).run();
    }
}
