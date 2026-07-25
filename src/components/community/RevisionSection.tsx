import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Sparkles, AlertCircle, Award, Compass, RefreshCw, Layers, CheckCircle } from "lucide-react";

interface RevisionCard {
  id: string;
  subject: string;
  gradeClass: "Class 10" | "Class 11 & 12" | "NEET/JEE";
  type: "mnemonic" | "formula" | "definition" | "pyq" | "tip";
  title: string;
  frontText: string;
  backText: string;
  additionalInfo?: string;
  mnemonicTrick?: string;
}

const REVISION_DATABASE: RevisionCard[] = [
  // Physics
  {
    id: "rev-1",
    subject: "Physics",
    gradeClass: "Class 11 & 12",
    type: "formula",
    title: "Coulomb's Law & Electrostatics",
    frontText: "What is the electrostatic force formula between two point charges in a vacuum?",
    backText: "F = k * (|q1 * q2|) / r²",
    additionalInfo: "Where k = 1 / (4πε₀) ≈ 9 × 10⁹ N·m²/C². Force is attractive for opposite charges, repulsive for like charges."
  },
  {
    id: "rev-2",
    subject: "Physics",
    gradeClass: "NEET/JEE",
    type: "mnemonic",
    title: "Electromagnetic Spectrum",
    frontText: "Mnemonic to remember EM Waves in increasing frequency order (longest wavelength to shortest wavelength).",
    backText: "Remember: 'Raging Martians Invaded Venus Using X-ray Guns'",
    mnemonicTrick: "Radio, Microwave, Infrared, Visible, Ultraviolet, X-ray, Gamma ray"
  },
  {
    id: "rev-3",
    subject: "Physics",
    gradeClass: "Class 10",
    type: "tip",
    title: "Light & Lens Formula Sign Convention",
    frontText: "Quick sign convention tip for concave and convex mirrors.",
    backText: "Concave = 'Cave' is deep/negative. Hence, Focal Length (f) of Concave Mirror is ALWAYS negative.",
    additionalInfo: "Convex Mirror Focal Length (f) is always positive. Object distance (u) is always negative for both."
  },
  
  // Chemistry
  {
    id: "rev-4",
    subject: "Chemistry",
    gradeClass: "Class 11 & 12",
    type: "definition",
    title: "Markovnikov's Rule",
    frontText: "State Markovnikov's Rule for electrophilic addition to unsymmetrical alkenes.",
    backText: "The acid hydrogen (H+) adds to the carbon with more hydrogens, while the halide (X-) adds to the carbon with more alkyl substituents.",
    additionalInfo: "Rich gets richer! The hydrogen goes to the carbon that already has more hydrogen atoms attached."
  },
  {
    id: "rev-5",
    subject: "Chemistry",
    gradeClass: "NEET/JEE",
    type: "pyq",
    title: "JEE 2024: Hybridization of XeF4",
    frontText: "Identify the hybridization and geometry of Xenon Tetrafluoride (XeF4).",
    backText: "Hybridization: sp³d² | Geometry: Square Planar",
    additionalInfo: "Xenon has 8 valence electrons. 4 single bonds, 2 lone pairs. Steric number = 6. Octahedral arrangement, but square planar molecular shape."
  },
  {
    id: "rev-6",
    subject: "Chemistry",
    gradeClass: "Class 10",
    type: "mnemonic",
    title: "Metal Reactivity Series",
    frontText: "Mnemonic to remember the reactivity of common metals from high to low reactivity.",
    backText: "'Please Stop Calling Me A Cute Zebra, I Like Her Calling Smart Goat'",
    mnemonicTrick: "Potassium, Sodium, Calcium, Magnesium, Aluminium, Carbon, Zinc, Iron, Lead, Hydrogen, Copper, Silver, Gold"
  },

  // Mathematics
  {
    id: "rev-7",
    subject: "Mathematics",
    gradeClass: "Class 11 & 12",
    type: "formula",
    title: "Integration by Parts",
    frontText: "What is the formula for integration by parts? (u, v method)",
    backText: "∫ u dv = u v - ∫ v du",
    additionalInfo: "Use the ILATE rule to choose the first function 'u': Inverse trigonometric, Logarithmic, Algebraic, Trigonometric, Exponential."
  },
  {
    id: "rev-8",
    subject: "Mathematics",
    gradeClass: "NEET/JEE",
    type: "tip",
    title: "Determinant Properties trick",
    frontText: "If matrices A and B are of order n, what is det(kA) equal to?",
    backText: "det(kA) = kⁿ * det(A)",
    additionalInfo: "Extremely common in JEE Main numeric questions. k is a constant and n is the order of the matrix."
  },

  // Biology
  {
    id: "rev-9",
    subject: "Biology",
    gradeClass: "Class 11 & 12",
    type: "mnemonic",
    title: "Taxonomic Hierarchy Categories",
    frontText: "Mnemonic to remember Kingdom to Species taxonomy ranking.",
    backText: "Remember: 'Keep Pond Clean Or Frog Gets Sick'",
    mnemonicTrick: "Kingdom, Phylum, Class, Order, Family, Genus, Species"
  },
  {
    id: "rev-10",
    subject: "Biology",
    gradeClass: "NEET/JEE",
    type: "pyq",
    title: "NEET 2025: Double Fertilization",
    frontText: "Which elements are involved in double fertilization in angiosperms?",
    backText: "Syngamy (1 male gamete + egg) and Triple Fusion (1 male gamete + 2 polar nuclei).",
    additionalInfo: "Results in the formation of a diploid zygote (2n) and a triploid primary endosperm nucleus (3n)."
  }
];

export function RevisionSection() {
  const [selectedClass, setSelectedClass] = useState<string>("All");
  const [selectedSubject, setSelectedSubject] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");
  
  // Track flipped cards by id
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const classes = ["All", "Class 10", "Class 11 & 12", "NEET/JEE"];
  const subjects = ["All", "Physics", "Chemistry", "Mathematics", "Biology"];
  const types = [
    { value: "All", label: "All Items" },
    { value: "formula", label: "Formulas" },
    { value: "mnemonic", label: "Mnemonics" },
    { value: "definition", label: "Definitions" },
    { value: "pyq", label: "Previous Questions" },
    { value: "tip", label: "Last-Minute Tips" }
  ];

  const handleCardClick = (id: string) => {
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const filteredCards = REVISION_DATABASE.filter(card => {
    const classMatch = selectedClass === "All" || card.gradeClass === selectedClass;
    const subjectMatch = selectedSubject === "All" || card.subject === selectedSubject;
    const typeMatch = selectedType === "All" || card.type === selectedType;
    return classMatch && subjectMatch && typeMatch;
  });

  return (
    <div className="space-y-6" id="rapid-revision-section">
      
      {/* Upper header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 opacity-10 text-indigo-900 pointer-events-none">
          <BookOpen className="h-48 w-48" />
        </div>
        <div className="max-w-xl space-y-2">
          <span className="text-xs font-extrabold text-blue-700 bg-blue-100/60 border border-blue-200 px-3 py-1 rounded-full uppercase tracking-wider">
            ⚡ Rapid Revision Station
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900">
            One-Minute Concept Cards
          </h2>
          <p className="text-sm text-slate-600">
            Click on any revision card to flip it and reveal the answer, mnemonic, trick, or formula. Organized cleanly to support CBSE Boards, NEET, and JEE last-minute preparations.
          </p>
        </div>
      </div>

      {/* Interactive Filter Strip */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {/* Class selection */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase">Class:</span>
            <div className="flex bg-slate-50 border border-slate-100 p-1 rounded-lg">
              {classes.map(c => (
                <button
                  key={c}
                  onClick={() => setSelectedClass(c)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${selectedClass === c ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  {c.replace("Class ", "")}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 items-center w-full md:w-auto justify-end">
          {/* Subject selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase">Subject:</span>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {subjects.map(s => (
                <option key={s} value={s}>{s === "All" ? "All Subjects" : s}</option>
              ))}
            </select>
          </div>

          {/* Type selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 uppercase">Category:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {types.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Interactive Revision Flip Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredCards.map(card => {
            const isFlipped = !!flippedCards[card.id];
            return (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="perspective-1000 h-64 cursor-pointer"
                onClick={() => handleCardClick(card.id)}
              >
                <div className={`relative w-full h-full duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}>
                  
                  {/* Front Side */}
                  <div className="absolute inset-0 backface-hidden bg-white border-2 border-slate-200 hover:border-indigo-400 rounded-3xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          card.type === "formula" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                          card.type === "mnemonic" ? "bg-purple-50 text-purple-700 border border-purple-100" :
                          card.type === "pyq" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                          "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        }`}>
                          {card.type.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">{card.subject}</span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-800 leading-snug">{card.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed font-serif font-medium">{card.frontText}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-bold">
                      <span>{card.gradeClass}</span>
                      <span className="flex items-center gap-1 text-indigo-600">
                        <RefreshCw className="h-3 w-3 animate-spin-slow" /> Tap to reveal
                      </span>
                    </div>
                  </div>

                  {/* Back Side */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between text-white shadow-lg">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-indigo-400 tracking-wider">REVEALED ANSWER</span>
                        <span className="text-[10px] font-bold text-slate-500">{card.subject}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <p className="text-sm font-extrabold text-indigo-200 leading-snug font-mono whitespace-pre-wrap">
                          {card.backText}
                        </p>
                        
                        {card.mnemonicTrick && (
                          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] space-y-1 leading-snug">
                            <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest block">Mnemonic Guide:</span>
                            <p className="text-slate-300 font-medium font-serif italic">"{card.mnemonicTrick}"</p>
                          </div>
                        )}

                        {card.additionalInfo && (
                          <p className="text-[11px] text-slate-400 leading-normal font-medium">
                            {card.additionalInfo}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-[10px] text-slate-500 font-bold">
                      <span>{card.gradeClass}</span>
                      <span className="text-indigo-400 flex items-center gap-1">
                        Tap to flip back
                      </span>
                    </div>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredCards.length === 0 && (
          <div className="col-span-full py-16 bg-white border border-slate-100 rounded-3xl flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">No revision cards found</p>
              <p className="text-xs text-slate-400">Try changing your grade class filters or selecting a different subject.</p>
            </div>
            <button
              onClick={() => {
                setSelectedClass("All");
                setSelectedSubject("All");
                setSelectedType("All");
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
