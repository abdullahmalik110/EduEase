import type { CareerGoal, CareerNode } from "@/lib/types";

const node = (
  id: string, title: string, note: string, duration: string, target: number,
  subjects: string[], entry: string, about: string, alt = false,
): CareerNode => ({ id, title, note, duration, target, subjects, entry, about, alt });

const matricBio = node("matric-bio", "Matric Science", "with Biology", "2 years", 1000,
  ["Biology", "Chemistry", "Physics", "Mathematics"], "Pass class 8",
  "Classes 9 and 10. This group keeps both medical and engineering routes open.");
const matricCs = node("matric-cs", "Matric Science", "with Computer", "2 years", 1000,
  ["Computer Science", "Mathematics", "Physics", "Chemistry"], "Pass class 8",
  "Classes 9 and 10, with an early start in programming.");

export const GOALS: CareerGoal[] = [
  {
    id: "doctor", title: "Doctor", tagline: "Treat patients, from matric to a specialist post",
    levels: [
      [matricBio],
      [
        node("fsc-med", "FSc", "Pre-Medical", "2 years", 1800, ["Biology", "Chemistry", "Physics"], "Matric Science", "Classes 11 and 12. Your FSc marks and the entry test both count for a medical seat."),
        node("nursing-asst", "Nursing Assistant", "Certified", "2 years", 1200, ["Biology", "Patient care", "First aid"], "Matric Science with Biology", "A shorter route into hospital work, with paid roles soon after matric.", true),
      ],
      [
        node("mbbs", "MBBS", "Medical college", "5 years", 2600, ["Anatomy", "Physiology", "Pharmacology", "Clinical rotations"], "FSc Pre-Medical and the MDCAT entry test", "The degree to become a doctor, followed by a one-year house job. Seats are few, so keep a second choice. PMDC sets the minimum marks each year."),
        node("bsn", "BS Nursing", "or Pharmacy, DPT", "4 to 5 years", 2000, ["Biology", "Chemistry", "Clinical practice"], "FSc Pre-Medical", "Strong health careers that use the same FSc subjects.", true),
      ],
      [
        node("house", "Specialist", "FCPS or MD, MS", "4 to 5 years", 3200, ["Medicine", "Surgery", "Paediatrics"], "MBBS, house job and a PMDC licence", "Hospital training in one field, such as heart, child or eye care."),
        node("public-health", "Public health", "Masters", "2 years", 2800, ["Epidemiology", "Statistics", "Health policy"], "MBBS or a health degree", "Plan vaccination, clean water and disease control for whole districts.", true),
        node("nurse-lead", "Nurse leader", "Registered", "Work route", 2400, ["Ward management", "Critical care"], "BS Nursing and a PNMC licence", "Lead a ward, teach or work in intensive care.", true),
      ],
    ],
    links: [["matric-bio", "fsc-med"], ["matric-bio", "nursing-asst"], ["fsc-med", "mbbs"], ["fsc-med", "bsn"], ["mbbs", "house"], ["mbbs", "public-health"], ["bsn", "nurse-lead"], ["bsn", "public-health"]],
  },
  {
    id: "ai", title: "AI Engineer", tagline: "Build systems that learn from data",
    levels: [
      [matricCs],
      [
        node("ics", "ICS", "Physics or Statistics", "2 years", 1700, ["Computer Science", "Mathematics", "Physics or Statistics"], "Matric", "The most direct college route into computing degrees."),
        node("fsc-eng", "FSc", "Pre-Engineering", "2 years", 1700, ["Mathematics", "Physics", "Chemistry"], "Matric Science", "Keeps engineering and computing open at the same time."),
        node("dit", "Short IT courses", "Public skills centres", "3 to 6 months", 1100, ["Web basics", "Python", "Freelancing"], "Class 8 or matric, by course", "Learn one skill and start earning while you study.", true),
      ],
      [
        node("bsai", "BS Artificial Intelligence", "University", "4 years", 2400, ["Linear algebra", "Programming", "Machine learning", "Statistics"], "Intermediate with Mathematics and a university entry test", "Maths first, then learning systems, language and vision."),
        node("bscs", "BS Computer Science", "or Software", "4 years", 2200, ["Algorithms", "Databases", "Networks"], "Intermediate with Mathematics and a university entry test", "A broader degree that also leads to AI through electives.", true),
      ],
      [
        node("ml", "Machine learning", "Engineer", "Career", 3000, ["Deep learning", "Cloud", "Data pipelines"], "BS AI or BS CS and a project portfolio", "Build and run models for health, farming and Urdu language tools."),
        node("research", "AI research", "MS, then PhD", "2 to 6 years", 3300, ["Research methods", "Advanced maths"], "BS degree with strong grades", "Create new methods at a university or lab.", true),
        node("dev", "Software developer", "or freelancer", "Career", 1900, ["Web apps", "Mobile apps"], "Skills and a portfolio", "Work for a Lahore software house or clients abroad.", true),
      ],
    ],
    links: [["matric-cs", "ics"], ["matric-cs", "fsc-eng"], ["matric-cs", "dit"], ["ics", "bsai"], ["ics", "bscs"], ["fsc-eng", "bsai"], ["fsc-eng", "bscs"], ["dit", "dev"], ["bsai", "ml"], ["bsai", "research"], ["bscs", "ml"], ["bscs", "dev"]],
  },
  {
    id: "civil", title: "Civil Servant", tagline: "Serve the public through the CSS or PMS exam",
    levels: [
      [node("matric-any", "Matric", "Science or Arts", "2 years", 900, ["English", "Urdu", "Pakistan Studies", "Islamiyat"], "Pass class 8", "Any group works. Read widely and write often in English and Urdu.")],
      [
        node("fa", "FA", "Humanities", "2 years", 1500, ["Economics", "Civics", "History", "English"], "Matric, any group", "Builds the reading and essay skills that the exams test."),
        node("fsc-any", "FSc or ICS", "Any group", "2 years", 1500, ["Three science subjects", "English"], "Matric Science", "Many officers start in science. The exam is open to every field.", true),
      ],
      [
        node("bs-ir", "Bachelor's degree", "Any subject", "4 years", 2200, ["Political Science", "Economics", "Law", "Public Administration"], "Intermediate", "CSS asks for at least a second division degree. Pick a subject you can also offer in the exam."),
        node("llb", "LLB", "Law degree", "4 to 5 years", 2300, ["Constitutional law", "Criminal law"], "Intermediate and the law admission test", "Opens the bar and the judiciary, as well as the civil service.", true),
      ],
      [
        node("css", "CSS officer", "Federal exam by FPSC", "Exam and training", 3000, ["Essay", "Current affairs", "Optional papers"], "Degree, usual age 21 to 30, a screening test, written papers and interview", "Join groups such as Administrative, Police, Foreign or Customs."),
        node("pms", "PMS officer", "Punjab exam by PPSC", "Exam and training", 2700, ["General knowledge", "Urdu", "Optional papers"], "Degree and Punjab domicile", "Serve in district and provincial government in Punjab.", true),
        node("judge", "Lawyer or judge", "Judiciary route", "Career", 2800, ["Court practice", "Judicial exam"], "LLB, bar licence and court practice", "Represent people in court, or sit the judicial exam.", true),
      ],
    ],
    links: [["matric-any", "fa"], ["matric-any", "fsc-any"], ["fa", "bs-ir"], ["fa", "llb"], ["fsc-any", "bs-ir"], ["fsc-any", "llb"], ["bs-ir", "css"], ["bs-ir", "pms"], ["llb", "css"], ["llb", "judge"]],
  },
  {
    id: "technician", title: "Skilled Technician", tagline: "Earn sooner with a diploma or a trade",
    levels: [
      [node("matric-sci", "Matric", "Science or Tech", "2 years", 800, ["Mathematics", "Physics", "Workshop skills"], "Pass class 8", "Some public schools also teach a trade alongside matric.")],
      [
        node("dae", "DAE diploma", "Associate Engineer", "3 years", 1500, ["Electrical, civil or mechanical", "Applied maths", "Drawing"], "Matric Science", "A technical diploma. You can work after it or go on to university."),
        node("trade", "Trade certificate", "Vocational centre", "3 to 12 months", 900, ["Solar and electrical", "Welding", "Plumbing"], "By course, often class 8 or matric", "Hands-on training in one trade, for work soon after.", true),
      ],
      [
        node("btech", "BTech", "Engineering technology", "4 years", 2100, ["Power systems", "Automation"], "DAE or intermediate, by university", "A degree that builds on the diploma."),
        node("tech-job", "Technician job", "Factory or utility", "Career", 1700, ["Site safety", "Maintenance"], "DAE", "Work in power, construction or manufacturing.", true),
      ],
      [
        node("super", "Site supervisor", "Team lead", "Career", 2500, ["Planning", "Quality control"], "BTech or experience", "Run a team on a site or a production line."),
        node("own", "Own business", "Solar, repair, build", "Career", 2000, ["Costing", "Customer care"], "A trade and some savings", "Many technicians open their own shop within a few years.", true),
      ],
    ],
    links: [["matric-sci", "dae"], ["matric-sci", "trade"], ["dae", "btech"], ["dae", "tech-job"], ["trade", "own"], ["btech", "super"], ["tech-job", "super"], ["tech-job", "own"]],
  },
];
