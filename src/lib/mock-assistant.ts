import type { L10n } from "@/db/schema";
import { pick } from "./l10n";

/** Fixed answers used when no API key is set, or when the AI service cannot be reached. */
const ANSWERS: { match: RegExp; reply: L10n }[] = [
  {
    // Checked first: safety comes before anything else.
    match: /hurt|hit me|beat|unsafe|danger|scared|abuse|suicid|kill|die\b|مار|خطرہ|ڈر|تشدد|خودکشی|مرنا/i,
    reply: {
      en: "I am sorry this is happening. Please tell an adult you trust right now, such as a parent, relative or teacher. If you are in danger, move to a safe place and call for help. You can also use “Contact a person” below.",
      ur: "مجھے افسوس ہے کہ ایسا ہو رہا ہے۔ ابھی کسی بھروسے والے بڑے کو بتائیں، جیسے والدین، رشتہ دار یا استاد۔ اگر آپ خطرے میں ہیں تو محفوظ جگہ جائیں اور مدد کے لیے پکاریں۔ آپ نیچے “کسی شخص سے رابطہ کریں” بھی استعمال کر سکتے ہیں۔",
    },
  },
  {
    match: /consent|permission|guardian|parent|اجازت|سرپرست|والد/i,
    reply: {
      en: "Your guardian must agree before you apply for money. Open Profile, find “Guardian's permission” and tap the button to send a link. Your guardian can change their mind at any time.",
      ur: "مالی مدد کی درخواست سے پہلے سرپرست کی اجازت ضروری ہے۔ پروفائل کھولیں، “سرپرست کی اجازت” پر جائیں اور لنک بھیجنے کا بٹن دبائیں۔ سرپرست کبھی بھی اپنا فیصلہ بدل سکتے ہیں۔",
    },
  },
  {
    match: /scholarship|loan|money|fee|fund|apply|وظیف|قرض|پیس|فیس|درخواست/i,
    reply: {
      en: "Open Funding to see scholarships and loans. Each one shows its rules and whether you meet them. A person reads every application and decides. Remember that a loan must be paid back.",
      ur: "وظیفے اور قرض دیکھنے کے لیے “مالی مدد” کھولیں۔ ہر اسکیم میں شرائط لکھی ہیں اور یہ بھی کہ آپ انہیں پورا کرتے ہیں یا نہیں۔ ہر درخواست ایک شخص پڑھ کر فیصلہ کرتا ہے۔ یاد رکھیں، قرض واپس کرنا ہوتا ہے۔",
    },
  },
  {
    match: /career|job|matric|fsc|ics|dae|doctor|engineer|after class|کیریئر|نوکری|میٹرک|ڈاکٹر|انجینئر/i,
    reply: {
      en: "Open Careers to see what you can choose after class 8 and class 10, and which jobs each choice can lead to. Talk about it with your family and a teacher before you decide.",
      ur: "“کیریئر” کھولیں اور دیکھیں کہ جماعت 8 اور 10 کے بعد کیا چن سکتے ہیں اور ہر انتخاب کن پیشوں تک لے جاتا ہے۔ فیصلے سے پہلے گھر والوں اور استاد سے بات کریں۔",
    },
  },
  {
    match: /quiz|practi[sc]e|weak|maths|science|english|کوئز|مشق|کمزور|ریاضی|سائنس/i,
    reply: {
      en: "Open Quizzes and choose a subject. After the quiz you see which topics to practise and how. Ten minutes a day helps more than one long session.",
      ur: "“کوئز” کھولیں اور مضمون چنیں۔ کوئز کے بعد پتا چلے گا کہ کن موضوعات کی مشق کرنی ہے اور کیسے۔ روز دس منٹ کی مشق ایک لمبی نشست سے بہتر ہے۔",
    },
  },
  {
    match: /result|marks?\b|certificate|verif|register|approv|نتیج|نتائج|نمبر|سرٹیفکیٹ|تصدیق|منظور/i,
    reply: {
      en: "Teachers upload results and certificates, and an admin checks each one. It says “Waiting for check” until then. If a mark looks wrong, tell your teacher or use “Contact a person” below.",
      ur: "استاد نتائج اور سرٹیفکیٹ شامل کرتے ہیں اور ایڈمن ہر ایک کی جانچ کرتا ہے۔ تب تک “جانچ باقی ہے” لکھا رہتا ہے۔ اگر نمبر غلط لگیں تو استاد کو بتائیں یا نیچے “کسی شخص سے رابطہ کریں” استعمال کریں۔",
    },
  },
];

const UNSURE: L10n = {
  en: "I am not sure about that. Please use “Contact a person” below and someone will reply to you.",
  ur: "مجھے اس کا یقینی جواب معلوم نہیں۔ براہ کرم نیچے “کسی شخص سے رابطہ کریں” استعمال کریں، کوئی شخص جواب دے گا۔",
};

export const mockAnswer = (question: string, locale: string) =>
  pick(ANSWERS.find((a) => a.match.test(question))?.reply ?? UNSURE, locale);
