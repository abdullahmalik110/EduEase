import type { Quiz, SubjectId } from "@/lib/types";

export const QUIZZES: Record<SubjectId, Quiz> = {
  physics9: {
    id: "physics9", classLevel: 9, subject: "Physics", scope: "Class 9, Punjab syllabus",
    questions: [
      { topic: "Measurement", prompt: "Which of these is a base quantity in the SI system?", options: ["Speed", "Force", "Mass", "Area"], answer: 2, why: "Mass is a base quantity, measured in kilograms. The others are worked out from base quantities." },
      { topic: "Kinematics", prompt: "A bus starts from rest and reaches 20 m/s in 10 s. What is its acceleration?", options: ["0.5 m/s²", "2 m/s²", "10 m/s²", "200 m/s²"], answer: 1, why: "Acceleration is change in velocity over time: 20 ÷ 10 = 2 m/s²." },
      { topic: "Dynamics", prompt: "A force of 12 N acts on a 3 kg trolley with no friction. What is its acceleration?", options: ["4 m/s²", "9 m/s²", "15 m/s²", "36 m/s²"], answer: 0, why: "From F = ma, a = 12 ÷ 3 = 4 m/s²." },
      { topic: "Work and energy", prompt: "A stone is lifted higher at a steady speed. Which energy increases?", options: ["Kinetic energy", "Sound energy", "Nuclear energy", "Gravitational potential energy"], answer: 3, why: "Speed is steady, so kinetic energy stays the same. Height increases, so gravitational potential energy grows." },
      { topic: "Pressure", prompt: "Why does a sharp knife cut better than a blunt one?", options: ["It is heavier", "Its edge has a smaller area, so the pressure is greater", "Its edge has a larger area", "It has less friction with air"], answer: 1, why: "Pressure is force divided by area. The same push on a smaller area gives more pressure." },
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
    ],
  },
};

export const POINTS_PER_ANSWER = 20;
export const BONUS_POINTS = 50;
export const BONUS_FROM = 4;

export const quizPoints = (correct: number) =>
  correct * POINTS_PER_ANSWER + (correct >= BONUS_FROM ? BONUS_POINTS : 0);
