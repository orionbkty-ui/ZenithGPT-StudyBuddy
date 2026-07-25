import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Gamepad2, 
  Tv, 
  Award, 
  Play, 
  Pause, 
  Search, 
  Filter, 
  ArrowRight, 
  Clock, 
  BookOpen, 
  Bookmark, 
  CheckCircle2, 
  RotateCcw, 
  Sparkles, 
  Brain, 
  Timer, 
  Check, 
  Plus, 
  TrendingUp, 
  BarChart2, 
  Grid, 
  FileText, 
  Layers, 
  Video, 
  ChevronRight, 
  X, 
  HelpCircle,
  Lightbulb,
  ThumbsUp,
  Flame,
  AlertCircle,
  User,
  Download,
  Share2,
  Skull,
  Users,
  Target,
  Volume2
} from "lucide-react";
import { CyberpunkConfrontation } from "./CyberpunkConfrontation";
import { triggerMathRenderer } from "../utils/mathRenderer";

// ==========================================
// TYPES & DATA STRUCTURES
// ==========================================

interface VideoLesson {
  id: string;
  title: string;
  subject: "Science" | "Mathematics" | "Computer Science";
  category: "Virtual Lab" | "Animated Topic" | "NCERT Lesson" | "Revision Short" | "Exam Prep";
  topic: string;
  duration: string;
  thumbnail: string;
  views: string;
  classLevel: string;
  board: "CBSE" | "ICSE" | "State Boards";
  language: "English" | "Hindi" | "Bilingual";
  notesCount: number;
  description: string;
  steps?: string[];
  solvedExample?: {
    question: string;
    solution: string;
  };
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizSubject {
  id: string;
  name: string;
  category: "School Subjects" | "Competitive Exams";
  questions: {
    easy: QuizQuestion[];
    medium: QuizQuestion[];
    hard: QuizQuestion[];
  };
}

interface MiniGame {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  playTime: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Adaptable";
}

export interface RouletteQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subject: string;
  topic: string;
}

const ROULETTE_QUESTIONS: RouletteQuestion[] = [
  {
    question: "What is the discriminant of the quadratic equation $3x^2 - 5x + 2 = 0$?",
    options: ["$1$", "$5$", "$12$", "$-1$"],
    correctIndex: 0,
    explanation: "The discriminant is $D = b^2 - 4ac$. Here, $a = 3$, $b = -5$, and $c = 2$. Therefore, $D = (-5)^2 - 4(3)(2) = 25 - 24 = 1$.",
    subject: "Mathematics",
    topic: "Quadratic Equations"
  },
  {
    question: "If one root of the quadratic equation $px^2 - 14x + 8 = 0$ is six times the other, what is the value of $p$?",
    options: ["$3$", "$2$", "$6$", "$8$"],
    correctIndex: 0,
    explanation: "Let the roots be $\\alpha$ and $6\\alpha$. The sum of roots is $7\\alpha = 14 / p \\implies \\alpha = 2 / p$. The product of roots is $6\\alpha^2 = 8 / p \\implies 6(4 / p^2) = 8 / p \\implies 24 / p = 8 \\implies p = 3$.",
    subject: "Mathematics",
    topic: "Quadratic Equations"
  },
  {
    question: "Which British Governor-General introduced the controversial 'Doctrine of Lapse' policy in colonial India?",
    options: ["Lord Dalhousie", "Lord Canning", "Lord Wellesley", "Lord Curzon"],
    correctIndex: 0,
    explanation: "Lord Dalhousie devised the Doctrine of Lapse to annex princely states where rulers died without a natural male heir.",
    subject: "History",
    topic: "Colonial History"
  },
  {
    question: "In which year did the historic Jallianwala Bagh massacre take place in Amritsar?",
    options: ["1919", "1915", "1921", "1925"],
    correctIndex: 0,
    explanation: "The tragic massacre occurred on April 13, 1919, when troops under Brigadier-General Dyer fired on a peaceful gathering.",
    subject: "History",
    topic: "Colonial History"
  },
  {
    question: "What is the focal length of a concave mirror if its radius of curvature is measured as $40\\text{ cm}$?",
    options: ["$-20\\text{ cm}$", "$-40\\text{ cm}$", "$+20\\text{ cm}$", "$+10\\text{ cm}$"],
    correctIndex: 0,
    explanation: "The focal length of a concave mirror is negative and half of the radius of curvature: $f = -\\frac{R}{2} = -\\frac{40}{2} = -20\\text{ cm}$.",
    subject: "Science",
    topic: "Optics"
  },
  {
    question: "Which optical phenomenon is primarily responsible for the brilliant sparkling of diamonds?",
    options: ["Total Internal Reflection", "Double Refraction", "Chromatographic Dispersion", "Wave Interference"],
    correctIndex: 0,
    explanation: "Total Internal Reflection (TIR) occurs because diamond has a very high refractive index (~$2.42$) and a low critical angle (~$24.4^\\circ$), trapping light inside.",
    subject: "Science",
    topic: "Optics"
  },
  {
    question: "Which organic compound is the primary constituent of Compressed Natural Gas (CNG)?",
    options: ["Methane ($CH_4$)", "Ethane ($C_2H_6$)", "Propane ($C_3H_8$)", "Butane ($C_4H_{10}$)"],
    correctIndex: 0,
    explanation: "Methane ($CH_4(g)$) makes up about $85\\% - 90\\%$ of Compressed Natural Gas.",
    subject: "Science",
    topic: "Carbon & Compounds"
  },
  {
    question: "What is the IUPAC systematic chemical name for the substance commonly known as Acetone?",
    options: ["Propan-2-one", "Ethanal", "Butanone", "Propanal"],
    correctIndex: 0,
    explanation: "Acetone is the simplest ketone, consisting of three carbons ($CH_3COCH_3$), giving it the IUPAC name Propan-2-one.",
    subject: "Science",
    topic: "Carbon & Compounds"
  },
  {
    question: "Which blood vessel transports oxygenated blood from the lungs directly back into the left atrium of the heart?",
    options: ["Pulmonary Vein", "Pulmonary Artery", "Aorta", "Vena Cava"],
    correctIndex: 0,
    explanation: "The pulmonary vein is unique because it carries oxygenated blood from lungs to the left atrium.",
    subject: "Science",
    topic: "Life Processes"
  },
  {
    question: "In Mendel's classical dihybrid cross, what is the expected phenotypic ratio of the $F_2$ generation?",
    options: ["$9 : 3 : 3 : 1$", "$1 : 2 : 1$", "$3 : 1$", "$9 : 7$"],
    correctIndex: 0,
    explanation: "A dihybrid cross (e.g., Round Yellow $\\times$ Wrinkled Green) yields a ratio of $9 : 3 : 3 : 1$ in the $F_2$ generation.",
    subject: "Science",
    topic: "Heredity"
  },
  {
    question: "Which fundamental data structure operates under the strict Last-In, First-Out (LIFO) protocol?",
    options: ["Stack", "Queue", "Linked List", "Binary Search Tree"],
    correctIndex: 0,
    explanation: "A stack pushes and pops elements from the same end, enforcing Last-In, First-Out (LIFO) access.",
    subject: "Computer Science",
    topic: "Data Structures"
  },
  {
    question: "What is the primary objective of the activation function in a deep artificial neural network?",
    options: ["Introduce non-linearity", "Perform matrix division", "Reduce memory footprints", "Initialize weights to zero"],
    correctIndex: 0,
    explanation: "Activation functions introduce non-linear mapping capabilities, allowing the neural network to approximate complex non-linear structures.",
    subject: "Computer Science",
    topic: "Artificial Intelligence"
  }
];

// ==========================================
// MOCK DATA
// ==========================================

const MINI_GAMES: MiniGame[] = [
  { id: "oral-exam-roulette", name: "The Ultimate Oral Exam", description: "High-stakes educational survival roulette. Switch to Chalkboard Black & Crimson Red, and face the AI Examiner's cylinder!", icon: Skull, color: "from-red-600 to-red-950 text-red-600", playTime: "High Stakes", difficulty: "Hard" },
  { id: "math-rush", name: "Math Puzzle Rush", description: "Solve random mathematical expressions under a 30-second ticking clock to test speed and accuracy.", icon: Flame, color: "from-orange-500 to-red-600 text-orange-600", playTime: "30s per run", difficulty: "Adaptable" },
  { id: "periodic-match", name: "Periodic Table Match", description: "Match elements dynamically with their corresponding atomic numbers and group symbols.", icon: Layers, color: "from-teal-500 to-emerald-600 text-teal-600", playTime: "2-3 mins", difficulty: "Medium" },
  { id: "memory-term", name: "Memory Card Match", description: "Match foundational scientific laws, chemistry formulas, and mathematical equations in a tile-flip matrix.", icon: Grid, color: "from-blue-500 to-indigo-600 text-blue-600", playTime: "Untimed", difficulty: "Easy" },
  { id: "word-search", name: "Science Word Search", description: "Search and highlight key academic terms hidden inside a grid of letters.", icon: Search, color: "from-purple-500 to-pink-600 text-purple-600", playTime: "3-5 mins", difficulty: "Medium" },
  { id: "brain-teaser", name: "Daily Brain Teaser", description: "Crack a mind-bending deductive reasoning riddle designed to build logical synapses.", icon: Brain, color: "from-amber-500 to-yellow-600 text-amber-600", playTime: "Daily Reset", difficulty: "Hard" }
];

const CURATED_VIDEOS: VideoLesson[] = [
  // Physics Practicals
  {
    id: "vid-phys-prism",
    title: "Refraction Through a Glass Prism: Virtual Lab Guide",
    subject: "Science",
    category: "Virtual Lab",
    topic: "Optics / Physics Practical",
    duration: "4:15",
    thumbnail: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=400&q=80",
    views: "12.4K views",
    classLevel: "Class 10",
    board: "CBSE",
    language: "Bilingual",
    notesCount: 3,
    description: "Witness the dispersion of white light into its constituent spectrum using a simulated optical prism. This animated walkthrough details the angle of incidence, angle of refraction, angle of emergence, and the critical angle of deviation.",
    steps: [
      "Set up virtual optical board and pin the white paper sheet.",
      "Trace the triangular glass boundary with a sharp pencil.",
      "Project a narrow ray of monochromatic light at a 35-degree angle of incidence.",
      "Mark the entry and exit points, then measure the angle of deviation (D).",
      "Verify that deviation decreases as the incident angle increases, up to the minimum deviation limit."
    ],
    solvedExample: {
      question: "If the angle of a glass prism is 60° and the angle of minimum deviation is 38°, calculate the refractive index (μ) of glass. (Take sin 49° = 0.75, sin 30° = 0.50)",
      solution: "Formula: μ = sin[(A + Dm)/2] / sin(A/2)\nGiven: A = 60°, Dm = 38°\nμ = sin[(60 + 38)/2] / sin(30°)\nμ = sin(49°) / sin(30°) = 0.75 / 0.50 = 1.5\nHence, the refractive index of the glass prism is 1.5."
    }
  },
  // Chemistry Practicals
  {
    id: "vid-chem-titration",
    title: "Acid-Base Titration (HCl vs NaOH) with Phenolphthalein Indicator",
    subject: "Science",
    category: "Virtual Lab",
    topic: "Inorganic Chemistry / Practicals",
    duration: "5:30",
    thumbnail: "https://images.unsplash.com/photo-1532187863486-abf9d39d66e8?auto=format&fit=crop&w=400&q=80",
    views: "18.1K views",
    classLevel: "Class 11",
    board: "CBSE",
    language: "English",
    notesCount: 4,
    description: "Learn how to calculate molarity of an unknown NaOH solution against standard oxalic acid or hydrochloric acid. Displays beautiful 3D particle animations illustrating the neutralization reaction and pH-driven color transitions.",
    steps: [
      "Rinse and fill the virtual burette with 0.1M Hydrochloric Acid (HCl).",
      "Pipette out exactly 10mL of Sodium Hydroxide (NaOH) into a clean conical flask.",
      "Add 2 drops of Phenolphthalein indicator. Observe the solution turn bright pink.",
      "Slowly add acid dropwise while continuously swirling the conical flask.",
      "Note the exact point where the pink color completely fades to colorless. This is the endpoint."
    ],
    solvedExample: {
      question: "In a neutralization reaction, 15 mL of 0.2 M HCl completely neutralizes 25 mL of an unknown NaOH solution. Determine the molarity of the NaOH solution.",
      solution: "Equation: M1 * V1 (acid) = M2 * V2 (base)\nGiven: M1 = 0.2 M, V1 = 15 mL, V2 = 25 mL\n0.2 * 15 = M2 * 25\n3.0 = M2 * 25\nM2 = 3.0 / 25 = 0.12 M\nThe molarity of the unknown NaOH solution is 0.12 M."
    }
  },
  // Mathematics topic
  {
    id: "vid-math-trig",
    title: "Trigonometry Masterclass: Visualizing the Unit Circle & Sine Waves",
    subject: "Mathematics",
    category: "Animated Topic",
    topic: "Trigonometry / Geometry",
    duration: "8:45",
    thumbnail: "https://images.unsplash.com/photo-1453733190148-c44698c26588?auto=format&fit=crop&w=400&q=80",
    views: "22.3K views",
    classLevel: "Class 10",
    board: "CBSE",
    language: "English",
    notesCount: 5,
    description: "An animated conceptual guide linking high school right-angle triangles to coordinate unit circle geometry. See sin(θ), cos(θ), and tan(θ) grow and oscillate visually as the angle sweeps from 0° through 360°.",
    steps: [
      "Imagine a circle of radius r = 1 centered at the origin (0,0).",
      "As a point moves along the circle, its Y-coordinate represents sin(θ).",
      "The X-coordinate of that point represents cos(θ).",
      "The tangent value represents the slope of the radius vector line (Y/X).",
      "Observe the wave behavior: sin(θ) peaks at 1 at 90°, and sinks to -1 at 270°."
    ],
    solvedExample: {
      question: "Prove the identity: (sin θ / (1 + cos θ)) + ((1 + cos θ) / sin θ) = 2 cosec θ",
      solution: "LHS = [sin² θ + (1 + cos θ)²] / [sin θ (1 + cos θ)]\n= [sin² θ + 1 + 2cos θ + cos² θ] / [sin θ (1 + cos θ)]\nSince sin² θ + cos² θ = 1:\n= [1 + 1 + 2cos θ] / [sin θ (1 + cos θ)]\n= [2 + 2cos θ] / [sin θ (1 + cos θ)]\n= 2(1 + cos θ) / [sin θ (1 + cos θ)]\n= 2 / sin θ = 2 cosec θ = RHS. (Proved!)"
    }
  },
  {
    id: "vid-math-calc",
    title: "Calculus Visualized: Limits, Slopes, and the Essence of Derivatives",
    subject: "Mathematics",
    category: "Animated Topic",
    topic: "Calculus",
    duration: "11:20",
    thumbnail: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=400&q=80",
    views: "34.5K views",
    classLevel: "Class 12",
    board: "ICSE",
    language: "English",
    notesCount: 6,
    description: "Ditch the complex formulas for a moment to understand the physical intuition of change. Discover how shrinking the secant line distance (h) down to zero transforms average velocity into instantaneous acceleration.",
    steps: [
      "Plot a curved function graph, say y = f(x).",
      "Choose two points: x and (x + h). Draw a line connecting them (secant slope).",
      "Formula for slope = [f(x + h) - f(x)] / h.",
      "Slowly drag h closer and closer to zero. Watch the secant line rotate into a single tangent line.",
      "The slope at that point is the derivative, f'(x), of the function."
    ],
    solvedExample: {
      question: "Find the derivative of f(x) = 3x² + 5x - 4 using first principles.",
      solution: "f'(x) = lim (h -> 0) [f(x+h) - f(x)] / h\n= lim (h -> 0) [3(x+h)² + 5(x+h) - 4 - (3x² + 5x - 4)] / h\n= lim (h -> 0) [3(x² + 2xh + h²) + 5x + 5h - 4 - 3x² - 5x + 4] / h\n= lim (h -> 0) [6xh + 3h² + 5h] / h\n= lim (h -> 0) [6x + 3h + 5]\nSet h = 0: f'(x) = 6x + 5."
    }
  },
  // Computer science
  {
    id: "vid-comp-binary",
    title: "Binary Search vs Linear Search: Algorithmic Complexity",
    subject: "Computer Science",
    category: "NCERT Lesson",
    topic: "Algorithms",
    duration: "6:10",
    thumbnail: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=400&q=80",
    views: "9.2K views",
    classLevel: "Class 11",
    board: "CBSE",
    language: "Bilingual",
    notesCount: 2,
    description: "Watch a split-screen animation demonstrating search speeds. Watch how Linear Search evaluates elements one by one, while Binary Search halves the sorted collection on each step, rendering 20 iterations in less than a millisecond.",
    steps: [
      "Prerequisite: The array of numbers MUST be in a sorted order.",
      "Establish low pointer (0) and high pointer (length - 1).",
      "Calculate mid pointer = (low + high) / 2.",
      "Compare key with mid element. If equal, search is complete.",
      "If key is smaller, narrow search space to the left half. Else, narrow search to the right."
    ]
  },
  // Revision Shorts
  {
    id: "vid-short-mendel",
    title: "Mendel's Laws of Inheritance in 3 Minutes",
    subject: "Science",
    category: "Revision Short",
    topic: "Genetics / Biology",
    duration: "2:50",
    thumbnail: "https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&w=400&q=80",
    views: "41.2K views",
    classLevel: "Class 10",
    board: "CBSE",
    language: "Hindi",
    notesCount: 1,
    description: "A super-fast overview of the Law of Dominance, Law of Segregation, and Law of Independent Assortment. Perfect for last-minute exam revision.",
    steps: [
      "Mendel crossed pure-bred tall (TT) and dwarf (tt) pea plants.",
      "F1 generation produced only tall heterozygous (Tt) plants, showcasing Dominance.",
      "Selfing F1 yielded a 3:1 physical ratio and a 1:2:1 genetic ratio (Segregation).",
      "Dihybrid crosses (e.g., yellow-round vs green-wrinkled) demonstrated Independent Assortment (9:3:3:1)."
    ]
  }
];

const QUIZ_CENTER_DATA: QuizSubject[] = [
  {
    id: "science",
    name: "Science",
    category: "School Subjects",
    questions: {
      easy: [
        { question: "Which organelle is universally referred to as the powerhouse of the cell?", options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi Body"], correctIndex: 1, explanation: "Mitochondria generate adenosine triphosphate ($ATP$), which the cell uses as chemical energy." },
        { question: "What is the chemical formula of common baking soda?", options: ["$Na_2CO_3(s)$", "$NaHCO_3(s)$", "$NaCl(aq)$", "$NaOH(aq)$"], correctIndex: 1, explanation: "Sodium bicarbonate ($NaHCO_3(s)$) is commonly known as baking soda, whereas sodium carbonate ($Na_2CO_3(s)$) is washing soda." }
      ],
      medium: [
        { question: "What occurs to the electrical resistance of a typical semiconductor when its temperature rises?", options: ["It increases", "It decreases", "It remains exactly the same", "It fluctuates unpredictably"], correctIndex: 1, explanation: "Unlike conductors, raising the temperature of a semiconductor liberates more charge carriers, decreasing electrical resistance." },
        { question: "Which chemical compound is primarily responsible for the formation of acid rain?", options: ["$CO(g)$", "$SO_2(g)$", "$N_2O(g)$", "$Ar(g)$"], correctIndex: 1, explanation: "Sulfur dioxide ($SO_2(g)$) and Nitrogen oxides react with water vapor in the atmosphere to form sulfurous ($H_2SO_3(aq)$) and nitric ($HNO_3(aq)$) acids." }
      ],
      hard: [
        { question: "In the human digestive system, which hormone stimulates the release of hydrochloric acid from parietal cells?", options: ["Secretin", "Gastrin", "Cholecystokinin", "Insulin"], correctIndex: 1, explanation: "Gastrin is secreted by G-cells in the stomach antrum and directly stimulates parietal cells to secrete gastric acid ($HCl(aq)$)." },
        { question: "What is the total number of optical isomer pairs possible for a coordination complex of type $[Co(en)_3]^{3+}$?", options: ["None", "One pair ($d$ and $l$)", "Two pairs", "Three pairs"], correctIndex: 1, explanation: "$[Co(en)_3]^{3+}$ is an octahedral complex with three bidentate ligands, exhibiting a non-superimposable mirror image pair." }
      ]
    }
  },
  {
    id: "mathematics",
    name: "Mathematics",
    category: "School Subjects",
    questions: {
      easy: [
        { question: "What is the value of $\\sin(30^\\circ) + \\cos(60^\\circ)$?", options: ["$0.5$", "$1.0$", "$1.5$", "$0.0$"], correctIndex: 1, explanation: "$\\sin(30^\\circ) = 0.5$ and $\\cos(60^\\circ) = 0.5$. Summing them yields $0.5 + 0.5 = 1.0$." },
        { question: "If a quadratic equation has a discriminant of $D = 0$, the roots are:", options: ["Real & Unequal", "Imaginary & Complex", "Real & Equal", "Undefined"], correctIndex: 2, explanation: "When $D = b^2 - 4ac = 0$, the roots are given by $-\\frac{b}{2a}$, representing real and equal roots." }
      ],
      medium: [
        { question: "What is the derivative of the natural log function $\\ln(x^2)$?", options: ["$\\frac{1}{x}$", "$\\frac{2}{x}$", "$x$", "$2x$"], correctIndex: 1, explanation: "Using the chain rule: $\\frac{d}{dx}(\\ln(u)) = \\frac{1}{u} \\cdot \\frac{du}{dx}$. For $\\ln(x^2)$, it is $\\frac{1}{x^2} \\cdot 2x = \\frac{2}{x}$." },
        { question: "Find the sum of all interior angles of a regular hexagon.", options: ["$360^\\circ$", "$540^\\circ$", "$720^\\circ$", "$900^\\circ$"], correctIndex: 2, explanation: "Formula: $(n - 2) \\times 180^\\circ$. For a regular hexagon ($n = 6$), we get $(6 - 2) \\times 180^\\circ = 4 \\times 180^\\circ = 720^\\circ$." }
      ],
      hard: [
        { question: "Evaluate the limit: $\\lim_{x \\to 0} \\frac{\\sin(3x)}{\\sin(5x)}$", options: ["$1$", "$\\frac{3}{5}$", "$\\frac{5}{3}$", "$0$"], correctIndex: 1, explanation: "Divide both numerator and denominator by $x$. Since $\\lim_{t \\to 0} \\frac{\\sin(t)}{t} = 1$, we get $\\frac{3 \\cdot 1}{5 \\cdot 1} = \\frac{3}{5}$." },
        { question: "What is the area bounded by the curve $y = x^3$ and the x-axis from $x = 0$ to $x = 2$?", options: ["$2\\text{ sq units}$", "$4\\text{ sq units}$", "$8\\text{ sq units}$", "$16\\text{ sq units}$"], correctIndex: 1, explanation: "Integrate $x^3$ from $0$ to $2$: $\\int_{0}^{2} x^3 \\, dx = \\left[\\frac{x^4}{4}\\right]_{0}^{2} = \\frac{2^4}{4} - 0 = \\frac{16}{4} = 4\\text{ sq units}$." }
      ]
    }
  },
  {
    id: "neet",
    name: "NEET Prep",
    category: "Competitive Exams",
    questions: {
      easy: [
        { question: "Which hormone is critical for the secondary growth and regulation of calcium levels in blood?", options: ["Thyroxine", "Parathyroid Hormone (PTH)", "Melatonin", "Adrenaline"], correctIndex: 1, explanation: "PTH (Parathormone) increases blood calcium levels by mobilizing calcium from bones and increasing absorption in kidneys." }
      ],
      medium: [
        { question: "In photosynthesis, how many molecules of $ATP$ and $NADPH$ are consumed to synthesize one glucose molecule via the Calvin Cycle?", options: ["12 $ATP$, 12 $NADPH$", "18 $ATP$, 12 $NADPH$", "30 $ATP$, 18 $NADPH$", "24 $ATP$, 18 $NADPH$"], correctIndex: 1, explanation: "Each turn of Calvin Cycle fixes $1$ molecule of $CO_2$ requiring $3$ molecules of $ATP$ and $2$ molecules of $NADPH$. For $1$ glucose molecule ($6$ carbons), it requires $18$ molecules of $ATP$ and $12$ molecules of $NADPH$." }
      ],
      hard: [
        { question: "Which of the following describes the correct evolutionary sequence of geographical geological periods?", options: ["Permian $\\to$ Triassic $\\to$ Jurassic $\\to$ Cretaceous", "Silurian $\\to$ Carboniferous $\\to$ Permian $\\to$ Triassic", "Triassic $\\to$ Permian $\\to$ Jurassic $\\to$ Cretaceous", "Devonian $\\to$ Triassic $\\to$ Permian $\\to$ Jurassic"], correctIndex: 0, explanation: "Permian (late Paleozoic) is followed by Triassic, Jurassic, and Cretaceous (Mesozoic Era)." }
      ]
    }
  },
  {
    id: "jee",
    name: "JEE Prep",
    category: "Competitive Exams",
    questions: {
      easy: [
        { question: "What is the dimensional formula of the universal gravitational constant $G$?", options: ["$[M^{-1} L^3 T^{-2}]$", "$[M^1 L^1 T^{-2}]$", "$[M^{-2} L^3 T^{-1}]$", "$[M^1 L^3 T^{-1}]$"], correctIndex: 0, explanation: "From Newton's law: $F = G \\frac{m_1 m_2}{r^2} \\implies G = F \\frac{r^2}{m_1 m_2}$. Therefore, $[G] = [M L T^{-2}] \\cdot \\frac{[L^2]}{[M^2]} = [M^{-1} L^3 T^{-2}]$." }
      ],
      medium: [
        { question: "An ideal gas expands isothermally from volume $V_1$ to $V_2$. What is the entropy change ($\\Delta S$) of the gas?", options: ["$n R \\ln\\left(\\frac{V_2}{V_1}\\right)$", "$0$", "$n R \\ln\\left(\\frac{V_1}{V_2}\\right)$", "$\\frac{3}{2} n R (V_2 - V_1)$"], correctIndex: 0, explanation: "For an isothermal process (constant $T$), the first law gives $dQ = dW = P \\, dV$. Therefore, $\\Delta S = \\int \\frac{dQ}{T} = \\int \\frac{P \\, dV}{T} = \\int \\frac{nRT}{V} \\frac{dV}{T} = n R \\ln\\left(\\frac{V_2}{V_1}\\right)$." }
      ],
      hard: [
        { question: "In a Young's Double Slit Experiment, if the separation between the slits is halved and the distance of the screen from the slits is doubled, the fringe width will change by a factor of:", options: ["$1$ (Unchanged)", "$2$", "$4$", "$\\frac{1}{4}$"], correctIndex: 2, explanation: "Fringe width is given by $\\beta = \\frac{\\lambda D}{d}$. If $D \\to 2D$ and $d \\to \\frac{d}{2}$, then the new fringe width is $\\beta' = \\frac{\\lambda (2D)}{d/2} = 4 \\frac{\\lambda D}{d} = 4\\beta$." }
      ]
    }
  }
];

export function LearningHub() {
  // --- Active Tab ---
  const [hubTab, setHubTab] = useState<"games" | "quizzes" | "videos">("games");

  // ==========================================
  // MINI-GAMES STATE ENGINE
  // ==========================================
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

  // ==========================================
  // ORAL EXAM ROULETTE (RUSSIAN ROULETTE) STATE
  // ==========================================
  const [rouletteMode, setRouletteMode] = useState<"setup" | "playing" | "gameover">("setup");
  const [rouletteSubject, setRouletteSubject] = useState<string>("Science");
  const [rouletteStrongestTopic, setRouletteStrongestTopic] = useState<string>("");
  const [bulletIndex, setBulletIndex] = useState<number>(0);
  const [currentChamber, setCurrentChamber] = useState<number>(0);
  const [chamberCount, setChamberCount] = useState<number>(6);
  const [isCylinderSpun, setIsCylinderSpun] = useState<boolean>(false);
  const [incorrectAnswers, setIncorrectAnswers] = useState<number>(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState<number>(0);
  const [isFirstQuestion, setIsFirstQuestion] = useState<boolean>(true);
  const [rouletteQuestion, setRouletteQuestion] = useState<RouletteQuestion | null>(null);
  const [rouletteSelectedAns, setRouletteSelectedAns] = useState<number | null>(null);
  const [rouletteAnswered, setRouletteAnswered] = useState<boolean>(false);
  const [rouletteTurnOutcome, setRouletteTurnOutcome] = useState<"none" | "correct" | "wrong" | "clicked_survived" | "boomed" | "ai_survived" | "ai_boomed">("none");
  const [rouletteExaminerMood, setRouletteExaminerMood] = useState<"Cold" | "Stern" | "Smug" | "Glitched" | "Menacing">("Cold");
  const [deathSequenceStep, setDeathSequenceStep] = useState<"none" | "shake" | "flash" | "skull">("none");
  const [rouletteWinner, setRouletteWinner] = useState<string | null>(null);
  const [rouletteAchievements, setRouletteAchievements] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("zenith_roulette_achievements");
    if (saved) {
      try {
        setRouletteAchievements(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const unlockRouletteAchievement = (id: string) => {
    setRouletteAchievements((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      localStorage.setItem("zenith_roulette_achievements", JSON.stringify(updated));
      return updated;
    });
  };

  // Math Puzzle Rush State
  const [mathNum1, setMathNum1] = useState(0);
  const [mathNum2, setMathNum2] = useState(0);
  const [mathOp, setMathOp] = useState<"+" | "-" | "*">("+");
  const [mathUserAns, setMathUserAns] = useState("");
  const [mathScore, setMathScore] = useState(0);
  const [mathStreak, setMathStreak] = useState(0);
  const [mathTimer, setMathTimer] = useState(30);
  const [mathGameActive, setMathGameActive] = useState(false);
  const [mathFeedback, setMathFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  // Periodic Table Symbol Match State
  const elementBank = [
    { name: "Hydrogen", symbol: "H", num: 1 },
    { name: "Helium", symbol: "He", num: 2 },
    { name: "Lithium", symbol: "Li", num: 3 },
    { name: "Carbon", symbol: "C", num: 6 },
    { name: "Nitrogen", symbol: "N", num: 7 },
    { name: "Oxygen", symbol: "O", num: 8 },
    { name: "Sodium", symbol: "Na", num: 11 },
    { name: "Magnesium", symbol: "Mg", num: 12 },
    { name: "Iron", symbol: "Fe", num: 26 },
    { name: "Gold", symbol: "Au", num: 79 },
    { name: "Silver", symbol: "Ag", num: 47 },
    { name: "Calcium", symbol: "Ca", num: 20 },
  ];
  const [periodicTarget, setPeriodicTarget] = useState(elementBank[0]);
  const [periodicOptions, setPeriodicOptions] = useState<string[]>([]);
  const [periodicScore, setPeriodicScore] = useState(0);
  const [periodicTotal, setPeriodicTotal] = useState(0);
  const [periodicFeedback, setPeriodicFeedback] = useState<string | null>(null);

  // Memory Card Match State
  const memoryPairs = [
    { id: 1, text: "H2O", matchId: "Water" },
    { id: 2, text: "Water", matchId: "H2O" },
    { id: 3, text: "E = mc²", matchId: "Einstein" },
    { id: 4, text: "Einstein", matchId: "E = mc²" },
    { id: 5, text: "NaCl", matchId: "Salt" },
    { id: 6, text: "Salt", matchId: "NaCl" },
    { id: 7, text: "CO2", matchId: "Carbon Dioxide" },
    { id: 8, text: "Carbon Dioxide", matchId: "CO2" },
    { id: 9, text: "Force", matchId: "Mass × Accel" },
    { id: 10, text: "Mass × Accel", matchId: "Force" },
    { id: 11, text: "Powerhouse", matchId: "Mitochondria" },
    { id: 12, text: "Mitochondria", matchId: "Powerhouse" },
  ];
  const [memoryCards, setMemoryCards] = useState<any[]>([]);
  const [flippedIndexes, setFlippedIndexes] = useState<number[]>([]);
  const [matchedTexts, setMatchedTexts] = useState<string[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memorySuccess, setMemorySuccess] = useState(false);

  // Word Search state
  const gridWords = ["ATOM", "GENE", "FORCE", "CELL", "GRAVITY"];
  const initialGrid = [
    ["A", "T", "O", "M", "Y", "G", "S"],
    ["F", "L", "C", "C", "E", "L", "L"],
    ["O", "R", "K", "V", "B", "R", "H"],
    ["R", "X", "P", "G", "E", "N", "E"],
    ["C", "Q", "S", "H", "W", "I", "T"],
    ["E", "G", "R", "A", "V", "I", "Y"],
    ["P", "L", "A", "S", "M", "A", "O"]
  ];
  const [selectedLetters, setSelectedLetters] = useState<{r: number, c: number}[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [wordFeedback, setWordFeedback] = useState<string | null>(null);

  // Brain teaser state
  const dailyTeasers = [
    {
      riddle: "I am a solid, a liquid, and a gas all at once on Earth. I cover the majority of the planet yet have no taste, no color, and no organic scent. What am I?",
      answer: "Water (H2O)",
      explanation: "Water exists naturally in three aggregate phases: ice (solid), water (liquid), and vapor (gas) within Earth's temperature boundaries. It covers about 71% of Earth's crust."
    },
    {
      riddle: "I have no lungs, but I need oxygen. I have no mouth, but water kills me. If you feed me I grow larger, but if you leave me alone I eventually starve. What am I?",
      answer: "Fire / Combustion",
      explanation: "Fire is a chemical process (combustion) that consumes oxygen and fuel, growing with organic dry matter but immediately extinguished by liquid cooling (water)."
    }
  ];
  const [teaserIndex, setTeaserIndex] = useState(0);
  const [revealTeaserAnswer, setRevealTeaserAnswer] = useState(false);

  // ==========================================
  // MATH PUZZLE RUSH TICKER EFFECT
  // ==========================================
  useEffect(() => {
    let interval: any;
    if (mathGameActive && mathTimer > 0) {
      interval = setInterval(() => {
        setMathTimer((prev) => prev - 1);
      }, 1000);
    } else if (mathTimer === 0 && mathGameActive) {
      setMathGameActive(false);
      setMathFeedback({ isCorrect: false, text: `Time's Up! Final Score: ${mathScore} points.` });
    }
    return () => clearInterval(interval);
  }, [mathGameActive, mathTimer]);

  // ==========================================
  // AUDIO SYNTHESIZERS FOR HIGH STAKES GAME
  // ==========================================
  const playDangerZoneSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      // Deep metal thud sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(12, ctx.currentTime + 1.0);
      
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(450, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 1.0);
      
      gain.gain.setValueAtTime(0.6, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.0);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.0);
      
      // Flickering light hum
      for (let i = 0; i < 5; i++) {
        const time = ctx.currentTime + i * 0.12;
        const oClick = ctx.createOscillator();
        const gClick = ctx.createGain();
        oClick.type = "square";
        oClick.frequency.setValueAtTime(140 + Math.random() * 50, time);
        gClick.gain.setValueAtTime(0.18, time);
        gClick.gain.linearRampToValueAtTime(0.01, time + 0.08);
        oClick.connect(gClick);
        gClick.connect(ctx.destination);
        oClick.start(time);
        oClick.stop(time + 0.08);
      }
    } catch (e) {
      console.warn("Synth audio error:", e);
    }
  };

  const playClickSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(2200, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {}
  };

  const playBoomSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      // Deep thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(130, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 1.4);
      
      gain.gain.setValueAtTime(0.9, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      
      // Noise buffer for blast
      const bufferSize = ctx.sampleRate * 1.4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.5, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
      
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, ctx.currentTime);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 1.4);
      noise.start();
      noise.stop(ctx.currentTime + 1.4);
    } catch (e) {}
  };

  // ==========================================
  // ROULETTE GAMEPLAY MECHANICS
  // ==========================================
  const startRouletteGame = () => {
    playDangerZoneSound();
    setIncorrectAnswers(0);
    setConsecutiveCorrect(0);
    setIsFirstQuestion(true);
    setRouletteSelectedAns(null);
    setRouletteAnswered(false);
    setRouletteTurnOutcome("none");
    setDeathSequenceStep("none");
    setRouletteWinner(null);

    // Load bullet into cylinder randomly
    const bIndex = Math.floor(Math.random() * 6);
    setBulletIndex(bIndex);
    setCurrentChamber(0);
    setChamberCount(6);
    setIsCylinderSpun(true);
    setRouletteExaminerMood("Cold");

    setRouletteMode("playing");
    fetchNextRouletteQuestion(null);
  };

  const fetchNextRouletteQuestion = (currentQ: RouletteQuestion | null) => {
    // Filter questions by selected subject
    let filtered = ROULETTE_QUESTIONS.filter(q => q.subject.toLowerCase() === rouletteSubject.toLowerCase());
    if (filtered.length === 0) {
      filtered = ROULETTE_QUESTIONS;
    }
    
    // Select a random question different from currentQ if possible
    let available = filtered;
    if (currentQ) {
      available = filtered.filter(q => q.question !== currentQ.question);
    }
    if (available.length === 0) {
      available = filtered;
    }
    
    const randomQ = available[Math.floor(Math.random() * available.length)];
    setRouletteQuestion(randomQ);
    setRouletteSelectedAns(null);
    setRouletteAnswered(false);
    setRouletteTurnOutcome("none");
  };

  const handleRouletteAnswerSubmit = (optionIndex: number) => {
    if (!rouletteQuestion || rouletteAnswered) return;
    setRouletteSelectedAns(optionIndex);
    setRouletteAnswered(true);

    const isCorrect = optionIndex === rouletteQuestion.correctIndex;
    
    if (isCorrect) {
      setConsecutiveCorrect(prev => {
        const nextVal = prev + 1;
        if (nextVal >= 5) {
          unlockRouletteAchievement("Academic Immunity");
        }
        return nextVal;
      });
      setRouletteTurnOutcome("correct");
      setRouletteExaminerMood("Stern");
    } else {
      setConsecutiveCorrect(0);
      setIncorrectAnswers(prev => prev + 1);
      setRouletteTurnOutcome("wrong");
      setRouletteExaminerMood("Smug");
    }
    setIsFirstQuestion(false);
  };

  const pullSelfTrigger = () => {
    const shotFires = currentChamber === bulletIndex;
    
    if (shotFires) {
      // BOOM!
      playBoomSound();
      setRouletteTurnOutcome("boomed");
      setDeathSequenceStep("shake");
      
      setTimeout(() => {
        setDeathSequenceStep("flash");
        setTimeout(() => {
          setDeathSequenceStep("skull");
          setTimeout(() => {
            setDeathSequenceStep("none");
            setRouletteMode("gameover");
            
            // Check achievements
            if (isFirstQuestion) {
              unlockRouletteAchievement("Schooled on the First Drop");
            }
            // Poetic Justice achievement
            if (rouletteStrongestTopic && rouletteQuestion?.topic.toLowerCase().includes(rouletteStrongestTopic.toLowerCase())) {
              unlockRouletteAchievement("Poetic Justice");
            }
          }, 1500);
        }, 400);
      }, 400);

    } else {
      // CLICK
      playClickSound();
      setRouletteTurnOutcome("clicked_survived");
      
      // Advance cylinder
      const nextChamber = (currentChamber + 1) % 6;
      setCurrentChamber(nextChamber);

      // Odds calculation check for Teflon Brain achievement
      if ((6 - nextChamber) <= 2) {
        unlockRouletteAchievement("The Teflon Brain");
      }
    }
  };

  const aiPullsTrigger = () => {
    const shotFires = currentChamber === bulletIndex;
    
    if (shotFires) {
      // BOOM! AI glitched out!
      playBoomSound();
      setRouletteTurnOutcome("ai_boomed");
      setRouletteExaminerMood("Glitched");
      setRouletteMode("gameover");
    } else {
      // CLICK. AI survived!
      playClickSound();
      setRouletteTurnOutcome("ai_survived");
      setRouletteExaminerMood("Menacing");
      
      // Advance cylinder
      const nextChamber = (currentChamber + 1) % 6;
      setCurrentChamber(nextChamber);
    }
  };

  const startMathGame = () => {
    setMathScore(0);
    setMathStreak(0);
    setMathTimer(30);
    setMathGameActive(true);
    setMathFeedback(null);
    setMathUserAns("");
    generateMathProblem();
  };

  const generateMathProblem = () => {
    const ops: ("+" | "-" | "*")[] = ["+", "-", "*"];
    const randomOp = ops[Math.floor(Math.random() * ops.length)];
    let n1 = 0;
    let n2 = 0;
    if (randomOp === "*") {
      n1 = Math.floor(Math.random() * 9) + 2; // 2 to 10
      n2 = Math.floor(Math.random() * 8) + 2; // 2 to 9
    } else {
      n1 = Math.floor(Math.random() * 80) + 10; // 10 to 90
      n2 = Math.floor(Math.random() * 80) + 10;
    }
    setMathNum1(n1);
    setMathNum2(n2);
    setMathOp(randomOp);
    setMathUserAns("");
  };

  const checkMathAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mathGameActive) return;
    
    let correct = 0;
    if (mathOp === "+") correct = mathNum1 + mathNum2;
    if (mathOp === "-") correct = mathNum1 - mathNum2;
    if (mathOp === "*") correct = mathNum1 * mathNum2;

    const parsedUser = parseInt(mathUserAns.trim());
    if (parsedUser === correct) {
      setMathScore((s) => s + 10 + Math.min(mathStreak, 5));
      setMathStreak((str) => str + 1);
      setMathFeedback({ isCorrect: true, text: "Correct! +10 Points" });
      generateMathProblem();
    } else {
      setMathStreak(0);
      setMathFeedback({ isCorrect: false, text: `Wrong! Correct answer was ${correct}.` });
      generateMathProblem();
    }
  };

  // ==========================================
  // PERIODIC MATCH GAMEPLAY
  // ==========================================
  const startPeriodicGame = () => {
    setPeriodicScore(0);
    setPeriodicTotal(0);
    setPeriodicFeedback(null);
    nextPeriodicRound();
  };

  const nextPeriodicRound = () => {
    const randomElement = elementBank[Math.floor(Math.random() * elementBank.length)];
    setPeriodicTarget(randomElement);

    // Generate 4 randomized options containing the correct symbol
    const correctSymbol = randomElement.symbol;
    const pool = elementBank.filter(e => e.symbol !== correctSymbol).map(e => e.symbol);
    const shuffledPool = pool.sort(() => 0.5 - Math.random()).slice(0, 3);
    const finalOptions = [...shuffledPool, correctSymbol].sort(() => 0.5 - Math.random());
    
    setPeriodicOptions(finalOptions);
    setPeriodicFeedback(null);
  };

  const checkPeriodicChoice = (chosenSymbol: string) => {
    setPeriodicTotal((t) => t + 1);
    if (chosenSymbol === periodicTarget.symbol) {
      setPeriodicScore((s) => s + 1);
      setPeriodicFeedback("Correct! " + periodicTarget.name + " symbol is indeed " + periodicTarget.symbol + " (Atomic No: " + periodicTarget.num + ").");
    } else {
      setPeriodicFeedback("Incorrect. The correct symbol for " + periodicTarget.name + " is " + periodicTarget.symbol + ".");
    }
  };

  // ==========================================
  // MEMORY FLIP GAMEPLAY
  // ==========================================
  const startMemoryGame = () => {
    const shuffled = [...memoryPairs].sort(() => 0.5 - Math.random());
    setMemoryCards(shuffled);
    setFlippedIndexes([]);
    setMatchedTexts([]);
    setMemoryMoves(0);
    setMemorySuccess(false);
  };

  const handleCardClick = (idx: number) => {
    if (flippedIndexes.length >= 2 || flippedIndexes.includes(idx) || matchedTexts.includes(memoryCards[idx].text)) {
      return;
    }

    const newFlipped = [...flippedIndexes, idx];
    setFlippedIndexes(newFlipped);

    if (newFlipped.length === 2) {
      setMemoryMoves((m) => m + 1);
      const firstCard = memoryCards[newFlipped[0]];
      const secondCard = memoryCards[newFlipped[1]];

      if (firstCard.matchId === secondCard.text) {
        setMatchedTexts((prev) => [...prev, firstCard.text, secondCard.text]);
        setFlippedIndexes([]);
        if (matchedTexts.length + 2 === memoryCards.length) {
          setMemorySuccess(true);
        }
      } else {
        setTimeout(() => {
          setFlippedIndexes([]);
        }, 1500);
      }
    }
  };

  // ==========================================
  // WORD SEARCH GAMEPLAY
  // ==========================================
  const handleLetterClick = (r: number, c: number) => {
    const existsIdx = selectedLetters.findIndex(cell => cell.r === r && cell.c === c);
    let updatedSelection = [];
    if (existsIdx > -1) {
      updatedSelection = selectedLetters.filter((_, idx) => idx !== existsIdx);
    } else {
      updatedSelection = [...selectedLetters, { r, c }];
    }
    setSelectedLetters(updatedSelection);

    // Build word from selections
    const word = updatedSelection.map(cell => initialGrid[cell.r][cell.c]).join("");
    const wordReversed = word.split("").reverse().join("");

    if (gridWords.includes(word) && !foundWords.includes(word)) {
      setFoundWords([...foundWords, word]);
      setSelectedLetters([]);
      setWordFeedback(`Found: ${word}! Great observational skill.`);
      setTimeout(() => setWordFeedback(null), 2500);
    } else if (gridWords.includes(wordReversed) && !foundWords.includes(wordReversed)) {
      setFoundWords([...foundWords, wordReversed]);
      setSelectedLetters([]);
      setWordFeedback(`Found: ${wordReversed}! Great observational skill.`);
      setTimeout(() => setWordFeedback(null), 2500);
    }
  };

  // ==========================================
  // QUIZ CENTER STATE ENGINE
  // ==========================================
  const [quizSubjectId, setQuizSubjectId] = useState<string>("science");
  const [quizDifficulty, setQuizDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [quizActive, setQuizActive] = useState(false);
  const [quizCurrentIndex, setQuizCurrentIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizTimer, setQuizTimer] = useState(45);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(["Novice Thinker"]);
  const [showScoreSummary, setShowScoreSummary] = useState(false);

  // Trigger math renderer on key game or quiz updates
  useEffect(() => {
    triggerMathRenderer();
  }, [
    hubTab,
    activeGameId,
    rouletteMode,
    rouletteQuestion,
    rouletteAnswered,
    teaserIndex,
    revealTeaserAnswer,
    quizActive,
    quizCurrentIndex,
    quizAnswered,
    showScoreSummary
  ]);

  useEffect(() => {
    let interval: any;
    if (quizActive && quizTimer > 0 && !quizAnswered) {
      interval = setInterval(() => {
        setQuizTimer((t) => t - 1);
      }, 1000);
    } else if (quizTimer === 0 && quizActive && !quizAnswered) {
      handleQuizAnswerSubmit(-1); // Auto submit with wrong index
    }
    return () => clearInterval(interval);
  }, [quizActive, quizTimer, quizAnswered]);

  const startQuiz = () => {
    setQuizCurrentIndex(0);
    setQuizScore(0);
    setQuizSelectedOption(null);
    setQuizAnswered(false);
    setQuizTimer(quizDifficulty === "easy" ? 45 : quizDifficulty === "medium" ? 30 : 20);
    setQuizActive(true);
    setShowScoreSummary(false);
  };

  const handleQuizAnswerSubmit = (optionIdx: number) => {
    setQuizSelectedOption(optionIdx);
    setQuizAnswered(true);

    const targetSubject = QUIZ_CENTER_DATA.find(q => q.id === quizSubjectId);
    const questions = targetSubject?.questions[quizDifficulty] || [];
    const currentQuestion = questions[quizCurrentIndex];

    if (optionIdx === currentQuestion?.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    const targetSubject = QUIZ_CENTER_DATA.find(q => q.id === quizSubjectId);
    const questions = targetSubject?.questions[quizDifficulty] || [];

    if (quizCurrentIndex + 1 < questions.length) {
      setQuizCurrentIndex((prev) => prev + 1);
      setQuizSelectedOption(null);
      setQuizAnswered(false);
      setQuizTimer(quizDifficulty === "easy" ? 45 : quizDifficulty === "medium" ? 30 : 20);
    } else {
      setQuizActive(false);
      setShowScoreSummary(true);
      // Unlock badge reward condition
      const totalQuestions = questions.length;
      const pct = (quizScore / totalQuestions) * 100;
      if (pct === 100) {
        let badgeName = "Perfect score! " + targetSubject?.name + " Master";
        if (!unlockedBadges.includes(badgeName)) {
          setUnlockedBadges([...unlockedBadges, badgeName]);
        }
      } else if (pct >= 50) {
        let badgeName = targetSubject?.name + " Tactician";
        if (!unlockedBadges.includes(badgeName)) {
          setUnlockedBadges([...unlockedBadges, badgeName]);
        }
      }
    }
  };

  // ==========================================
  // LEARNING VIDEOS STATE ENGINE
  // ==========================================
  const [videoSearchQuery, setVideoSearchQuery] = useState("");
  const [videoFilterSubject, setVideoFilterSubject] = useState<string>("All");
  const [videoFilterClass, setVideoFilterClass] = useState<string>("All");
  const [videoFilterBoard, setVideoFilterBoard] = useState<string>("All");
  const [videoFilterLanguage, setVideoFilterLanguage] = useState<string>("All");
  const [videoFilterCategory, setVideoFilterCategory] = useState<string>("All");

  const [activePlayVideo, setActivePlayVideo] = useState<VideoLesson | null>(null);
  const [bookmarkedVideoIds, setBookmarkedVideoIds] = useState<string[]>(["vid-phys-prism"]);
  const [watchedHistory, setWatchedHistory] = useState<string[]>([]);
  const [videoPlayStatus, setVideoPlayStatus] = useState(false);
  const [simulatedTime, setSimulatedTime] = useState(0);
  const [currentPlaylist, setCurrentPlaylist] = useState<VideoLesson[]>([CURATED_VIDEOS[0], CURATED_VIDEOS[2]]);

  // Filter lists
  const videoClasses = ["All", "Class 9", "Class 10", "Class 11", "Class 12"];
  const videoBoards = ["All", "CBSE", "ICSE", "State Boards"];
  const videoLanguages = ["All", "English", "Hindi", "Bilingual"];
  const videoCategories = ["All", "Virtual Lab", "Animated Topic", "NCERT Lesson", "Revision Short", "Exam Prep"];

  const filteredVideos = CURATED_VIDEOS.filter((vid) => {
    const matchesSearch = vid.title.toLowerCase().includes(videoSearchQuery.toLowerCase()) ||
                          vid.topic.toLowerCase().includes(videoSearchQuery.toLowerCase()) ||
                          vid.description.toLowerCase().includes(videoSearchQuery.toLowerCase());
    const matchesSubj = videoFilterSubject === "All" || vid.subject === videoFilterSubject;
    const matchesClass = videoFilterClass === "All" || vid.classLevel === videoFilterClass;
    const matchesBoard = videoFilterBoard === "All" || vid.board === videoFilterBoard;
    const matchesLang = videoFilterLanguage === "All" || vid.language === videoFilterLanguage;
    const matchesCat = videoFilterCategory === "All" || vid.category === videoFilterCategory;

    return matchesSearch && matchesSubj && matchesClass && matchesBoard && matchesLang && matchesCat;
  });

  const toggleBookmarkVideo = (vidId: string) => {
    setBookmarkedVideoIds((prev) => 
      prev.includes(vidId) ? prev.filter(id => id !== vidId) : [...prev, vidId]
    );
  };

  const handleOpenVideoPlayer = (vid: VideoLesson) => {
    setActivePlayVideo(vid);
    setVideoPlayStatus(true);
    setSimulatedTime(0);
    // Add to watched history
    if (!watchedHistory.includes(vid.id)) {
      setWatchedHistory((prev) => [...prev, vid.id]);
    }
  };

  // Video simulated timer
  useEffect(() => {
    let interval: any;
    if (videoPlayStatus && activePlayVideo) {
      interval = setInterval(() => {
        setSimulatedTime((t) => {
          if (t >= 100) {
            setVideoPlayStatus(false);
            return 100;
          }
          return t + 2;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [videoPlayStatus, activePlayVideo]);

  return (
    <div className="space-y-8 pb-12" id="learning-hub-root">
      
      {/* Dynamic Header Tab Panel */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden" id="hub-main-header">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl -ml-20 -mb-20" />

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-400/30 px-3.5 py-1.5 rounded-full text-xs font-bold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
              <span>Interactive Practice Sandbox</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight font-display">
              Mini Games & Learning Hub
            </h1>
            <p className="text-slate-300 text-sm max-w-xl font-medium">
              Transform high school academic concepts into engaging, tactile challenges. Master physics simulations, chemistry formulas, logic reasoning, and chapter board quizzes interactively.
            </p>
          </div>

          {/* Tab buttons */}
          <div className="flex bg-slate-800/80 border border-slate-700/60 p-1.5 rounded-2xl w-full md:w-auto shrink-0 gap-1">
            <button
              onClick={() => setHubTab("games")}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                hubTab === "games"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/40"
              }`}
              id="hub-tab-games-btn"
            >
              <Gamepad2 className="h-4.5 w-4.5" />
              <span>Mini Games</span>
            </button>
            <button
              onClick={() => setHubTab("quizzes")}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                hubTab === "quizzes"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/40"
              }`}
              id="hub-tab-quizzes-btn"
            >
              <Award className="h-4.5 w-4.5" />
              <span>Quiz Center</span>
            </button>
            <button
              onClick={() => setHubTab("videos")}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                hubTab === "videos"
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/40"
              }`}
              id="hub-tab-videos-btn"
            >
              <Tv className="h-4.5 w-4.5" />
              <span>Learning Videos</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: MINI-GAMES COMPONENT */}
      {/* ================================================================= */}
      {hubTab === "games" && (
        <div className="space-y-8" id="games-tab-section">
          
          {/* Games list or active game panel */}
          {activeGameId === null ? (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 flex items-center gap-2">
                  <Gamepad2 className="text-indigo-600 h-5.5 w-5.5" />
                  <span>Choose Your Educational Mini-Game</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Select a gamified subject exercise below to boost physical chemistry, algebra steps, and biological logic skills instantly.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {MINI_GAMES.map((game) => {
                  const Icon = game.icon;
                  return (
                    <motion.div
                      key={game.id}
                      whileHover={{ scale: 1.01 }}
                      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between group hover:border-indigo-300 transition-all"
                      id={`game-card-${game.id}`}
                    >
                      <div className="p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className={`h-11 w-11 bg-gradient-to-br ${game.color.includes("orange") ? "from-orange-500 to-red-600" : game.color.includes("teal") ? "from-teal-500 to-emerald-600" : game.color.includes("blue") ? "from-blue-500 to-indigo-600" : game.color.includes("purple") ? "from-purple-500 to-pink-600" : "from-amber-500 to-yellow-600"} rounded-xl flex items-center justify-center text-white`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                            game.difficulty === "Easy" 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                              : game.difficulty === "Medium"
                              ? "bg-blue-50 text-blue-700 border-blue-100"
                              : "bg-red-50 text-red-700 border-red-100"
                          }`}>
                            {game.difficulty}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                            {game.name}
                          </h3>
                          <p className="text-xs text-slate-500 leading-relaxed font-medium">
                            {game.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {game.playTime}
                        </span>
                        <button
                          onClick={() => {
                            setActiveGameId(game.id);
                            if (game.id === "math-rush") startMathGame();
                            if (game.id === "periodic-match") startPeriodicGame();
                            if (game.id === "memory-term") startMemoryGame();
                            if (game.id === "brain-teaser") { setRevealTeaserAnswer(false); }
                          }}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                          id={`play-btn-${game.id}`}
                        >
                          <span>Play Game</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-6" id="active-game-container">
              
              {/* Active Game Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setActiveGameId(null);
                      setMathGameActive(false);
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 rounded-xl text-xs font-bold transition-all"
                    id="back-to-sandbox-btn"
                  >
                    ← Back to Sandbox
                  </button>
                  <div className="h-4 w-px bg-slate-200" />
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-800">
                    {MINI_GAMES.find(g => g.id === activeGameId)?.name}
                  </h2>
                </div>

                <button
                  onClick={() => {
                    if (activeGameId === "math-rush") startMathGame();
                    if (activeGameId === "periodic-match") startPeriodicGame();
                    if (activeGameId === "memory-term") startMemoryGame();
                    if (activeGameId === "oral-exam-roulette") setRouletteMode("setup");
                  }}
                  className="p-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                  title="Reset Game State"
                  id="reset-game-btn"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>

              {/* SPECIAL GAME: ORAL EXAM RUSSIAN ROULETTE */}
              {activeGameId === "oral-exam-roulette" && (
                <div 
                  className={`rounded-3xl p-6 sm:p-8 border transition-all duration-[800ms] relative ${
                    rouletteMode === "playing" 
                      ? "bg-[#0B0C10] border-[#FF003C] text-[#FF003C] shadow-[0_0_20px_rgba(255,0,60,0.15)] animate-[pulse_6s_infinite]" 
                      : "bg-slate-900 border-slate-700 text-slate-100"
                  }`}
                  id="roulette-game-playground"
                >
                  {/* Death Sequence Overlay */}
                  {deathSequenceStep !== "none" && (
                    <div className="absolute inset-0 z-50 rounded-3xl overflow-hidden flex flex-col items-center justify-center">
                      {deathSequenceStep === "flash" && (
                        <div className="absolute inset-0 bg-red-600 animate-pulse" />
                      )}
                      {deathSequenceStep === "shake" && (
                        <div className="absolute inset-0 bg-black/85" />
                      )}
                      {deathSequenceStep === "skull" && (
                        <div className="absolute inset-0 bg-[#0B0C10] flex flex-col items-center justify-center p-4">
                          <motion.div 
                            initial={{ scale: 0.1, rotate: -45 }}
                            animate={{ scale: [1, 1.3, 1], rotate: [0, 5, -5, 0] }}
                            transition={{ repeat: Infinity, duration: 0.5 }}
                            className="text-red-600 text-center space-y-6"
                          >
                            <Skull className="h-40 w-40 animate-bounce mx-auto filter drop-shadow-[0_0_15px_rgba(255,0,60,0.8)]" />
                            <h1 className="text-4xl md:text-5xl font-black tracking-widest font-mono uppercase">
                              ACADEMIC FAILURE
                            </h1>
                            <p className="text-red-400 font-bold uppercase text-sm tracking-wider font-mono">
                              Cylinder position: {currentChamber + 1} | Bullet position: {bulletIndex + 1}
                            </p>
                            <span className="inline-block bg-red-950 border border-red-500 px-4 py-2 rounded text-red-200 text-xs font-black font-mono">
                              DISMISSED & EXPELLED
                            </span>
                          </motion.div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* SETUP MODE */}
                  {rouletteMode === "setup" && (
                    <div className="space-y-8" id="roulette-setup-panel">
                      <div className="text-center space-y-3">
                        <div className="h-16 w-16 bg-red-950/40 border border-red-500/30 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                          <Skull className="h-8 w-8" />
                        </div>
                        <div className="space-y-1">
                          <h2 className="text-2xl font-black tracking-tight text-white font-display">
                            The Ultimate Oral Exam
                          </h2>
                          <p className="text-slate-400 text-xs sm:text-sm font-medium max-w-md mx-auto">
                            Face the cold, strict, and uncompromising AI Examiner. Will your academic knowledge shield you, or will you pull the trigger on a loaded cylinder?
                          </p>
                        </div>
                      </div>

                      <div className="max-w-2xl mx-auto space-y-6 bg-slate-800/40 border border-slate-700/50 p-6 rounded-2xl text-left">
                        <div className="space-y-2">
                          <label className="block text-xs font-extrabold text-slate-300 uppercase">
                            Subject Focus
                          </label>
                          <select
                            value={rouletteSubject}
                            onChange={(e) => setRouletteSubject(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-red-500"
                          >
                            <option value="Science">Science (Physics, Chemistry, Biology)</option>
                            <option value="Mathematics">Mathematics (Quadratic Equations)</option>
                            <option value="History">History (Colonial India & Freedom Struggle)</option>
                            <option value="Computer Science">Computer Science & AI</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-xs font-extrabold text-slate-300 uppercase">
                            Your Strongest Topic (For Poetic Justice Check)
                          </label>
                          <input
                            type="text"
                            value={rouletteStrongestTopic}
                            onChange={(e) => setRouletteStrongestTopic(e.target.value)}
                            placeholder="e.g. Optics, Methane, Stack..."
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 placeholder-slate-600 focus:outline-none focus:border-red-500"
                          />
                          <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                            Claiming a strongest topic unlocks the <strong>Poetic Justice</strong> achievement if you fail on it!
                          </p>
                        </div>

                        <div className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-xl space-y-1 text-center">
                          <Target className="h-6 w-6 text-red-500 mx-auto" />
                          <p className="text-xs font-extrabold text-slate-200 uppercase">
                            Single Player Examination Rules
                          </p>
                          <p className="text-[11px] text-slate-400 leading-relaxed font-medium max-w-sm mx-auto">
                            Answer correctly to compel the AI Examiner to fire the cylinder. Answer wrong, and you will be forced to pull the trigger on yourself. Cylinders do not spin again on failure: the risk compounds!
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => startRouletteGame()}
                          className="w-full py-3.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all cursor-pointer"
                        >
                          Enter the Examination Room
                        </button>
                      </div>

                      {/* Achievements Drawer at setup */}
                      <div className="border-t border-slate-850 pt-6 max-w-4xl mx-auto space-y-4 text-left">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-black tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                            <Award className="h-4 w-4 text-red-500" />
                            <span>Academic Achievements Unlocked ({rouletteAchievements.length}/5)</span>
                          </h4>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                          {[
                            { id: "Academic Master", desc: "Successfully compel the AI Examiner to fire without making errors." },
                            { id: "The Teflon Brain", desc: "Survive a trigger pull when failure chance is 1/2 or greater." },
                            { id: "Academic Immunity", desc: "Correctly answer 5 questions in a row in Single Player." },
                            { id: "Schooled on the First Drop", desc: "Get eliminated on the very first question of the exam." },
                            { id: "Poetic Justice", desc: "Get eliminated on the specific topic you claimed was your strongest." }
                          ].map((ach) => {
                            const isUnlocked = rouletteAchievements.includes(ach.id);
                            return (
                              <div 
                                key={ach.id} 
                                className={`p-3 rounded-xl border text-center space-y-1 transition-all ${
                                  isUnlocked 
                                    ? "bg-red-500/10 border-red-500/40 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.05)]" 
                                    : "bg-slate-900/20 border-slate-800 text-slate-600"
                                }`}
                              >
                                <Award className={`h-6 w-6 mx-auto ${isUnlocked ? "text-red-500" : "text-slate-700"}`} />
                                <div className="text-[10px] font-black leading-tight uppercase">{ach.id}</div>
                                <div className="text-[8px] leading-snug font-medium text-slate-500">{ach.desc}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PLAYING MODE */}
                  {rouletteMode === "playing" && rouletteQuestion && (
                    <CyberpunkConfrontation
                      subject={rouletteSubject}
                      topic={rouletteQuestion.topic}
                      question={rouletteQuestion}
                      selectedAns={rouletteSelectedAns}
                      answered={rouletteAnswered}
                      turnOutcome={rouletteTurnOutcome}
                      currentChamber={currentChamber}
                      bulletIndex={bulletIndex}
                      chamberCount={6}
                      incorrectAnswers={incorrectAnswers}
                      consecutiveCorrect={consecutiveCorrect}
                      examinerMood={rouletteExaminerMood}
                      onSubmitAnswer={handleRouletteAnswerSubmit}
                      onPullSelfTrigger={pullSelfTrigger}
                      onAiPullsTrigger={aiPullsTrigger}
                      onNextQuestion={() => fetchNextRouletteQuestion(rouletteQuestion)}
                      onExitGame={() => setActiveGameId(null)}
                    />
                  )}

                  {/* GAMEOVER MODE */}
                  {rouletteMode === "gameover" && (
                    <div className="text-center space-y-8 max-w-xl mx-auto py-8" id="roulette-gameover-panel">
                      
                      {/* Result visual */}
                      {rouletteTurnOutcome === "ai_boomed" ? (
                        <div className="space-y-4">
                          <div className="h-20 w-20 bg-emerald-950 border border-emerald-500 text-emerald-400 rounded-full flex items-center justify-center mx-auto animate-bounce shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                            <Award className="h-10 w-10" />
                          </div>
                          <div className="space-y-2">
                            <h2 className="text-3xl font-black tracking-tight text-white font-display uppercase">
                              Survival Champion!
                            </h2>
                            <p className="text-zinc-400 text-xs sm:text-sm font-medium">
                              The AI Examiner's cylinder detonated! You survived the high-stakes curriculum and proved your complete academic mastery.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="h-20 w-20 bg-red-950/40 border border-[#FF003C] text-[#FF003C] rounded-full flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(255,0,60,0.3)]">
                            <Skull className="h-10 w-10 animate-pulse" />
                          </div>
                          <div className="space-y-2">
                            <h2 className="text-3xl font-black tracking-tight text-white font-display uppercase">
                              Semester Expelled
                            </h2>
                            <p className="text-zinc-400 text-xs sm:text-sm font-medium">
                              The chamber wasn't empty. Your incorrect answers loaded the pressure until the ultimate failure triggered.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Display Achievements Unlocked during session */}
                      <div className="bg-black/60 border border-red-500/20 p-6 rounded-2xl space-y-4 text-left">
                        <h4 className="text-xs font-black uppercase text-red-500 tracking-wider">
                          Unlocked Core Achievements
                        </h4>
                        
                        <div className="space-y-2.5">
                          {[
                            { id: "Academic Master", desc: "Successfully compel the AI Examiner to fire without making errors." },
                            { id: "The Teflon Brain", desc: "Survive a trigger pull when failure chance is 1/2 or greater." },
                            { id: "Academic Immunity", desc: "Correctly answer 5 questions in a row in Single Player." },
                            { id: "Schooled on the First Drop", desc: "Get eliminated on the very first question of the exam." },
                            { id: "Poetic Justice", desc: "Get eliminated on the specific topic you claimed was your strongest." }
                          ].map((ach) => {
                            const isUnlocked = rouletteAchievements.includes(ach.id);
                            if (!isUnlocked) return null;
                            return (
                              <div 
                                key={ach.id} 
                                className="flex items-center gap-3 bg-red-950/20 border border-red-500/30 px-3.5 py-2.5 rounded-xl text-xs text-red-400"
                              >
                                <Award className="h-5 w-5 shrink-0 text-red-500" />
                                <div>
                                  <div className="font-black uppercase tracking-wider">{ach.id}</div>
                                  <div className="text-[10px] text-zinc-400 font-medium">{ach.desc}</div>
                                </div>
                              </div>
                            );
                          })}
                          {rouletteAchievements.length === 0 && (
                            <p className="text-xs text-zinc-500 font-bold uppercase text-center py-2">
                              No achievements unlocked yet. Keep trying!
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                          type="button"
                          onClick={() => setRouletteMode("setup")}
                          className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Retry Exam
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveGameId(null);
                          }}
                          className="px-6 py-3.5 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Exit Exam Room
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* GAME 1: MATH PUZZLE RUSH */}
              {activeGameId === "math-rush" && (
                <div className="max-w-xl mx-auto space-y-6 py-4" id="math-rush-playground">
                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200/60 px-4 py-3 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                      <Timer className="h-4 w-4 text-indigo-500" />
                      <span>Timer: <strong className={`text-sm ${mathTimer < 10 ? "text-red-600 animate-pulse" : "text-slate-800"}`}>{mathTimer}s</strong></span>
                    </div>
                    <div className="text-xs font-bold text-slate-500">
                      Score: <strong className="text-sm text-indigo-600">{mathScore}</strong>
                    </div>
                    <div className="text-xs font-bold text-slate-500 flex items-center gap-1">
                      <Flame className="h-4 w-4 text-orange-500" />
                      <span>Streak: <strong className="text-sm text-orange-600">{mathStreak}</strong></span>
                    </div>
                  </div>

                  {!mathGameActive ? (
                    <div className="text-center py-8 space-y-4">
                      <div className="h-16 w-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
                        <Flame className="h-8 w-8" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-extrabold text-slate-800">
                          Ready for the Arithmetic Calculation Speedrun?
                        </p>
                        <p className="text-xs text-slate-500">
                          Solve as many operations as possible. Streaks multiply scoring weight.
                        </p>
                      </div>
                      <button
                        onClick={startMathGame}
                        className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-indigo-700 transition-all"
                        id="start-math-rush-btn"
                      >
                        Start 30-Second Challenge
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={checkMathAnswer} className="space-y-6">
                      <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-3xl p-8 border border-slate-200 text-center relative overflow-hidden">
                        <div className="text-5xl font-extrabold tracking-tight text-slate-800 select-none font-mono">
                          {mathNum1} {mathOp === "*" ? "×" : mathOp} {mathNum2}
                        </div>
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-2 block">
                          Enter your mathematical response below
                        </span>
                      </div>

                      <div className="flex gap-3">
                        <input
                          type="number"
                          value={mathUserAns}
                          onChange={(e) => setMathUserAns(e.target.value)}
                          placeholder="Your answer..."
                          className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 font-extrabold text-center font-mono"
                          autoFocus
                          required
                          id="math-answer-input"
                        />
                        <button
                          type="submit"
                          className="px-6 py-3 bg-indigo-600 text-white font-extrabold rounded-xl text-sm hover:bg-indigo-700 transition-all shrink-0"
                          id="math-submit-btn"
                        >
                          Submit
                        </button>
                      </div>
                    </form>
                  )}

                  {mathFeedback && (
                    <div className={`p-4 rounded-xl text-xs font-bold border text-center ${
                      mathFeedback.isCorrect 
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                        : "bg-red-50 border-red-200 text-red-800"
                    }`} id="math-feedback-box">
                      {mathFeedback.text}
                    </div>
                  )}
                </div>
              )}

              {/* GAME 2: PERIODIC TABLE MATCH */}
              {activeGameId === "periodic-match" && (
                <div className="max-w-xl mx-auto space-y-6 py-4" id="periodic-playground">
                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200/60 px-4 py-3 rounded-2xl">
                    <span className="text-xs font-bold text-slate-500">
                      Group Score: <strong className="text-sm text-indigo-600">{periodicScore} / {periodicTotal}</strong>
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Theme: Chemical Symbols
                    </span>
                  </div>

                  <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-3xl p-8 border border-teal-200 text-center space-y-4">
                    <span className="text-[11px] font-extrabold text-teal-800 uppercase tracking-wider bg-white border border-teal-200 px-3 py-1 rounded-full">
                      Which symbol matches the chemical element?
                    </span>
                    <div className="text-4xl font-extrabold text-slate-800 font-display">
                      {periodicTarget.name}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Atomic Number: {periodicTarget.num}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {periodicOptions.map((symbolOption) => (
                      <button
                        key={symbolOption}
                        onClick={() => checkPeriodicChoice(symbolOption)}
                        disabled={periodicFeedback !== null}
                        className={`py-4 rounded-xl border font-mono font-bold text-lg sm:text-xl transition-all ${
                          periodicFeedback !== null
                            ? symbolOption === periodicTarget.symbol
                              ? "bg-emerald-500 text-white border-emerald-500"
                              : "bg-slate-100 text-slate-400 border-slate-200"
                            : "bg-white hover:bg-teal-50 border-slate-200 hover:border-teal-300 text-slate-700"
                        }`}
                        id={`periodic-option-btn-${symbolOption}`}
                      >
                        {symbolOption}
                      </button>
                    ))}
                  </div>

                  {periodicFeedback && (
                    <div className="space-y-4 text-center">
                      <div className={`p-4 rounded-xl text-xs sm:text-sm font-bold border ${
                        periodicFeedback.includes("Correct") 
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                          : "bg-red-50 border-red-200 text-red-800"
                      }`} id="periodic-feedback-box">
                        {periodicFeedback}
                      </div>

                      <button
                        onClick={nextPeriodicRound}
                        className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all"
                        id="periodic-next-round-btn"
                      >
                        Next Element Round
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* GAME 3: MEMORY CARD MATCH */}
              {activeGameId === "memory-term" && (
                <div className="max-w-2xl mx-auto space-y-6 py-4" id="memory-playground">
                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200/60 px-4 py-3 rounded-2xl">
                    <span className="text-xs font-bold text-slate-500">
                      Total Moves: <strong className="text-sm text-indigo-600">{memoryMoves}</strong>
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Pairs Matched: <strong className="text-sm text-indigo-600">{matchedTexts.length / 2} / 6</strong>
                    </span>
                  </div>

                  {memorySuccess && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
                      <div className="h-12 w-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                        <Check className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm sm:text-base font-extrabold text-emerald-900">
                          Syllabus Matrix Cleared!
                        </h4>
                        <p className="text-xs text-emerald-700 font-medium">
                          You successfully associated chemical formulas, physics laws, and cell structures in only {memoryMoves} moves.
                        </p>
                      </div>
                      <button
                        onClick={startMemoryGame}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all"
                        id="restart-memory-game-btn"
                      >
                        Play Again
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {memoryCards.map((card, idx) => {
                      const isFlipped = flippedIndexes.includes(idx) || matchedTexts.includes(card.text);
                      return (
                        <button
                          key={idx}
                          onClick={() => handleCardClick(idx)}
                          className={`aspect-[4/3] rounded-xl border text-center flex items-center justify-center p-2 text-[10px] sm:text-xs font-extrabold transition-all duration-300 ${
                            isFlipped
                              ? "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-inner"
                              : "bg-gradient-to-tr from-indigo-600 to-indigo-700 border-indigo-700 text-white shadow-sm hover:translate-y-[-2px]"
                          }`}
                          id={`memory-card-${idx}`}
                        >
                          {isFlipped ? (
                            <span className="break-words line-clamp-3">{card.text}</span>
                          ) : (
                            <span className="text-sm">?</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* GAME 4: WORD SEARCH */}
              {activeGameId === "word-search" && (
                <div className="max-w-xl mx-auto space-y-6 py-4" id="word-search-playground">
                  <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>Scientific Vocabulary List</span>
                      <span className="text-indigo-600">{foundWords.length} / {gridWords.length} Words Found</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {gridWords.map((word) => {
                        const found = foundWords.includes(word);
                        return (
                          <span
                            key={word}
                            className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                              found 
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800 line-through" 
                                : "bg-white border-slate-200 text-slate-600"
                            }`}
                          >
                            {word}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Character Grid */}
                  <div className="bg-white border border-slate-200 p-4 rounded-3xl flex justify-center">
                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
                      {initialGrid.map((row, rIdx) => 
                        row.map((char, cIdx) => {
                          const isSelected = selectedLetters.some(cell => cell.r === rIdx && cell.c === cIdx);
                          return (
                            <button
                              key={`${rIdx}-${cIdx}`}
                              onClick={() => handleLetterClick(rIdx, cIdx)}
                              className={`h-9 w-9 sm:h-11 sm:w-11 rounded-xl text-xs sm:text-sm font-extrabold font-mono border transition-all ${
                                isSelected
                                  ? "bg-indigo-600 border-indigo-600 text-white scale-105"
                                  : "bg-slate-50 hover:bg-slate-100 border-slate-200/60 text-slate-800"
                              }`}
                              id={`word-letter-${rIdx}-${cIdx}`}
                            >
                              {char}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {wordFeedback && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center text-xs font-bold">
                      {wordFeedback}
                    </div>
                  )}
                </div>
              )}

              {/* GAME 5: DAILY BRAIN TEASERS */}
              {activeGameId === "brain-teaser" && (
                <div className="max-w-xl mx-auto space-y-6 py-4" id="brain-teaser-playground">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-800 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full flex items-center gap-1">
                      <Brain className="h-4 w-4" />
                      <span>Riddle Teaser of the Day</span>
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => {
                          setTeaserIndex(0);
                          setRevealTeaserAnswer(false);
                        }}
                        className={`h-2 w-2 rounded-full ${teaserIndex === 0 ? "bg-amber-600" : "bg-slate-200"}`}
                        title="Teaser 1"
                      />
                      <button
                        onClick={() => {
                          setTeaserIndex(1);
                          setRevealTeaserAnswer(false);
                        }}
                        className={`h-2 w-2 rounded-full ${teaserIndex === 1 ? "bg-amber-600" : "bg-slate-200"}`}
                        title="Teaser 2"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/60 p-6 sm:p-8 rounded-3xl space-y-6 relative">
                    <div className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed font-serif italic text-center">
                      "{dailyTeasers[teaserIndex].riddle}"
                    </div>

                    <div className="flex justify-center">
                      {!revealTeaserAnswer ? (
                        <button
                          onClick={() => setRevealTeaserAnswer(true)}
                          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                          id="reveal-answer-btn"
                        >
                          <Lightbulb className="h-4 w-4" />
                          <span>Reveal Logical Solution</span>
                        </button>
                      ) : (
                        <div className="space-y-4 w-full border-t border-slate-200 pt-5 text-center">
                          <div className="space-y-1">
                            <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-widest block">
                              Correct Logical Deduction
                            </span>
                            <p className="text-base font-extrabold text-slate-800">
                              {dailyTeasers[teaserIndex].answer}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-sm mx-auto">
                            {dailyTeasers[teaserIndex].explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: QUIZ CENTER */}
      {/* ================================================================= */}
      {hubTab === "quizzes" && (
        <div className="space-y-8" id="quizzes-tab-section">
          
          {!quizActive && !showScoreSummary ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Quiz setup and subject selection */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                    <Award className="text-rose-500 h-5.5 w-5.5" />
                    <span>Configure Quiz Session Parameters</span>
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Customize subject verticals and difficulty ranges to prepare dynamically for JEE, NEET, and school boards.
                  </p>
                </div>

                {/* Sub category sections */}
                <div className="space-y-4">
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest block">
                    Choose Subject / Syllabus Vertical
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {QUIZ_CENTER_DATA.map((subj) => (
                      <button
                        key={subj.id}
                        onClick={() => setQuizSubjectId(subj.id)}
                        className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                          quizSubjectId === subj.id
                            ? "bg-indigo-50 border-indigo-300 shadow-sm"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-200/60"
                        }`}
                        id={`quiz-subj-btn-${subj.id}`}
                      >
                        <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border ${
                          quizSubjectId === subj.id 
                            ? "bg-indigo-600 text-white border-indigo-600" 
                            : "bg-white text-slate-400 border-slate-200"
                        }`}>
                          <FileText className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-slate-800">{subj.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold">{subj.category}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty config */}
                <div className="space-y-3">
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest block">
                    Difficulty Profile
                  </span>
                  <div className="flex gap-2">
                    {(["easy", "medium", "hard"] as const).map((diff) => (
                      <button
                        key={diff}
                        onClick={() => setQuizDifficulty(diff)}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold uppercase border tracking-wider transition-all ${
                          quizDifficulty === diff
                            ? diff === "easy"
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm font-black"
                              : diff === "medium"
                              ? "bg-blue-50 border-blue-300 text-blue-800 shadow-sm font-black"
                              : "bg-red-50 border-red-300 text-red-800 shadow-sm font-black"
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-500"
                        }`}
                        id={`quiz-diff-btn-${diff}`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action button */}
                <div className="pt-4">
                  <button
                    onClick={startQuiz}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-sm transition-all flex items-center justify-center gap-2"
                    id="trigger-quiz-session-btn"
                  >
                    <Play className="h-4 w-4" />
                    <span>Launch Timed Exam Session</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Performance Badge Wall */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Badge Container */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b border-slate-150 pb-2">
                    Unlocked Achievements ({unlockedBadges.length})
                  </h3>

                  <div className="space-y-3">
                    {unlockedBadges.map((badge, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-slate-50 border border-slate-150 p-2.5 rounded-xl">
                        <div className="h-8 w-8 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-center text-amber-600 shrink-0">
                          <Award className="h-4.5 w-4.5" />
                        </div>
                        <span className="text-xs font-extrabold text-slate-700">{badge}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Performance Analytics visualization */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b border-slate-150 pb-2">
                    Performance Stats
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-500">
                        <span>Concept Retention</span>
                        <span>82%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: "82%" }} />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-500">
                        <span>Average Speed Quotient</span>
                        <span>74%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500" style={{ width: "74%" }} />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          ) : showScoreSummary ? (
            <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-center space-y-6" id="quiz-summary-panel">
              <div className="h-16 w-16 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center mx-auto text-indigo-600">
                <Award className="h-8 w-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-slate-800">
                  Quiz Completed Successfully!
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Dynamic analysis results for Subject: <strong className="text-indigo-600 capitalize">{quizSubjectId}</strong>
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5">
                <div className="text-4xl font-black text-indigo-600">
                  {quizScore} / {QUIZ_CENTER_DATA.find(q => q.id === quizSubjectId)?.questions[quizDifficulty].length || 0}
                </div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-1 block">
                  Final Retained Score
                </span>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  onClick={() => {
                    setShowScoreSummary(false);
                    setQuizActive(false);
                  }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-all"
                  id="quiz-lobby-btn"
                >
                  Back to Lobby
                </button>
                <button
                  onClick={startQuiz}
                  className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all"
                  id="quiz-retry-btn"
                >
                  Retry Quiz Session
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6" id="quiz-active-panel">
              
              {/* Question Ticker */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
                  Question {quizCurrentIndex + 1} of {QUIZ_CENTER_DATA.find(q => q.id === quizSubjectId)?.questions[quizDifficulty].length || 0}
                </span>

                <div className="flex items-center gap-1 text-xs font-extrabold text-slate-500">
                  <Timer className={`h-4.5 w-4.5 ${quizTimer < 8 ? "text-red-500 animate-pulse" : "text-slate-400"}`} />
                  <span>Time Limit: <strong className={quizTimer < 8 ? "text-red-600 text-sm" : ""}>{quizTimer}s</strong></span>
                </div>
              </div>

              {/* Active question */}
              {(() => {
                const targetSubject = QUIZ_CENTER_DATA.find(q => q.id === quizSubjectId);
                const questionList = targetSubject?.questions[quizDifficulty] || [];
                const item = questionList[quizCurrentIndex];
                if (!item) return <div className="text-xs text-slate-400 font-bold">Error loading question.</div>;

                return (
                  <div className="space-y-6">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-800 leading-snug">
                      {item.question}
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                      {item.options.map((opt, oIdx) => {
                        const isSelected = quizSelectedOption === oIdx;
                        const isCorrectOption = oIdx === item.correctIndex;
                        const showCorrectMarker = quizAnswered && isCorrectOption;
                        const showWrongMarker = quizAnswered && isSelected && !isCorrectOption;

                        return (
                          <button
                            key={oIdx}
                            onClick={() => {
                              if (!quizAnswered) handleQuizAnswerSubmit(oIdx);
                            }}
                            disabled={quizAnswered}
                            className={`p-4 rounded-2xl border text-left text-xs sm:text-sm font-bold transition-all flex justify-between items-center ${
                              quizAnswered
                                ? showCorrectMarker
                                  ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                                  : showWrongMarker
                                  ? "bg-red-50 border-red-500 text-red-900"
                                  : "bg-slate-50 border-slate-150 text-slate-400"
                                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                            }`}
                            id={`quiz-option-btn-${oIdx}`}
                          >
                            <span>{opt}</span>
                            {quizAnswered && (
                              <span>
                                {showCorrectMarker && <span className="text-emerald-600 font-extrabold">✓</span>}
                                {showWrongMarker && <span className="text-red-600 font-extrabold">✗</span>}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizAnswered && (
                      <div className="space-y-4">
                        <div className="bg-indigo-50 border border-indigo-150 p-4 rounded-2xl space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase text-indigo-950 flex items-center gap-1">
                            <Lightbulb className="h-4 w-4 text-indigo-600" />
                            <span>Didactical Explanation</span>
                          </h4>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">
                            {item.explanation}
                          </p>
                        </div>

                        <button
                          onClick={handleNextQuizQuestion}
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs sm:text-sm transition-all"
                          id="quiz-next-question-btn"
                        >
                          {quizCurrentIndex + 1 < questionList.length ? "Proceed to Next Question" : "Complete Exam Session"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

            </div>
          )}

        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: LEARNING VIDEOS */}
      {/* ================================================================= */}
      {hubTab === "videos" && (
        <div className="space-y-8" id="videos-tab-section">
          
          {/* Main search and filter strip */}
          <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-4">
            
            {/* Row 1: Search and simple triggers */}
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search virtual laboratory experiments, trigonometry tricks, chemistry practicals..."
                  value={videoSearchQuery}
                  onChange={(e) => setVideoSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-sm text-slate-800 font-medium"
                  id="video-search-input"
                />
              </div>

              {/* Subject selectors */}
              <div className="flex bg-slate-100 p-1 rounded-xl shrink-0">
                {(["All", "Science", "Mathematics", "Computer Science"] as const).map((subj) => (
                  <button
                    key={subj}
                    onClick={() => setVideoFilterSubject(subj)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      videoFilterSubject === subj
                        ? "bg-white text-slate-800 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                    id={`video-subject-filter-btn-${subj.replace(" ", "-")}`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Secondary dropdown filters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-3">
              
              {/* Class selector */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block" htmlFor="video-filter-class">
                  Class level
                </label>
                <select
                  id="video-filter-class"
                  value={videoFilterClass}
                  onChange={(e) => setVideoFilterClass(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-600"
                >
                  {videoClasses.map((cl) => (
                    <option key={cl} value={cl}>{cl}</option>
                  ))}
                </select>
              </div>

              {/* Board Selector */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block" htmlFor="video-filter-board">
                  Educational Board
                </label>
                <select
                  id="video-filter-board"
                  value={videoFilterBoard}
                  onChange={(e) => setVideoFilterBoard(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-600"
                >
                  {videoBoards.map((bd) => (
                    <option key={bd} value={bd}>{bd}</option>
                  ))}
                </select>
              </div>

              {/* Language Selector */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block" htmlFor="video-filter-lang">
                  Instruction Language
                </label>
                <select
                  id="video-filter-lang"
                  value={videoFilterLanguage}
                  onChange={(e) => setVideoFilterLanguage(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-600"
                >
                  {videoLanguages.map((lg) => (
                    <option key={lg} value={lg}>{lg}</option>
                  ))}
                </select>
              </div>

              {/* Category Selector */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block" htmlFor="video-filter-cat">
                  Format / Category
                </label>
                <select
                  id="video-filter-cat"
                  value={videoFilterCategory}
                  onChange={(e) => setVideoFilterCategory(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-600"
                >
                  {videoCategories.map((ct) => (
                    <option key={ct} value={ct}>{ct}</option>
                  ))}
                </select>
              </div>

            </div>

          </div>

          {/* Video Grid layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredVideos.map((vid) => {
                const isBookmarked = bookmarkedVideoIds.includes(vid.id);
                const isCompleted = watchedHistory.includes(vid.id);
                return (
                  <motion.article
                    key={vid.id}
                    layout
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group hover:border-indigo-300 hover:shadow-md transition-all relative"
                    id={`video-card-${vid.id}`}
                  >
                    
                    {/* Thumbnail box */}
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-900">
                      <img
                        src={vid.thumbnail}
                        alt={vid.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300 opacity-90"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Play overlay trigger */}
                      <button
                        onClick={() => handleOpenVideoPlayer(vid)}
                        className="absolute inset-0 flex items-center justify-center bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-all duration-200"
                        aria-label={`Play ${vid.title}`}
                      >
                        <div className="h-12 w-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-all">
                          <Play className="h-6 w-6 ml-0.5 fill-current" />
                        </div>
                      </button>

                      {/* Floating badglets */}
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="bg-slate-900/80 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded backdrop-blur-sm">
                          {vid.category}
                        </span>
                      </div>

                      {/* Float duration */}
                      <span className="absolute bottom-3 right-3 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm">
                        {vid.duration}
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className="p-4 space-y-2 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-indigo-600 uppercase">
                          {vid.subject} • {vid.classLevel}
                        </span>
                        
                        <div className="flex gap-1">
                          {isCompleted && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-extrabold px-1.5 py-0.5 rounded">
                              ✓ Completed
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-extrabold text-sm text-slate-800 leading-snug group-hover:text-indigo-600 transition-colors">
                        {vid.title}
                      </h3>

                      <p className="text-xs text-slate-400 font-medium">
                        {vid.topic} • {vid.views}
                      </p>
                    </div>

                    {/* Actions Strip */}
                    <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
                      
                      {/* Bookmark trigger */}
                      <button
                        onClick={() => toggleBookmarkVideo(vid.id)}
                        className={`p-1 rounded-lg border transition-all ${
                          isBookmarked
                            ? "bg-indigo-50 border-indigo-200 text-indigo-600"
                            : "bg-white border-slate-200 text-slate-400 hover:text-slate-600"
                        }`}
                        title={isBookmarked ? "Remove Bookmark" : "Add Bookmark"}
                        id={`video-bookmark-btn-${vid.id}`}
                      >
                        <Bookmark className="h-4.5 w-4.5 fill-current" />
                      </button>

                      <button
                        onClick={() => handleOpenVideoPlayer(vid)}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                        id={`video-watch-btn-${vid.id}`}
                      >
                        <span>Start Video</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                  </motion.article>
                );
              })}
            </AnimatePresence>

            {filteredVideos.length === 0 && (
              <div className="col-span-full py-12 bg-white border border-slate-100 rounded-2xl flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 animate-pulse">
                  <Video className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">No simulated lessons match criteria</p>
                  <p className="text-xs text-slate-400">Modify your Search queries or Category selections.</p>
                </div>
                <button
                  onClick={() => {
                    setVideoSearchQuery("");
                    setVideoFilterSubject("All");
                    setVideoFilterClass("All");
                    setVideoFilterBoard("All");
                    setVideoFilterLanguage("All");
                    setVideoFilterCategory("All");
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all"
                  id="reset-video-filters-btn"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>

          {/* Quick Playlist & Bookmarks overview sidebar overlay in horizontal list */}
          {bookmarkedVideoIds.length > 0 && (
            <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl space-y-3">
              <h3 className="text-xs font-extrabold uppercase text-indigo-950 tracking-wider flex items-center gap-1">
                <Bookmark className="h-4 w-4 text-indigo-600" />
                <span>Bookmarked Class Sessions ({bookmarkedVideoIds.length})</span>
              </h3>

              <div className="flex flex-wrap gap-2">
                {bookmarkedVideoIds.map((id) => {
                  const matched = CURATED_VIDEOS.find(v => v.id === id);
                  if (!matched) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => handleOpenVideoPlayer(matched)}
                      className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-indigo-600 hover:border-indigo-300 transition-all flex items-center gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5 text-indigo-500 fill-current" />
                      <span>{matched.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ================================================================= */}
      {/* VIRTUAL VIDEO PLAYER DIALOG MODAL */}
      {/* ================================================================= */}
      <AnimatePresence>
        {activePlayVideo && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="video-player-overlay">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:grid md:grid-cols-12 max-h-[92vh]"
              id="video-player-modal-content"
            >
              
              {/* Left Side: Video Player, Timeline, Controls (Col 7) */}
              <div className="md:col-span-7 bg-slate-900 text-white flex flex-col justify-between p-4 sm:p-6 relative">
                
                {/* Header info */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] uppercase font-black bg-indigo-600 px-2.5 py-1 rounded">
                    Simulated {activePlayVideo.category}
                  </span>
                  <button
                    onClick={() => {
                      setActivePlayVideo(null);
                      setVideoPlayStatus(false);
                    }}
                    className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
                    aria-label="Close Player"
                    id="player-dismiss-btn"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Simulated Screen */}
                <div className="relative aspect-[16/9] bg-black rounded-xl overflow-hidden flex items-center justify-center border border-slate-800">
                  <img
                    src={activePlayVideo.thumbnail}
                    alt="Active Video Thumbnail"
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                    referrerPolicy="no-referrer"
                  />

                  {/* Playback animation or state indicators */}
                  <div className="relative text-center z-10 space-y-4">
                    {videoPlayStatus ? (
                      <div className="flex flex-col items-center gap-3">
                        {/* Loading spinning wave bars */}
                        <div className="flex items-center gap-1.5 h-8">
                          <span className="w-1.5 bg-indigo-500 rounded-full animate-bounce h-6" style={{ animationDelay: "0.1s" }} />
                          <span className="w-1.5 bg-teal-500 rounded-full animate-bounce h-8" style={{ animationDelay: "0.2s" }} />
                          <span className="w-1.5 bg-indigo-500 rounded-full animate-bounce h-5" style={{ animationDelay: "0.3s" }} />
                        </div>
                        <p className="text-xs font-bold text-slate-300">
                          Playing 3D Simulated Concepts...
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <button
                          onClick={() => setVideoPlayStatus(true)}
                          className="h-14 w-14 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center mx-auto shadow-md"
                          id="modal-play-btn"
                        >
                          <Play className="h-8 w-8 ml-1 fill-current" />
                        </button>
                        <p className="text-xs font-bold text-slate-400">
                          {simulatedTime >= 100 ? "Simulation Completed" : "Lesson Paused"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Absolute positioning of progress indicator bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-800">
                    <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${simulatedTime}%` }} />
                  </div>
                </div>

                {/* Simulated video info */}
                <div className="mt-4 space-y-2">
                  <h3 className="text-sm sm:text-base font-extrabold line-clamp-2 leading-snug">
                    {activePlayVideo.title}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                    {activePlayVideo.description}
                  </p>
                </div>

                {/* Simulated Controls strip */}
                <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setVideoPlayStatus(!videoPlayStatus)}
                      className="text-slate-300 hover:text-white"
                      id="modal-player-toggle"
                    >
                      {videoPlayStatus ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </button>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-400">
                      {Math.floor((simulatedTime / 100) * parseFloat(activePlayVideo.duration || "0"))}:{String(Math.floor((simulatedTime % 100) * 0.6)).padStart(2, "0")} / {activePlayVideo.duration}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setWatchedHistory([...watchedHistory, activePlayVideo.id]);
                      alert("Successfully downloaded Chapter Study Notes & Formula Sheets in PDF.");
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                    id="download-notes-btn"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Notes ({activePlayVideo.notesCount})</span>
                  </button>
                </div>

              </div>

              {/* Right Side: Didactic walkthrough steps & solved examples (Col 5) */}
              <div className="md:col-span-5 bg-slate-50 border-l border-slate-200/60 p-4 sm:p-6 overflow-y-auto max-h-[40vh] md:max-h-full space-y-6">
                
                {/* Simulated Lab Steps */}
                {activePlayVideo.steps && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1">
                      <Layers className="h-4 w-4 text-indigo-600" />
                      <span>Procedural walkthrough steps</span>
                    </h4>

                    <div className="space-y-2">
                      {activePlayVideo.steps.map((step, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start">
                          <span className="h-5 w-5 bg-indigo-50 border border-indigo-150 rounded-full flex items-center justify-center text-[10px] font-black text-indigo-600 shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">
                            {step}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Solved Example */}
                {activePlayVideo.solvedExample && (
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-3">
                    <h4 className="text-xs font-extrabold uppercase text-amber-900 tracking-wider flex items-center gap-1">
                      <HelpCircle className="h-4 w-4 text-amber-600 animate-pulse" />
                      <span>Conceptual Worked Example</span>
                    </h4>
                    
                    <div className="space-y-2.5">
                      <p className="text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl">
                        Q: {activePlayVideo.solvedExample.question}
                      </p>
                      
                      <div className="space-y-1">
                        <span className="text-[9px] text-emerald-600 font-extrabold uppercase tracking-widest">
                          Deductive Solution Step
                        </span>
                        <p className="text-xs text-slate-600 font-mono font-medium leading-relaxed whitespace-pre-line bg-emerald-50/20 p-2.5 border border-emerald-100 rounded-xl">
                          {activePlayVideo.solvedExample.solution}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
