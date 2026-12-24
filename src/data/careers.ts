import type { CareerField, CareerRoute, CareerStop, ClosedRoute, RuleSource } from "@/lib/types";

/** The day every rule below was last compared with its source. */
export const RULES_CHECKED = "24 December 2026";

const official = (label: string, url: string): RuleSource => ({ label, url, kind: "official" });
const news = (label: string, url: string): RuleSource => ({ label, url, kind: "news" });

const S = {
  computing: official("Computing council (NCEAC) notice, April 2026", "https://nceac.org.pk/Documents/Alerts/AlertDocuments/Admission%20Criteria.pdf"),
  uetTaxila: official("UET Taxila eligibility, 2026", "https://admissions.uettaxila.edu.pk/Admission_Eligibility.php"),
  uetLahore: official("UET Lahore admission questions, 2026", "https://admission.uet.edu.pk/faqs"),
  medical: news("APP report on PMDC rules, 2026-27", "https://www.app.com.pk/?p=1298899"),
  premedEngineering: news("ProPakistani on the PEC decision, July 2024", "https://propakistani.pk/2024/07/15/pre-medical-students-can-now-enroll-in-engineering-degrees/"),
  icsEngineering: news("Eduvision on the PEC rule, June 2023", "https://www.eduvision.edu.pk/edu_news/pec-declares-ics-students-eligible-for-admissions-to-all-engineering-programs-news-3883"),
  artsToScience: news("Dawn on the IBCC decision", "https://www.dawn.com/news/1960861"),
  artsAnyGroup: news("ProPakistani on the IBCC decision, December 2025", "https://propakistani.pk/2025/12/09/new-admission-policy-announced-for-arts-students-across-pakistan/"),
  artsDae: news("Pakistan Observer on the PBTE decision, January 2026", "https://pakobserver.net/good-news-for-matric-students-of-arts-group-in-punjab/"),
  nursing: official("Nursing council (PNMC), degree rules", "https://pnmc.gov.pk/degree-programs/"),
  nursingDiploma: official("Nursing council (PNMC), diploma rules", "https://pnmc.gov.pk/admission-criteria/"),
  pharmacy: official("University of the Punjab, Pharm-D", "https://pu.edu.pk/program/show/3801/Pharm.D-Morning.html"),
  physio: official("University of Sargodha, DPT", "https://su.edu.pk/course/Doctor-of-Physical-Therapy"),
  bahawalpur: official("Islamia University of Bahawalpur, eligibility", "https://www.iub.edu.pk/index.php/eligibility-criteria"),
  accounting: official("ICAP, full-time route", "https://icap.org.pk/do-ca/entry-routes/full-time-scheme"),
  law: news("ProPakistani on the HEC law test, October 2026", "https://propakistani.pk/2026/10/07/hec-opens-registration-for-law-admission-test/"),
  css: official("FPSC notice for CSS 2027", "https://www.fpsc.gov.pk/uploads/content/1785753970885_MPT_CE-2027.pdf"),
  pms: news("Daily Pakistan on the PPSC notice, November 2026", "https://en.dailypakistan.com.pk/10-Nov-2026/ppsc-announces-45-pms-officer-vacancies-paper-pattern-age-limit-and-dealine"),
  teaching: news("Ilmkidunya, B.Ed eligibility", "https://www.ilmkidunya.com/bachelor-education/eligibility-criteria.aspx"),
  secondStart: news("HEC Undergraduate Education Policy 2023, shared copy", "https://www.slideshare.net/mga_pk/hec-undergraduate-education-policy-2023-pdf"),
};

const stop = (id: string, level: CareerStop["level"], title: string, note: string, duration: string, target: number, subjects: string[], about: string): CareerStop =>
  ({ id, level, title, note, duration, target, subjects, about });

export const STOPS: CareerStop[] = [
  stop("sci-bio", 0, "Matric Science", "with Biology", "2 years", 1000, ["Biology", "Chemistry", "Physics", "Mathematics"], "Classes 9 and 10. This group keeps the most routes open."),
  stop("sci-cs", 0, "Matric Science", "with Computer", "2 years", 1000, ["Computer Science", "Chemistry", "Physics", "Mathematics"], "Classes 9 and 10, with an early start in programming."),
  stop("arts", 0, "Matric Arts", "Humanities group", "2 years", 900, ["General Science", "General Mathematics", "Two elective subjects"], "Classes 9 and 10. Since the 2026 exams, arts students may also ask for a science group after matric."),

  stop("premed", 1, "FSc Pre-Medical", "Classes 11 and 12", "2 years", 1800, ["Biology", "Chemistry", "Physics"], "The route to medicine and health degrees. It is not a dead end: computing and engineering are open too, with extra mathematics."),
  stop("preeng", 1, "FSc Pre-Engineering", "Classes 11 and 12", "2 years", 1700, ["Mathematics", "Physics", "Chemistry"], "Opens engineering, computing, business and law."),
  stop("ics", 1, "ICS", "Classes 11 and 12", "2 years", 1700, ["Computer Science", "Mathematics", "Physics"], "The most direct route to computing. With Physics it also opens engineering."),
  stop("icom", 1, "I.Com", "Classes 11 and 12", "2 years", 1500, ["Accounting", "Commerce", "Economics", "Business Mathematics"], "Business subjects for accounting, banking and trade."),
  stop("fa", 1, "FA", "Classes 11 and 12", "2 years", 1500, ["English", "Economics", "Civics", "History"], "Reading and writing subjects for law, teaching, media and public service."),
  stop("dae", 1, "DAE diploma", "Associate Engineer", "3 years", 1500, ["Electrical, civil or mechanical", "Applied mathematics", "Drawing"], "A technical diploma. Work straight after it, or go on to a degree."),
  stop("health-dip", 1, "Health diploma", "Nursing assistant or health visitor", "2 years", 1200, ["Patient care", "Biology", "First aid"], "The Nursing Assistant and Lady Health Visitor diplomas are for women. Ages 14 to 35."),
  stop("trade", 1, "Short skills course", "Trade or IT", "3 to 12 months", 900, ["Solar and electrical", "Welding", "Web and design"], "Learn one skill at a public centre and start to earn soon."),

  stop("mbbs", 2, "MBBS or BDS", "Doctor or dentist", "4 to 5 years", 2600, ["Anatomy", "Physiology", "Pharmacology"], "MBBS takes five years and BDS four, then a one-year house job. Merit is 50% MDCAT, 40% FSc and 10% matric. Seats are few, so keep a second choice."),
  stop("pharmd", 2, "Pharm-D", "Pharmacy", "5 years", 2200, ["Chemistry", "Pharmacology", "Biology"], "Learn how medicines are made, checked and given."),
  stop("dpt", 2, "DPT", "Physiotherapy", "5 years", 2100, ["Anatomy", "Exercise science", "Clinical practice"], "Help people move again after injury or illness."),
  stop("bsn", 2, "BS Nursing", "Registered nurse", "4 years", 2000, ["Patient care", "Biology", "Clinical practice"], "Open to men and women. Ages 14 to 35."),
  stop("agri", 2, "Agriculture or DVM", "Crops and animals", "4 to 5 years", 2000, ["Biology", "Chemistry", "Animal or crop science"], "DVM trains animal doctors and needs Pre-Medical. Agriculture also takes Pre-Engineering."),
  stop("bscs", 2, "BS Computer Science", "or AI, Software, Data", "4 years", 2200, ["Programming", "Mathematics", "Data", "Machine learning"], "One rule covers all computing degrees: 50% marks, with Mathematics studied before or in the first year."),
  stop("eng", 2, "BSc Engineering", "Civil, electrical, mechanical", "4 years", 2400, ["Mathematics", "Physics", "Design"], "A professional degree. Graduates register with the Engineering Council."),
  stop("engtech", 2, "Engineering Technology", "BS degree", "4 years", 2100, ["Power systems", "Automation", "Workshop practice"], "A hands-on degree that builds on the DAE."),
  stop("bba", 2, "BBA or BS Commerce", "Business degree", "4 years", 1900, ["Management", "Finance", "Marketing"], "For business, banking and running your own company."),
  stop("ca", 2, "Chartered Accountancy", "CA, by ICAP", "About 5 years", 2500, ["Accounting", "Tax", "Audit", "Business law"], "Exams and paid office training together."),
  stop("llb", 2, "LLB", "Law degree", "4 years", 2300, ["Constitutional law", "Criminal law", "Contract law"], "The Supreme Court cut the degree from five years to four in June 2025. Check which plan your university follows."),
  stop("bs", 2, "BS degree", "Economics, English, Psychology", "4 years", 2000, ["Your chosen subject", "Research", "Writing"], "A wide choice of subjects. Pick one you can also offer in the CSS exam if you want public service."),
  stop("bed", 2, "B.Ed", "Teaching degree", "4 years", 1900, ["Teaching methods", "Child development", "Your school subject"], "The direct degree for school teachers."),
  stop("design", 2, "Design or media", "Fine arts, film, journalism", "4 years", 1900, ["Drawing", "Storytelling", "Digital tools"], "Most places ask for a portfolio or an aptitude test."),

  stop("doctor", 3, "Doctor", "then specialist", "Career", 3200, ["Medicine", "Surgery", "Child health"], "Finish the house job and get a PMDC licence. FCPS or MD training after that makes you a specialist."),
  stop("pharmacist", 3, "Pharmacist", "Hospital or industry", "Career", 2600, ["Medicine safety", "Quality control"], "Work in hospitals, factories, pharmacies or drug inspection."),
  stop("physio", 3, "Physiotherapist", "Hospital or clinic", "Career", 2500, ["Rehabilitation", "Sports injury"], "Work in a hospital, with a sports team or in your own clinic."),
  stop("nurse", 3, "Nurse", "Ward to nurse leader", "Career", 2400, ["Critical care", "Ward management"], "Register with the nursing council, then specialise, teach or lead a ward."),
  stop("health-worker", 3, "Health worker", "Clinic and community", "Career", 1600, ["Mother and child health", "First aid"], "Support families and patients in clinics and at home."),
  stop("agri-job", 3, "Vet or farm scientist", "Field and lab", "Career", 2400, ["Animal health", "Seeds and soil"], "Work with farmers, food companies or the livestock department."),
  stop("dev", 3, "Software developer", "Company or freelance", "Career", 2300, ["Web and mobile apps", "Teamwork"], "Work for a software house or clients abroad. A portfolio matters as much as the degree."),
  stop("ai-eng", 3, "AI engineer", "Machine learning and data", "Career", 3000, ["Deep learning", "Statistics", "Data pipelines"], "Build systems that learn from data, for health, farming or Urdu language tools."),
  stop("engineer", 3, "Engineer", "Registered with PEC", "Career", 2800, ["Site work", "Design", "Safety"], "Design and build roads, power systems and machines."),
  stop("technologist", 3, "Plant or site manager", "Industry", "Career", 2400, ["Planning", "Quality control"], "Run the team that keeps a factory or a site working."),
  stop("technician", 3, "Technician", "or your own workshop", "Career", 1700, ["Installation", "Repair", "Costing"], "Work in power, construction or repair. Many open their own shop."),
  stop("accountant", 3, "Accountant", "Audit, tax and finance", "Career", 2900, ["Audit", "Tax", "Reporting"], "Look after the money of companies, banks and public bodies."),
  stop("manager", 3, "Business or bank job", "or your own company", "Career", 2200, ["Sales", "Finance", "People"], "Manage a branch, a product or your own business."),
  stop("lawyer", 3, "Lawyer or judge", "Bar and judiciary", "Career", 2800, ["Court practice", "Drafting"], "Get a bar licence to practise. Judicial exams come after some years of court work."),
  stop("officer", 3, "CSS or PMS officer", "Civil service exam", "Career", 3000, ["Essay", "Current affairs", "Optional papers"], "Any bachelor's degree is enough to apply. The tree shows the most common ones."),
  stop("teacher", 3, "Teacher", "School or college", "Career", 2100, ["Lesson planning", "Your subject"], "Punjab plans a teaching licence test for all school teachers, so check the current rule before you apply."),
  stop("creative", 3, "Designer or journalist", "Studio, news or freelance", "Career", 2000, ["Portfolio", "Digital tools"], "Work for a studio, a newsroom or your own clients."),
];

const LAT = "Pass the HEC Law Admission Test with at least 50 out of 100, after class 12.";
const MATHS_LATER = "50% marks, the university's entry test, and two mathematics courses (6 credits) in the first year if you did not study Mathematics.";
const CA = "60% marks in class 12. With 50% to 59%, first pass the ICAP qualifying test.";
const ANY_GROUP = "Any class 12 group. Each university sets its own marks and test.";
const CSS = "A bachelor's degree, second division or better. CSS: age 21 to 30, a screening test, written papers and an interview.";

const route = (from: string, to: string, how: CareerRoute["how"], needs: string, source?: RuleSource): CareerRoute => ({ from, to, how, needs, source });
const fromAll = (froms: string[], to: string, how: CareerRoute["how"], needs: string, source?: RuleSource) => froms.map((from) => route(from, to, how, needs, source));

export const ROUTES: CareerRoute[] = [
  route("sci-bio", "premed", "direct", "Pass matric. Colleges choose by marks."),
  route("sci-bio", "preeng", "direct", "Pass matric with Mathematics. Colleges choose by marks."),
  route("sci-bio", "ics", "direct", "Pass matric. Colleges choose by marks."),
  route("sci-cs", "preeng", "direct", "Pass matric. Colleges choose by marks."),
  route("sci-cs", "ics", "direct", "Pass matric. Colleges choose by marks."),
  route("sci-cs", "premed", "switch", "Ask the college first. You start Biology without the matric base."),
  route("arts", "premed", "switch", "Allowed from the 2026 class 11 and 12 exams. The board or college may set minimum marks or an aptitude test.", S.artsToScience),
  route("arts", "preeng", "switch", "Allowed from the 2026 class 11 and 12 exams. The board or college may set minimum marks or an aptitude test.", S.artsToScience),
  route("arts", "ics", "switch", "Arts students may now choose any group. Ask your college how it applies the rule.", S.artsAnyGroup),
  ...fromAll(["sci-bio", "sci-cs", "arts"], "icom", "direct", "Pass matric in any group."),
  ...fromAll(["sci-bio", "sci-cs", "arts"], "fa", "direct", "Pass matric in any group."),
  ...fromAll(["sci-bio", "sci-cs"], "dae", "direct", "Matric Science. Government colleges have age limits for morning classes."),
  route("arts", "dae", "switch", "Punjab opened the DAE to arts students in January 2026.", S.artsDae),
  route("sci-bio", "health-dip", "direct", "Matric Science with 45%, including Biology, Chemistry and Physics.", S.nursingDiploma),
  ...fromAll(["sci-bio", "sci-cs", "arts"], "trade", "direct", "By course. Many take students after class 8 or matric."),

  route("premed", "mbbs", "test", "60% in FSc with Biology and Chemistry, and a pass in the MDCAT: 55% for MBBS, 50% for BDS.", S.medical),
  route("premed", "pharmd", "direct", "60% in FSc Pre-Medical. Some universities also hold a test.", S.pharmacy),
  route("premed", "dpt", "direct", "60% in FSc Pre-Medical. Some universities also hold a test.", S.physio),
  route("premed", "bsn", "direct", "50% in FSc Pre-Medical, with Biology.", S.nursing),
  route("premed", "agri", "test", "FSc Pre-Medical and the university's test.", S.bahawalpur),
  route("preeng", "agri", "test", "For Agriculture, not DVM: FSc Pre-Engineering and the university's test.", S.bahawalpur),
  route("premed", "bscs", "switch", MATHS_LATER, S.computing),
  ...fromAll(["icom", "fa"], "bscs", "switch", `${MATHS_LATER} Not every university takes this group.`, S.computing),
  ...fromAll(["ics", "preeng"], "bscs", "test", "50% marks with Mathematics, and the university's entry test.", S.computing),
  route("dae", "bscs", "switch", "50% marks. Some universities accept the DAE, such as UET Taxila.", S.uetTaxila),
  route("preeng", "eng", "test", "60% marks and an entry test such as ECAT.", S.uetTaxila),
  route("ics", "eng", "switch", "60% marks with Physics and Mathematics, the entry test, and a Chemistry course in the first semester.", S.icsEngineering),
  route("premed", "eng", "switch", "60% marks, an eight-week course in subjects such as Mathematics, then a separate entry test. Up to 40% of seats, where the university offers it.", S.premedEngineering),
  route("dae", "eng", "test", "60% in a matching DAE, and the entry test.", S.uetTaxila),
  ...fromAll(["dae", "preeng", "ics"], "engtech", "test", "50% marks. Some universities also want an entry test.", S.uetTaxila),
  ...fromAll(["icom", "fa", "premed", "preeng", "ics"], "bba", "direct", ANY_GROUP, S.bahawalpur),
  ...fromAll(["icom", "fa", "premed", "preeng", "ics"], "ca", "direct", CA, S.accounting),
  ...fromAll(["fa", "icom", "premed", "preeng", "ics"], "llb", "test", LAT, S.law),
  ...fromAll(["fa", "icom", "premed", "preeng", "ics"], "bs", "direct", ANY_GROUP, S.bahawalpur),
  ...fromAll(["fa", "icom", "premed", "preeng", "ics"], "bed", "direct", ANY_GROUP, S.bahawalpur),
  ...fromAll(["fa", "icom", "premed", "preeng", "ics"], "design", "direct", ANY_GROUP, S.bahawalpur),

  route("mbbs", "doctor", "direct", "A one-year house job and a PMDC licence."),
  route("pharmd", "pharmacist", "direct", "Registration with the Pharmacy Council."),
  route("dpt", "physio", "direct", "Your degree and clinical training."),
  route("bsn", "nurse", "direct", "Registration with the nursing council."),
  route("health-dip", "health-worker", "direct", "Registration with the nursing council."),
  route("agri", "agri-job", "direct", "Your degree. Vets also register with the veterinary council."),
  route("bscs", "dev", "direct", "Your degree and a few finished projects."),
  route("bscs", "ai-eng", "direct", "Strong mathematics, machine learning courses and projects."),
  route("trade", "dev", "switch", "An IT course and a portfolio. Many freelancers start this way."),
  route("eng", "engineer", "direct", "Registration with the Engineering Council."),
  route("engtech", "technologist", "direct", "Your degree and time on site."),
  route("dae", "technician", "direct", "Your diploma."),
  route("trade", "technician", "direct", "A trade certificate and practice."),
  route("bba", "manager", "direct", "Your degree. Banks hold their own tests."),
  route("ca", "accountant", "direct", "Pass the ICAP exams and finish the training."),
  route("bba", "accountant", "switch", "Add a professional qualification such as ACCA or CA."),
  route("llb", "lawyer", "direct", "A bar licence, then court practice."),
  ...fromAll(["bs", "llb", "bba"], "officer", "test", CSS, S.css),
  route("bed", "officer", "test", "A second division degree and Punjab domicile for PMS. Age 21 to 30, raised to 32 for the 2026 exam.", S.pms),
  route("bed", "teacher", "direct", "Your degree. Public schools choose by merit."),
  route("bs", "teacher", "switch", "Add a B.Ed of one and a half years after a four-year degree.", S.teaching),
  route("design", "creative", "direct", "A strong portfolio."),
  route("bs", "creative", "switch", "Writing samples or a portfolio."),
];

export const CLOSED: ClosedRoute[] = ["preeng", "ics", "icom", "fa"].map((from) => ({
  from, to: "mbbs", why: "MBBS needs class 12 passes in Biology and Chemistry.", source: S.medical,
}));

export const FIELDS: CareerField[] = [
  { id: "health", title: "Medicine", tagline: "Every route into health care, and the way out to computing if you change your mind.", ends: ["doctor", "pharmacist", "physio", "nurse", "agri-job", "health-worker"], exits: ["bscs", "ai-eng", "dev"] },
  { id: "computing", title: "Computing and AI", tagline: "Open to more students than most people think, Pre-Medical included.", ends: ["ai-eng", "dev"] },
  { id: "engineering", title: "Engineering", tagline: "From FSc, ICS or a diploma to a professional degree.", ends: ["engineer", "technologist"] },
  { id: "business", title: "Business", tagline: "Accounting, banking or your own company, from any group.", ends: ["accountant", "manager"] },
  { id: "law", title: "Law and government", tagline: "The bar, the courts, and the CSS and PMS exams.", ends: ["lawyer", "officer"] },
  { id: "teaching", title: "Teaching and media", tagline: "Teach, write or design.", ends: ["teacher", "creative"] },
  { id: "trades", title: "Skilled work", tagline: "Earn sooner, and keep the door to a degree open.", ends: ["technician", "health-worker", "technologist"] },
];

/** Changes of field that students ask about most. */
export const SWITCHES: { from: string; to: string; label: string }[] = [
  { from: "premed", to: "bscs", label: "Pre-Medical to Computer Science" },
  { from: "premed", to: "eng", label: "Pre-Medical to Engineering" },
  { from: "ics", to: "eng", label: "ICS to Engineering" },
  { from: "arts", to: "premed", label: "Matric Arts to Pre-Medical" },
  { from: "dae", to: "eng", label: "DAE to Engineering" },
];

export const SECOND_STARTS: { title: string; text: string; source: RuleSource }[] = [
  { title: "You stopped after two years", text: "An associate degree with a CGPA of 2.00 can join the fifth semester of a BS. A bridging semester comes first if the subject changes.", source: S.secondStart },
  { title: "You have an old BA or BSc", text: "With 45% you can join the fifth semester of a BS after a bridging semester.", source: S.secondStart },
  { title: "Your FSc marks were low", text: "Nursing and computing ask for 50%, not 60%. You can also repeat papers to improve your marks.", source: S.nursing },
];

export const stopById = (id: string) => STOPS.find((s) => s.id === id)!;
