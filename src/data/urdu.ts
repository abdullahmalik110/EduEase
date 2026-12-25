import { URDU_SCREENS } from "./urduScreens";
import { URDU_STAFF } from "./urduStaff";
import { URDU_NEW } from "./urduNew";

/** Urdu for the student app, keyed by the English text. Anything missing stays in English. */
export const URDU: Record<string, string> = {
  ...URDU_NEW, ...URDU_STAFF, ...URDU_SCREENS,
  // Navigation
  Profile: "پروفائل",
  Settings: "ترتیبات",
  Pathways: "راستے",
  School: "اسکول",
  Rewards: "انعامات",
  "Ask AI": "AI سے پوچھیں",
  Support: "مدد",
  // Passport
  "Merit Points": "میرٹ پوائنٹس",
  "Verified CV": "تصدیق شدہ سی وی",
  "Signed by the school, board or issuer. It fills every application for you.": "اسکول، بورڈ یا جاری کرنے والے کے دستخط شدہ۔ یہ آپ کی ہر درخواست خود بھرتی ہے۔",
  "Preview the CV": "سی وی دیکھیں",
  "How the points were earned": "پوائنٹس کیسے ملے",
  "What you are strong in": "آپ کس چیز میں مضبوط ہیں",
  "Read from your signed results, class tests, quizzes and certificates. Scholarships and jobs match on these, not on points.": "یہ آپ کے دستخط شدہ نتائج، کلاس ٹیسٹ، کوئز اور سرٹیفکیٹ سے بنتا ہے۔ وظائف اور نوکریاں انہی سے ملتی ہیں، پوائنٹس سے نہیں۔",
  "No record shows this yet. A quiz or certificate can add it.": "ابھی کوئی ریکارڈ یہ نہیں دکھاتا۔ کوئی کوئز یا سرٹیفکیٹ اسے شامل کر سکتا ہے۔",
  "Employers see only areas that are Strong or above. Your teacher can correct a record that is wrong.": "آجر صرف وہ شعبے دیکھتے ہیں جو مضبوط یا اس سے اوپر ہوں۔ غلط ریکارڈ آپ کا استاد درست کر سکتا ہے۔",
  "Science and Maths": "سائنس اور ریاضی",
  "Languages and speaking": "زبانیں اور بول چال",
  "Digital skills": "ڈیجیٹل مہارت",
  "Helping and leading": "مدد اور قیادت",
  "Steady effort": "باقاعدگی",
  "Not shown yet": "ابھی ظاہر نہیں",
  Growing: "بڑھ رہا ہے",
  Strong: "مضبوط",
  Standout: "نمایاں",
  // Companion
  "What do you need, {name}?": "{name}، آپ کو کیا چاہیے؟",
  "I hide private details, check your signed records against each rule and prepare the form. A person decides on all money.": "میں نجی باتیں چھپاتا ہوں، ہر شرط کو آپ کے دستخط شدہ ریکارڈ سے ملاتا ہوں اور فارم تیار کرتا ہوں۔ پیسوں کا ہر فیصلہ ایک انسان کرتا ہے۔",
  "Programmes for you": "آپ کے لیے پروگرام",
  All: "سب",
  "You qualify": "آپ اہل ہیں",
  "One step away": "ایک قدم دور",
  Applied: "درخواست دی",
  "Tell me what you need, in English or Urdu": "بتائیں آپ کو کیا چاہیے، اردو یا انگریزی میں",
  "Reading your message": "آپ کا پیغام پڑھ رہا ہوں",
  // Support
  "Ask for help, privately": "نجی طور پر مدد مانگیں",
  "For a child who has lost a parent, is working, or may have to leave school.": "اس بچے کے لیے جس کے والدین میں سے کوئی فوت ہو گیا ہو، جو کام کرتا ہو، یا جسے اسکول چھوڑنا پڑ سکتا ہو۔",
  "Who sees what": "کون کیا دیکھتا ہے",
  // Pathways
  "Where can you go from here?": "یہاں سے آپ کہاں جا سکتے ہیں؟",
  "Find your weak spots": "اپنی کمزوریاں تلاش کریں",
  "Verified jobs": "تصدیق شدہ نوکریاں",
  "Career map": "کیریئر کا نقشہ",
  Quizzes: "کوئز",
  Jobs: "نوکریاں",
  // School
  Homework: "ہوم ورک",
  Attendance: "حاضری",
  "Make a complaint": "شکایت درج کریں",
  "Your complaints": "آپ کی شکایات",
  "What students say": "طلبہ کیا کہتے ہیں",
  // Rewards
  "You have {n} points": "آپ کے پاس {n} پوائنٹس ہیں",
  "One point is worth one rupee. Board results earn the most. Points are for rewards only: scholarships and jobs look at your strengths.": "ایک پوائنٹ ایک روپے کے برابر ہے۔ سب سے زیادہ پوائنٹس بورڈ کے نتائج سے ملتے ہیں۔ پوائنٹس صرف انعامات کے لیے ہیں: وظائف اور نوکریاں آپ کی مہارتیں دیکھتی ہیں۔",
  "Rewards you asked for": "آپ کے مانگے ہوئے انعامات",
  "Board exams, classes 9 to 12": "بورڈ امتحانات، جماعت 9 سے 12",
  "Your applications": "آپ کی درخواستیں",
  // Frame
  "HackX 2026 prototype. All people, schools, employers, awards and amounts are invented.": "HackX 2026 کا نمونہ۔ تمام لوگ، اسکول، آجر، انعامات اور رقمیں فرضی ہیں۔",
};
