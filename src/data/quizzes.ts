import type { Quiz, QuizQuestion, SubjectId } from "@/lib/types";

export const QUIZZES: Record<SubjectId, Quiz> = {
  physics9: {
    id: "physics9", classLevel: 9, subject: "Physics", scope: "Class 9, Punjab syllabus",
    questions: [
      { topic: "Measurement", prompt: "Which of these is a base quantity in the SI system?", options: ["Speed", "Force", "Mass", "Area"], answer: 2, why: "Mass is a base quantity, measured in kilograms. The others are worked out from base quantities." },
      { topic: "Kinematics", prompt: "A bus starts from rest and reaches 20 m/s in 10 s. What is its acceleration?", options: ["0.5 m/s²", "2 m/s²", "10 m/s²", "200 m/s²"], answer: 1, why: "Acceleration is change in velocity over time: 20 ÷ 10 = 2 m/s²." },
      { topic: "Dynamics", prompt: "A force of 12 N acts on a 3 kg trolley with no friction. What is its acceleration?", options: ["4 m/s²", "9 m/s²", "15 m/s²", "36 m/s²"], answer: 0, why: "From F = ma, a = 12 ÷ 3 = 4 m/s²." },
      { topic: "Work and energy", prompt: "A stone is lifted higher at a steady speed. Which energy increases?", options: ["Kinetic energy", "Sound energy", "Nuclear energy", "Gravitational potential energy"], answer: 3, why: "Speed is steady, so kinetic energy stays the same. Height increases, so gravitational potential energy grows." },
      { topic: "Pressure", prompt: "Why does a sharp knife cut better than a blunt one?", options: ["It is heavier", "Its edge has a smaller area, so the pressure is greater", "Its edge has a larger area", "It has less friction with air"], answer: 1, why: "Pressure is force divided by area. The same push on a smaller area gives more pressure." },
      { topic: "Measurement", prompt: "How many metres are in 2.5 kilometres?", options: ["25", "250", "2500", "25000"], answer: 2, why: "One kilometre is 1000 metres, so 2.5 × 1000 = 2500." },
      { topic: "Kinematics", prompt: "What does the slope of a distance and time graph show?", options: ["Speed", "Force", "Mass", "Acceleration"], answer: 0, why: "Slope is distance divided by time, which is speed." },
      { topic: "Dynamics", prompt: "Passengers lean forward when a bus stops suddenly. What causes this?", options: ["Friction", "Inertia", "Gravity", "Air pressure"], answer: 1, why: "The body tends to keep moving at the same speed. That tendency is inertia." },
      { topic: "Work and energy", prompt: "A 50 N force moves a box 4 m in the direction of the force. How much work is done?", options: ["12.5 J", "46 J", "54 J", "200 J"], answer: 3, why: "Work is force times distance: 50 × 4 = 200 J." },
      { topic: "Density", prompt: "A block has a mass of 600 g and a volume of 200 cm³. What is its density?", options: ["0.33 g/cm³", "3 g/cm³", "400 g/cm³", "800 g/cm³"], answer: 1, why: "Density is mass over volume: 600 ÷ 200 = 3 g/cm³." },
    ],
  },
  maths9: {
    id: "maths9", classLevel: 9, subject: "Mathematics", scope: "Class 9, Punjab syllabus",
    questions: [
      { topic: "Logarithms", prompt: "What is log₁₀ 1000?", options: ["2", "3", "10", "100"], answer: 1, why: "10³ = 1000, so the logarithm to base 10 is 3." },
      { topic: "Sets", prompt: "A = {1, 2, 3, 4} and B = {3, 4, 5}. What is A ∩ B?", options: ["{1, 2}", "{5}", "{1, 2, 3, 4, 5}", "{3, 4}"], answer: 3, why: "The intersection holds only the members found in both sets: 3 and 4." },
      { topic: "Factorisation", prompt: "Factorise x² − 9.", options: ["(x − 3)(x + 3)", "(x − 3)²", "(x + 9)(x − 1)", "x(x − 9)"], answer: 0, why: "This is a difference of two squares: x² − 3² = (x − 3)(x + 3)." },
      { topic: "Coordinate geometry", prompt: "What is the distance between (0, 0) and (3, 4)?", options: ["7", "12", "5", "25"], answer: 2, why: "Distance = √(3² + 4²) = √25 = 5." },
      { topic: "Trigonometry", prompt: "What is the value of sin 30°?", options: ["1/2", "√3/2", "1", "0"], answer: 0, why: "In a right triangle with a 30° angle, the opposite side is half the hypotenuse." },
      { topic: "Logarithms", prompt: "What is log₂ 8?", options: ["2", "4", "3", "16"], answer: 2, why: "2³ = 8, so the logarithm of 8 to base 2 is 3." },
      { topic: "Sets", prompt: "A = {1, 2} and B = {2, 3}. What is A ∪ B?", options: ["{1, 2, 3}", "{2}", "{1, 3}", "{1, 2, 2, 3}"], answer: 0, why: "The union holds every member of either set, written once." },
      { topic: "Factorisation", prompt: "Factorise x² + 5x + 6.", options: ["(x + 1)(x + 6)", "(x + 2)(x + 3)", "(x − 2)(x − 3)", "(x + 5)(x + 1)"], answer: 1, why: "2 and 3 add to 5 and multiply to 6." },
      { topic: "Coordinate geometry", prompt: "What is the midpoint of (2, 4) and (6, 8)?", options: ["(8, 12)", "(3, 5)", "(2, 2)", "(4, 6)"], answer: 3, why: "Add each pair and halve it: (8 ÷ 2, 12 ÷ 2) = (4, 6)." },
      { topic: "Trigonometry", prompt: "In a right triangle, what is the tangent of an angle?", options: ["Opposite over adjacent", "Opposite over hypotenuse", "Adjacent over hypotenuse", "Hypotenuse over opposite"], answer: 0, why: "Tangent is the opposite side divided by the adjacent side." },
    ],
  },
  chemistry9: {
    id: "chemistry9", classLevel: 9, subject: "Chemistry", scope: "Class 9, Punjab syllabus",
    questions: [
      { topic: "Atomic structure", prompt: "What does the atomic number of an element tell you?", options: ["The number of neutrons", "The number of protons", "The mass in grams", "The number of shells"], answer: 1, why: "Atomic number is the number of protons in the nucleus." },
      { topic: "Bonding", prompt: "How does sodium bond with chlorine in table salt?", options: ["By sharing electrons equally", "By a metallic bond", "By transferring an electron", "They do not bond"], answer: 2, why: "Sodium gives one electron to chlorine. The opposite charges attract and form an ionic bond." },
      { topic: "States of matter", prompt: "What is it called when a solid turns straight into a gas?", options: ["Melting", "Condensation", "Evaporation", "Sublimation"], answer: 3, why: "Sublimation skips the liquid state. Dry ice and naphthalene both do this." },
      { topic: "Acids and bases", prompt: "A solution has a pH of 3. What is it?", options: ["Acidic", "Neutral", "Basic", "Pure water"], answer: 0, why: "Below pH 7 is acidic, 7 is neutral and above 7 is basic at room temperature." },
      { topic: "Chemical formulae", prompt: "How many atoms are in one molecule of H₂SO₄?", options: ["3", "7", "6", "8"], answer: 1, why: "Two hydrogen, one sulphur and four oxygen atoms make seven." },
      { topic: "Atomic structure", prompt: "An atom has 11 protons and 12 neutrons. What is its mass number?", options: ["1", "11", "12", "23"], answer: 3, why: "Mass number is protons plus neutrons: 11 + 12 = 23." },
      { topic: "Bonding", prompt: "What kind of bond holds the atoms in a water molecule together?", options: ["Ionic", "Covalent", "Metallic", "Magnetic"], answer: 1, why: "Oxygen shares electrons with each hydrogen atom, which is covalent bonding." },
      { topic: "States of matter", prompt: "In which state are particles the furthest apart?", options: ["Gas", "Liquid", "Solid", "They are equal"], answer: 0, why: "Gas particles move freely with large spaces between them." },
      { topic: "Acids and bases", prompt: "What forms when an acid reacts with a base?", options: ["Only hydrogen", "A metal", "Salt and water", "Oxygen"], answer: 2, why: "This is neutralisation: acid + base gives salt + water." },
      { topic: "Periodic table", prompt: "What do elements in the same group share?", options: ["The same mass", "The same number of outer electrons", "The same number of neutrons", "The same colour"], answer: 1, why: "Main group elements in one group have the same number of outer shell electrons, so they react in similar ways." },
    ],
  },
  biology12: {
    id: "biology12", classLevel: 12, subject: "Biology", scope: "FSc second year, Punjab syllabus",
    questions: [
      { topic: "Homeostasis", prompt: "Which part of the nephron filters the blood?", options: ["Loop of Henle", "Collecting duct", "Glomerulus", "Ureter"], answer: 2, why: "Blood pressure forces water and small molecules out of the glomerulus into Bowman's capsule." },
      { topic: "Coordination", prompt: "Which hormone lowers blood glucose?", options: ["Insulin", "Glucagon", "Adrenaline", "Thyroxine"], answer: 0, why: "Insulin from the pancreas helps cells take in glucose and helps the liver store it." },
      { topic: "DNA", prompt: "In DNA, adenine pairs with which base?", options: ["Guanine", "Cytosine", "Uracil", "Thymine"], answer: 3, why: "Adenine pairs with thymine, and guanine pairs with cytosine. Uracil is found in RNA." },
      { topic: "Inheritance", prompt: "Two parents are Tt for height, and T is dominant. What share of children are expected to be short?", options: ["None", "One in four", "Half", "Three in four"], answer: 1, why: "Tt × Tt gives TT, Tt, Tt and tt. Only tt is short, which is one in four." },
      { topic: "Ecosystems", prompt: "Which organisms return nutrients from dead matter to the soil?", options: ["Producers", "Herbivores", "Decomposers", "Top carnivores"], answer: 2, why: "Bacteria and fungi break down dead matter and release the nutrients plants need." },
      { topic: "Homeostasis", prompt: "Which hormone makes the kidneys take back more water?", options: ["ADH", "Insulin", "Oestrogen", "Thyroxine"], answer: 0, why: "Antidiuretic hormone makes the collecting ducts more permeable to water." },
      { topic: "Coordination", prompt: "What is the gap between two neurons called?", options: ["Axon", "Dendrite", "Myelin", "Synapse"], answer: 3, why: "Signals cross the synapse by chemicals called neurotransmitters." },
      { topic: "DNA", prompt: "Where does transcription happen in a eukaryotic cell?", options: ["Ribosome", "Nucleus", "Cell membrane", "Golgi body"], answer: 1, why: "DNA is copied into messenger RNA in the nucleus." },
      { topic: "Inheritance", prompt: "Which chromosomes does a human male normally have?", options: ["XX", "YY", "XY", "XO"], answer: 2, why: "Males normally have one X and one Y chromosome." },
      { topic: "Support and movement", prompt: "What connects a muscle to a bone?", options: ["Tendon", "Ligament", "Cartilage", "Synovial fluid"], answer: 0, why: "Tendons join muscle to bone. Ligaments join bone to bone." },
    ],
  },
  physics12: {
    id: "physics12", classLevel: 12, subject: "Physics", scope: "FSc second year, Punjab syllabus",
    questions: [
      { topic: "Electrostatics", prompt: "The distance between two point charges is doubled. What happens to the force between them?", options: ["It doubles", "It halves", "It becomes one quarter", "It stays the same"], answer: 2, why: "Coulomb's law depends on 1/r², so twice the distance gives a quarter of the force." },
      { topic: "Current electricity", prompt: "A 12 V battery drives 2 A through a resistor. What is the resistance?", options: ["6 Ω", "10 Ω", "14 Ω", "24 Ω"], answer: 0, why: "From Ohm's law, R = V ÷ I = 12 ÷ 2 = 6 Ω." },
      { topic: "Induction", prompt: "A magnet rests still inside a coil. What current is induced?", options: ["A large steady current", "None", "A current that keeps growing", "An alternating current"], answer: 1, why: "Faraday's law needs a changing magnetic flux. A still magnet gives no change." },
      { topic: "Alternating current", prompt: "What does a step-up transformer increase?", options: ["Power", "Frequency", "Energy", "Voltage"], answer: 3, why: "It raises voltage and lowers current. It cannot create power." },
      { topic: "Modern physics", prompt: "In the photoelectric effect, what decides the maximum energy of the emitted electrons?", options: ["The frequency of the light", "The brightness of the light", "The size of the metal plate", "The time it is lit"], answer: 0, why: "Each photon carries energy hf, so higher frequency means more energetic electrons." },
      { topic: "Electrostatics", prompt: "What is the SI unit of capacitance?", options: ["Volt", "Ohm", "Farad", "Henry"], answer: 2, why: "Capacitance is charge per volt, measured in farads." },
      { topic: "Current electricity", prompt: "Two 6 Ω resistors are joined in parallel. What is the total resistance?", options: ["12 Ω", "3 Ω", "6 Ω", "36 Ω"], answer: 1, why: "For two equal resistors in parallel, the total is half of one: 3 Ω." },
      { topic: "Electromagnetism", prompt: "A charge moves parallel to a magnetic field. What magnetic force acts on it?", options: ["Zero", "The largest possible", "Half of the largest", "It depends on mass"], answer: 0, why: "The force is qvB sin θ, and sin 0° is 0." },
      { topic: "Electronics", prompt: "What does a rectifier do?", options: ["Raises voltage", "Stores charge", "Changes DC to AC", "Changes AC to DC"], answer: 3, why: "Diodes in a rectifier let current pass in one direction only." },
      { topic: "Nuclear physics", prompt: "A sample has a half-life of 2 days. What fraction remains after 6 days?", options: ["1/2", "1/6", "1/8", "1/3"], answer: 2, why: "Six days is three half-lives: 1/2 × 1/2 × 1/2 = 1/8." },
    ],
  },
};

/** Each attempt draws this many questions from a larger pool. */
export const QUESTIONS_PER_QUIZ = 5;
/** Supervised tries that can earn points in one subject. After that it is practice only. */
export const COUNTED_TRIES = 2;
export const SECONDS_PER_QUESTION = 45;

export interface DrawnQuestion extends QuizQuestion {
  /** Order in which the options are shown. */
  order: number[];
}

function shuffle<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Draws questions the student has not met first, in a new order with the options shuffled. */
export function drawQuestions(quiz: Quiz, seen: string[]): DrawnQuestion[] {
  const fresh = shuffle(quiz.questions.filter((q) => !seen.includes(q.prompt)));
  const old = shuffle(quiz.questions.filter((q) => seen.includes(q.prompt)));
  return [...fresh, ...old].slice(0, QUESTIONS_PER_QUIZ).map((q) => ({ ...q, order: shuffle([0, 1, 2, 3]) }));
}

export const POINTS_PER_ANSWER = 20;
export const BONUS_POINTS = 50;
export const BONUS_FROM = 4;

export const quizPoints = (correct: number) =>
  correct * POINTS_PER_ANSWER + (correct >= BONUS_FROM ? BONUS_POINTS : 0);
