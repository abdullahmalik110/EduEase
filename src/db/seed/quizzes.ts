import type { DB } from "../index";
import { questions, quizzes, topics, type L10n } from "../schema";
import type { SubjectCode, SubjectIds } from "./results";

type Text = string | [en: string, ur: string];
/** [question, options, index of the right option, explanation] */
type Q = [prompt: Text, options: Text[], correct: number, why: Text];
type Topic = { code: string; name: Text; practice: Text; questions: Q[] };

/** A plain string is the same in both languages, such as a number or a word being tested. */
const l10n = (t: Text): L10n => (typeof t === "string" ? { en: t, ur: t } : { en: t[0], ur: keepSums(t[1]) });
/** Sums and temperatures read left to right even inside Urdu, so wrap them in direction marks. */
const keepSums = (ur: string) => ur.replace(/−?\d(?:[\d\s+−×÷=/.]*\d)?(?:°C)?/g, (sum) => `\u2066${sum}\u2069`);

const PASSAGE = "“Hina waters her plants every morning before school. On Sunday she forgot. By evening the leaves were drooping.”";

const BANK: Record<5 | 6, Partial<Record<SubjectCode, Topic[]>>> = {
  5: {
    maths: [
      {
        code: "m5-fractions",
        name: ["Fractions", "کسر"],
        practice: [
          "Cut a roti into 4 equal parts. Say which fraction 1, 2 and 3 parts make. Then try it with 8 parts.",
          "ایک روٹی کے 4 برابر حصے کریں۔ بتائیں کہ 1، 2 اور 3 حصے کون سی کسر بناتے ہیں۔ پھر 8 حصوں سے یہی کریں۔",
        ],
        questions: [
          ["1/4 + 2/4 = ?", ["3/8", "3/4", "2/16", "1/4"], 1, ["The bottom numbers are the same, so add only the top numbers: 1 + 2 = 3.", "نیچے کے عدد ایک جیسے ہیں، اس لیے صرف اوپر کے عدد جمع کریں: 1 + 2 = 3۔"]],
          [["Which fraction is equal to 1/2?", "کون سی کسر 1/2 کے برابر ہے؟"], ["2/3", "3/5", "4/8", "5/12"], 2, ["4 is half of 8, so 4/8 = 1/2.", "4، 8 کا آدھا ہے، اس لیے 4/8 = 1/2۔"]],
          [["Ali has 12 dates and eats 1/3 of them. How many does he eat?", "علی کے پاس 12 کھجوریں ہیں اور وہ ان کا 1/3 کھاتا ہے۔ اس نے کتنی کھائیں؟"], ["3", "4", "6", "9"], 1, ["12 ÷ 3 = 4", "12 ÷ 3 = 4"]],
        ],
      },
      {
        code: "m5-area",
        name: ["Area and perimeter", "رقبہ اور احاطہ"],
        practice: [
          "Measure a book with a ruler. Add all four sides for the perimeter. Multiply length by width for the area.",
          "پیمانے سے ایک کتاب ناپیں۔ احاطے کے لیے چاروں اطراف جمع کریں۔ رقبے کے لیے لمبائی کو چوڑائی سے ضرب دیں۔",
        ],
        questions: [
          [["A rectangle is 6 cm long and 4 cm wide. What is its area?", "ایک مستطیل 6 سم لمبا اور 4 سم چوڑا ہے۔ اس کا رقبہ کتنا ہے؟"], [["10 square cm", "10 مربع سم"], ["20 square cm", "20 مربع سم"], ["24 square cm", "24 مربع سم"], ["48 square cm", "48 مربع سم"]], 2, ["Area = length × width = 6 × 4 = 24.", "رقبہ = لمبائی × چوڑائی = 6 × 4 = 24۔"]],
          [["Each side of a square is 5 cm. What is its perimeter?", "ایک مربع کا ہر ضلع 5 سم ہے۔ اس کا احاطہ کتنا ہے؟"], [["10 cm", "10 سم"], ["15 cm", "15 سم"], ["20 cm", "20 سم"], ["25 cm", "25 سم"]], 2, ["A square has 4 equal sides: 4 × 5 = 20.", "مربع کے 4 برابر اضلاع ہوتے ہیں: 4 × 5 = 20۔"]],
          [["A garden is 10 m long and 3 m wide. How much fence goes all the way around it?", "ایک باغ 10 میٹر لمبا اور 3 میٹر چوڑا ہے۔ اس کے چاروں طرف کتنی باڑ لگے گی؟"], [["13 m", "13 میٹر"], ["26 m", "26 میٹر"], ["30 m", "30 میٹر"], ["36 m", "36 میٹر"]], 1, ["Around means perimeter: 10 + 3 + 10 + 3 = 26.", "چاروں طرف کا مطلب احاطہ ہے: 10 + 3 + 10 + 3 = 26۔"]],
        ],
      },
    ],
    science: [
      {
        code: "s5-living",
        name: ["Plants and food chains", "پودے اور غذائی زنجیر"],
        practice: [
          "Find a plant near your home. Name its parts and what each does. Then draw a food chain that starts with it.",
          "گھر کے قریب کوئی پودا دیکھیں۔ اس کے حصوں کے نام اور کام بتائیں۔ پھر اس سے شروع ہونے والی غذائی زنجیر بنائیں۔",
        ],
        questions: [
          [["Which part of most plants makes food?", "زیادہ تر پودوں کا کون سا حصہ خوراک بناتا ہے؟"], [["Root", "جڑ"], ["Leaf", "پتا"], ["Flower", "پھول"], ["Seed", "بیج"]], 1, ["Leaves use sunlight to make food.", "پتے سورج کی روشنی سے خوراک بناتے ہیں۔"]],
          [["Which of these comes first in a food chain?", "ان میں سے غذائی زنجیر میں سب سے پہلے کیا آتا ہے؟"], [["Grass", "گھاس"], ["Goat", "بکری"], ["Lion", "شیر"], ["Vulture", "گدھ"]], 0, ["Food chains start with plants, because plants make their own food.", "غذائی زنجیر پودوں سے شروع ہوتی ہے، کیونکہ پودے اپنی خوراک خود بناتے ہیں۔"]],
          [["Which gas do plants take from the air to make food?", "پودے خوراک بنانے کے لیے ہوا سے کون سی گیس لیتے ہیں؟"], [["Oxygen", "آکسیجن"], ["Nitrogen", "نائٹروجن"], ["Carbon dioxide", "کاربن ڈائی آکسائیڈ"], ["Helium", "ہیلیم"]], 2, ["Plants use carbon dioxide, water and sunlight.", "پودے کاربن ڈائی آکسائیڈ، پانی اور سورج کی روشنی استعمال کرتے ہیں۔"]],
        ],
      },
      {
        code: "s5-matter",
        name: ["States of matter", "مادے کی حالتیں"],
        practice: [
          "Watch ice melt in a cup. Then watch water boil with an adult beside you. Name the change each time.",
          "ایک کپ میں برف پگھلتی دیکھیں۔ پھر کسی بڑے کے ساتھ پانی ابلتا دیکھیں۔ ہر بار تبدیلی کا نام بتائیں۔",
        ],
        questions: [
          [["When does water turn into ice?", "پانی برف کب بنتا ہے؟"], [["When it is heated", "جب اسے گرم کیا جائے"], ["When it is cooled to 0°C", "جب اسے 0°C تک ٹھنڈا کیا جائے"], ["When it is stirred", "جب اسے ہلایا جائے"], ["When light falls on it", "جب اس پر روشنی پڑے"]], 1, ["Water freezes at 0°C.", "پانی 0°C پر جم جاتا ہے۔"]],
          [["What is it called when water turns into vapour?", "پانی کے بخارات بننے کو کیا کہتے ہیں؟"], [["Melting", "پگھلنا"], ["Freezing", "جمنا"], ["Evaporation", "عملِ تبخیر"], ["Condensation", "عملِ تکثیف"]], 2, ["Evaporation changes a liquid into a gas.", "تبخیر میں مائع گیس بن جاتا ہے۔"]],
          [["Which one keeps its own shape?", "کون سی چیز اپنی شکل خود برقرار رکھتی ہے؟"], [["A solid", "ٹھوس"], ["A liquid", "مائع"], ["A gas", "گیس"], ["Steam", "بھاپ"]], 0, ["Liquids and gases take the shape of their container. Solids do not.", "مائع اور گیس برتن کی شکل اختیار کر لیتے ہیں۔ ٹھوس نہیں کرتے۔"]],
        ],
      },
    ],
    english: [
      {
        code: "e5-past",
        name: ["Past tense", "فعل ماضی (Past tense)"],
        practice: ["Tell someone five things you did yesterday, in English.", "کسی کو انگریزی میں پانچ کام بتائیں جو آپ نے کل کیے۔"],
        questions: [
          [["Choose the right word: “Yesterday I ___ to school.”", "درست لفظ چنیں: “Yesterday I ___ to school.”"], ["go", "went", "going", "goes"], 1, ["“Yesterday” is in the past. The past of “go” is “went”.", "“Yesterday” گزرا ہوا کل ہے۔ “go” کا ماضی “went” ہے۔"]],
          [["Choose the right word: “She ___ a letter last night.”", "درست لفظ چنیں: “She ___ a letter last night.”"], ["wrote", "write", "writes", "writing"], 0, ["“Last night” is in the past. The past of “write” is “wrote”.", "“Last night” گزری ہوئی رات ہے۔ “write” کا ماضی “wrote” ہے۔"]],
          [["Which sentence is about the past?", "کون سا جملہ گزرے ہوئے وقت کا ہے؟"], ["I play cricket.", "I will play cricket.", "I played cricket.", "I am playing cricket."], 2, ["The ending “-ed” shows the past.", "آخر میں “-ed” ماضی ظاہر کرتا ہے۔"]],
        ],
      },
      {
        code: "e5-nouns",
        name: ["Nouns and plurals", "اسم اور جمع (Nouns and plurals)"],
        practice: ["Write the English names of ten things at home. Then write each as more than one.", "گھر کی دس چیزوں کے انگریزی نام لکھیں۔ پھر ہر ایک کی جمع لکھیں۔"],
        questions: [
          [["What is the plural of “child”?", "“child” کی جمع کیا ہے؟"], ["childs", "children", "childrens", "childes"], 1, ["“Child” has a special plural: “children”.", "“child” کی جمع خاص ہے: “children”۔"]],
          [["What is the plural of “leaf”?", "“leaf” کی جمع کیا ہے؟"], ["leafs", "leafes", "leaves", "leave"], 2, ["The “f” changes to “ves”.", "“f” بدل کر “ves” ہو جاتا ہے۔"]],
          [["Which word is a noun? “The happy girl runs fast.”", "کون سا لفظ اسم (noun) ہے؟ “The happy girl runs fast.”"], ["happy", "girl", "runs", "fast"], 1, ["A noun names a person, place or thing.", "اسم کسی شخص، جگہ یا چیز کا نام ہوتا ہے۔"]],
        ],
      },
    ],
    urdu: [
      {
        code: "u5-plural",
        name: ["Singular and plural", "واحد جمع"],
        practice: ["Write ten Urdu words for things around you. Write the plural of each.", "اپنے آس پاس کی چیزوں کے دس نام لکھیں۔ پھر ہر ایک کی جمع لکھیں۔"],
        questions: [
          [["Choose the plural of “کتاب”.", "“کتاب” کی جمع چنیں۔"], ["کتابیں", "کتابان", "کتابے", "کتابا"], 0, ["کتاب ← کتابیں", "کتاب ← کتابیں"]],
          [["Choose the plural of “لڑکا”.", "“لڑکا” کی جمع چنیں۔"], ["لڑکی", "لڑکے", "لڑکیاں", "لڑکاں"], 1, ["لڑکا ← لڑکے", "لڑکا ← لڑکے"]],
          [["Choose the plural of “کہانی”.", "“کہانی” کی جمع چنیں۔"], ["کہانے", "کہانا", "کہانیاں", "کہانیا"], 2, ["کہانی ← کہانیاں", "کہانی ← کہانیاں"]],
        ],
      },
      {
        code: "u5-opposites",
        name: ["Opposites", "متضاد الفاظ"],
        practice: ["Play a game: one person says an Urdu word, the other says its opposite.", "ایک کھیل کھیلیں: ایک شخص لفظ بولے، دوسرا اس کا متضاد بتائے۔"],
        questions: [
          [["Choose the opposite of “دن”.", "“دن” کا متضاد چنیں۔"], ["صبح", "رات", "روشنی", "سورج"], 1, ["دن × رات", "دن × رات"]],
          [["Choose the opposite of “سچ”.", "“سچ” کا متضاد چنیں۔"], ["جھوٹ", "حق", "بات", "علم"], 0, ["سچ × جھوٹ", "سچ × جھوٹ"]],
          [["Choose the opposite of “اونچا”.", "“اونچا” کا متضاد چنیں۔"], ["بڑا", "لمبا", "موٹا", "نیچا"], 3, ["اونچا × نیچا", "اونچا × نیچا"]],
        ],
      },
    ],
  },
  6: {
    maths: [
      {
        code: "m6-percent",
        name: ["Percentages", "فیصد"],
        practice: [
          "Look at prices in a shop. Work out 10% of each: move the decimal point one place left. Then double it for 20%.",
          "دکان میں قیمتیں دیکھیں۔ ہر ایک کا 10% نکالیں: اعشاریہ ایک درجہ بائیں کریں۔ پھر 20% کے لیے اسے دگنا کریں۔",
        ],
        questions: [
          [["What is 10% of 200?", "200 کا 10% کتنا ہے؟"], ["2", "20", "100", "210"], 1, ["10% means 10 out of every 100. 200 ÷ 10 = 20.", "10% کا مطلب ہر 100 میں سے 10 ہے۔ 200 ÷ 10 = 20۔"]],
          [["What is 25% of 80?", "80 کا 25% کتنا ہے؟"], ["20", "25", "40", "55"], 0, ["25% is one quarter. 80 ÷ 4 = 20.", "25% ایک چوتھائی ہے۔ 80 ÷ 4 = 20۔"]],
          [["A bag costs Rs 500. It is 20% off. What is the new price?", "ایک بستے کی قیمت 500 روپے ہے۔ اس پر 20% رعایت ہے۔ نئی قیمت کیا ہے؟"], [["Rs 300", "300 روپے"], ["Rs 400", "400 روپے"], ["Rs 480", "480 روپے"], ["Rs 520", "520 روپے"]], 1, ["20% of 500 is 100. 500 − 100 = 400.", "500 کا 20%، 100 ہے۔ 500 − 100 = 400۔"]],
        ],
      },
      {
        code: "m6-integers",
        name: ["Numbers below zero", "صفر سے چھوٹے اعداد"],
        practice: [
          "Draw a line from −10 to 10. To add, step right. To subtract, step left. Try five sums.",
          "−10 سے 10 تک ایک لکیر بنائیں۔ جمع کے لیے دائیں اور تفریق کے لیے بائیں چلیں۔ پانچ سوال حل کریں۔",
        ],
        questions: [
          ["−3 + 5 = ?", ["−8", "−2", "2", "8"], 2, ["Start at −3 and take 5 steps right.", "−3 سے شروع کریں اور 5 قدم دائیں چلیں۔"]],
          [["Which number is the smallest?", "سب سے چھوٹا عدد کون سا ہے؟"], ["−7", "−2", "0", "3"], 0, ["−7 is furthest left on the number line.", "عددی لکیر پر −7 سب سے بائیں ہے۔"]],
          [["It is 4°C in Quetta. It gets 6 degrees colder. What is it now?", "کوئٹہ میں درجہ حرارت 4°C ہے۔ یہ 6 درجے کم ہو جاتا ہے۔ اب کتنا ہے؟"], ["10°C", "2°C", "−2°C", "−10°C"], 2, ["4 − 6 = −2", "4 − 6 = −2"]],
        ],
      },
    ],
    science: [
      {
        code: "s6-cells",
        name: ["Cells", "خلیے"],
        practice: [
          "Draw a plant cell and an animal cell side by side. Label the parts. Circle what only the plant cell has.",
          "پودے اور جانور کے خلیے ساتھ ساتھ بنائیں۔ حصوں کے نام لکھیں۔ جو صرف پودے کے خلیے میں ہے اس پر دائرہ لگائیں۔",
        ],
        questions: [
          [["Which part controls the cell?", "خلیے کو کون سا حصہ کنٹرول کرتا ہے؟"], [["Nucleus", "مرکزہ (نیوکلیس)"], ["Cell wall", "خلوی دیوار"], ["Cytoplasm", "سائٹوپلازم"], ["Cell membrane", "خلوی جھلی"]], 0, ["The nucleus controls what the cell does.", "مرکزہ خلیے کے کام کنٹرول کرتا ہے۔"]],
          [["What does a plant cell have that an animal cell does not?", "پودے کے خلیے میں کیا ہوتا ہے جو جانور کے خلیے میں نہیں؟"], [["Nucleus", "مرکزہ (نیوکلیس)"], ["Cell membrane", "خلوی جھلی"], ["Cell wall", "خلوی دیوار"], ["Cytoplasm", "سائٹوپلازم"]], 2, ["The cell wall keeps a plant cell firm.", "خلوی دیوار پودے کے خلیے کو مضبوط رکھتی ہے۔"]],
          [["What is the smallest unit of life?", "زندگی کی سب سے چھوٹی اکائی کیا ہے؟"], [["Organ", "عضو"], ["Cell", "خلیہ"], ["Tissue", "بافت (ٹشو)"], ["Body system", "جسمانی نظام"]], 1, ["Cells make tissues, tissues make organs, and organs make systems.", "خلیوں سے بافتیں، بافتوں سے اعضا اور اعضا سے نظام بنتے ہیں۔"]],
        ],
      },
      {
        code: "s6-energy",
        name: ["Electricity and energy", "بجلی اور توانائی"],
        practice: [
          "List ten things at home that use energy. Say where the energy comes from. Never test wall sockets.",
          "گھر کی دس چیزیں لکھیں جو توانائی استعمال کرتی ہیں۔ بتائیں توانائی کہاں سے آتی ہے۔ بجلی کے ساکٹ کو کبھی نہ چھیڑیں۔",
        ],
        questions: [
          [["Which one lets electricity pass easily?", "کس میں سے بجلی آسانی سے گزرتی ہے؟"], [["Wood", "لکڑی"], ["Rubber", "ربڑ"], ["Copper", "تانبا"], ["Plastic", "پلاسٹک"]], 2, ["Metals such as copper are good conductors.", "تانبے جیسی دھاتیں بجلی کی اچھی موصل ہیں۔"]],
          [["When does the bulb in a circuit light up?", "سرکٹ میں بلب کب جلتا ہے؟"], [["When the circuit is open", "جب سرکٹ کھلا ہو"], ["When the circuit is closed", "جب سرکٹ بند (مکمل) ہو"], ["When the wire is cut", "جب تار کٹی ہو"], ["When there is no battery", "جب بیٹری نہ ہو"]], 1, ["A closed circuit has no gap, so electricity can flow.", "مکمل سرکٹ میں کوئی خلا نہیں ہوتا، اس لیے بجلی بہتی ہے۔"]],
          [["Which source of energy will not run out?", "توانائی کا کون سا ذریعہ ختم نہیں ہوگا؟"], [["Coal", "کوئلہ"], ["Oil", "تیل"], ["Natural gas", "قدرتی گیس"], ["Sunlight", "سورج کی روشنی"]], 3, ["Sunlight is renewable. The others took millions of years to form.", "سورج کی روشنی قابلِ تجدید ہے۔ باقی کو بننے میں لاکھوں سال لگے۔"]],
        ],
      },
    ],
    english: [
      {
        code: "e6-agreement",
        name: ["Matching verbs", "فعل کی مطابقت (Matching verbs)"],
        practice: ["Write five sentences about your brother or friend, then change “he” or “she” to “they”.", "اپنے بھائی یا دوست کے بارے میں انگریزی کے پانچ جملے لکھیں، پھر “he” یا “she” کو “they” سے بدلیں۔"],
        questions: [
          [["Choose the right word: “My brother ___ cricket every day.”", "درست لفظ چنیں: “My brother ___ cricket every day.”"], ["play", "plays", "playing", "are playing"], 1, ["With one person (he, she, it), add “s”.", "ایک شخص (he, she, it) کے ساتھ “s” لگتا ہے۔"]],
          [["Choose the right word: “The children ___ happy.”", "درست لفظ چنیں: “The children ___ happy.”"], ["is", "am", "are", "was"], 2, ["“Children” is more than one, so use “are”.", "“Children” جمع ہے، اس لیے “are” آئے گا۔"]],
          [["Choose the right word: “One of my friends ___ in Multan.”", "درست لفظ چنیں: “One of my friends ___ in Multan.”"], ["lives", "live", "living", "are living"], 0, ["The sentence is about “one”, so use “lives”.", "جملہ “one” کے بارے میں ہے، اس لیے “lives” آئے گا۔"]],
        ],
      },
      {
        code: "e6-reading",
        name: ["Reading", "پڑھ کر سمجھنا (Reading)"],
        practice: ["Read one short English story aloud. Then say who, where, when and why.", "ایک چھوٹی انگریزی کہانی اونچی آواز میں پڑھیں۔ پھر بتائیں کون، کہاں، کب اور کیوں۔"],
        questions: [
          [[`${PASSAGE} When does Hina water her plants?`, `${PASSAGE} حنا پودوں کو پانی کب دیتی ہے؟`], ["Every evening", "Every morning", "Only on Sunday", "After school"], 1, ["The text says “every morning before school”.", "متن میں لکھا ہے “every morning before school”۔"]],
          [[`${PASSAGE} Why were the leaves drooping?`, `${PASSAGE} پتے کیوں جھک گئے؟`], ["The plants had no water", "It was raining", "It was too cold", "Hina cut them"], 0, ["She forgot to water them on Sunday.", "اتوار کو وہ پانی دینا بھول گئی۔"]],
          [[`${PASSAGE} What does “drooping” mean?`, `${PASSAGE} “drooping” کا مطلب کیا ہے؟`], ["Growing fast", "Turning red", "Hanging down", "Falling asleep"], 2, ["Dry leaves hang down.", "سوکھے پتے نیچے لٹک جاتے ہیں۔"]],
        ],
      },
    ],
    urdu: [
      {
        code: "u6-idioms",
        name: ["Idioms", "محاورے"],
        practice: ["Ask an older family member for three Urdu idioms. Use each in a sentence.", "گھر کے کسی بڑے سے تین محاورے پوچھیں۔ ہر ایک کو جملے میں استعمال کریں۔"],
        questions: [
          [["What does “باغ باغ ہونا” mean?", "“باغ باغ ہونا” کا مطلب کیا ہے؟"], [["To be very happy", "بہت خوش ہونا"], ["To plant trees", "درخت لگانا"], ["To be tired", "تھک جانا"], ["To get lost", "راستہ بھولنا"]], 0, ["It means to be filled with joy.", "اس کا مطلب خوشی سے بھر جانا ہے۔"]],
          [["What does “نو دو گیارہ ہونا” mean?", "“نو دو گیارہ ہونا” کا مطلب کیا ہے؟"], [["To count", "گنتی کرنا"], ["To fight", "لڑنا"], ["To run away", "بھاگ جانا"], ["To be late", "دیر کرنا"]], 2, ["It means to run away quickly.", "اس کا مطلب فوراً بھاگ جانا ہے۔"]],
          [["What does “آنکھیں کھلنا” mean as an idiom?", "محاورے کے طور پر “آنکھیں کھلنا” کا مطلب کیا ہے؟"], [["To feel sleepy", "نیند آنا"], ["To realise the truth", "حقیقت کا پتا چلنا"], ["To cry", "رونا"], ["To be angry", "غصہ ہونا"]], 1, ["It means to finally understand something.", "اس کا مطلب کسی بات کی حقیقت سمجھ جانا ہے۔"]],
        ],
      },
      {
        code: "u6-gender",
        name: ["Masculine and feminine", "مذکر مونث"],
        practice: ["Write ten Urdu words. Mark each as masculine or feminine by using it with “اچھا” or “اچھی”.", "دس الفاظ لکھیں۔ “اچھا” یا “اچھی” لگا کر بتائیں کہ ہر ایک مذکر ہے یا مونث۔"],
        questions: [
          [["Choose the feminine of “شیر”.", "“شیر” کی مونث چنیں۔"], ["شیرا", "شیرنی", "شیری", "شیران"], 1, ["شیر ← شیرنی", "شیر ← شیرنی"]],
          [["Choose the feminine of “استاد”.", "“استاد” کی مونث چنیں۔"], ["استانی", "استادا", "اساتذہ", "استادنی"], 0, ["استاد ← استانی", "استاد ← استانی"]],
          [["Which word is feminine?", "کون سا لفظ مونث ہے؟"], ["دروازہ", "پنکھا", "گھر", "کرسی"], 3, ["We say “کرسی اچھی ہے”.", "ہم کہتے ہیں “کرسی اچھی ہے”۔"]],
        ],
      },
    ],
  },
};

export function seedQuizzes(db: DB, subject: SubjectIds) {
  for (const classLevel of [5, 6] as const)
    for (const [code, list] of Object.entries(BANK[classLevel])) {
      const subjectId = subject[code as SubjectCode];
      const quiz = db.insert(quizzes).values({ classLevel, subjectId }).returning().get();
      for (const t of list) {
        const topic = db.insert(topics).values({ code: t.code, subjectId, name: l10n(t.name), practice: l10n(t.practice) }).returning().get();
        for (const [prompt, options, correctIndex, why] of t.questions)
          db.insert(questions)
            .values({ quizId: quiz.id, topicId: topic.id, prompt: l10n(prompt), options: options.map(l10n), correctIndex, explanation: l10n(why) })
            .run();
      }
    }
}
