import React, { useState, useEffect } from "react";
import { 
  BookMarked, Sparkles, HelpCircle, Layers, Lightbulb, Compass, FileText, 
  ChevronLeft, ChevronRight, Volume2, Loader2, ArrowRight, Bookmark, Printer,
  Copy, Check, Calculator, Table, ListChecks, HelpCircle as QuestionIcon,
  BrainCircuit, Zap, Eye, Download, Search, RefreshCw, Share2, Target, Award,
  TrendingUp, Flame, ShieldAlert, GraduationCap, Globe, Briefcase, CheckCircle2,
  BookmarkCheck, Star
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MasterRevisionNote, SubjectType, GradeLevelType } from "../types";
import { ELECTRICITY_PRESET_NOTE } from "../data/presetNotes";
import { speakText, stopAnySpeaking } from "../utils/audio";
import { safeApiFetch } from "../utils/apiClient";

export type CurriculumCategoryType = 
  | "School Education"
  | "Competitive & Entrance Exams"
  | "International Curriculum"
  | "Higher Education & Professional";

export const CURRICULUM_DATA: Record<CurriculumCategoryType, { label: string; icon: string; exams: string[] }> = {
  "School Education": {
    label: "School Boards & Standard Curricula",
    icon: "🏫",
    exams: [
      "CBSE / NCERT",
      "ICSE / ISC",
      "Assam Board (ASSEB / SEBA / AHSEC)",
      "Maharashtra State Board (MSBSHSE)",
      "Karnataka State Board (KSEEB / PUE)",
      "Tamil Nadu State Board",
      "Kerala State Board (DHSE)",
      "Telangana State Board (TSBIE)",
      "Andhra Pradesh Board (BIEAP)",
      "Gujarat Secondary Board (GSEB)",
      "Rajasthan Board (RBSE)",
      "Uttar Pradesh Board (UPMSP)",
      "Bihar School Examination Board (BSEB)",
      "Odisha State Board (CHSE)",
      "Punjab School Education Board (PSEB)",
      "Haryana Board (HBSE)",
      "West Bengal Board (WBBSE / WBCHSE)",
      "Delhi Board / NIOS",
      "Jharkhand Academic Council (JAC)",
      "Chhattisgarh Board (CGBSE)",
      "Himachal Pradesh Board (HPBOSE)",
      "Uttarakhand Board (UBSE)",
      "Goa Board (GBSHSE)",
      "North-East State Boards (Tripura, Meghalaya, Nagaland, Mizoram, Manipur, Sikkim, Arunachal)"
    ]
  },
  "Competitive & Entrance Exams": {
    label: "Engineering, Medical, Civil & National Entrance Exams",
    icon: "🎯",
    exams: [
      "JEE Main (Engineering)",
      "JEE Advanced (IIT Entrance)",
      "BITSAT / VITEEE / SRMJEEE / MET / COMEDK",
      "WBJEE / MHT CET / KCET / AP & TS EAMCET / GUJCET / BCECE",
      "IISER Aptitude Test (IAT) / NEST / CUSAT CAT",
      "NEET UG (Medical Entrance)",
      "AIIMS & JIPMER Pattern Preparation",
      "Nursing, Pharmacy, Veterinary & Paramedical Entrance",
      "CUET UG (Common University Entrance Test)",
      "CUET PG (Postgraduate Entrance)",
      "CA Foundation & Intermediate (ICAI)",
      "CMA & CS Executive",
      "BBA Entrance / IPMAT / NPAT / SET / XET",
      "CLAT / AILET / LSAT India / SLAT (Law Entrance)",
      "UPSC Civil Services (CSE)",
      "UPSC NDA / CDS / CAPF",
      "SSC CGL / CHSL / MTS / GD",
      "Railway NTPC / RRB JE / ALP",
      "Banking: IBPS PO / Clerk, SBI PO / Clerk, RBI Grade B, LIC AAO, EPFO, ESIC",
      "Defence: NDA, CDS, AFCAT, Agniveer, Navy SSR, Air Force X/Y",
      "Olympiads: IOQM, RMO, INMO, IMO, NSO, ISO, NCO, NSTSE",
      "KVPY & NTSE Archives"
    ]
  },
  "International Curriculum": {
    label: "Global & International Curricula",
    icon: "🌐",
    exams: [
      "Cambridge IGCSE",
      "Cambridge International A Level / AS Level",
      "IB MYP (Middle Years Programme)",
      "IB Diploma Programme (DP)",
      "Edexcel / Pearson GCSE & A Levels",
      "SAT (Digital SAT Prep)",
      "AP Curriculum (Advanced Placement)"
    ]
  },
  "Higher Education & Professional": {
    label: "Undergraduate, Postgraduate & Professional Certifications",
    icon: "🎓",
    exams: [
      "Computer Science, Software Engineering & IT",
      "Artificial Intelligence, Machine Learning & Data Science",
      "Engineering (B.Tech / BE - Mechanical, Electrical, Civil, ECE)",
      "Medicine & Surgery (MBBS / MD / Dental)",
      "Pharmacy & Biotechnology (B.Pharm / M.Pharm)",
      "Law & Legal Studies (LL.B / LL.M)",
      "Commerce, Accounting & Financial Management",
      "Business Administration & MBA Core Subjects",
      "Arts, Humanities & Social Sciences"
    ]
  }
};

interface RevisionHubProps {
  subject: SubjectType;
  grade: GradeLevelType;
  voicePreset: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
  forceBrowserTTS: boolean;
}

export const RevisionHub: React.FC<RevisionHubProps> = ({
  subject,
  grade,
  voicePreset,
  forceBrowserTTS,
}) => {
  const [topic, setTopic] = useState("");
  const [chapterNumber, setChapterNumber] = useState("Chapter 1");
  const [curriculumCategory, setCurriculumCategory] = useState<CurriculumCategoryType>("School Education");
  const [board, setBoard] = useState("CBSE / NCERT");
  const [selectedSubject, setSelectedSubject] = useState<SubjectType>(subject);
  const [selectedGrade, setSelectedGrade] = useState<GradeLevelType>(grade);

  const [isLoading, setIsLoading] = useState(false);
  const [masterNote, setMasterNote] = useState<MasterRevisionNote | null>(ELECTRICITY_PRESET_NOTE);
  const [error, setError] = useState<string | null>(null);

  // Active View Filter inside Notes
  const [activeSectionFilter, setActiveSectionFilter] = useState<
    "all" | "booster" | "concepts" | "formulas" | "numericals" | "questions" | "recap"
  >("all");

  // Interactive Calculator State
  const [activeCalcFormula, setActiveCalcFormula] = useState<any | null>(null);
  const [calcInputs, setCalcInputs] = useState<{ [key: string]: number }>({});
  const [calcResult, setCalcResult] = useState<number | null>(null);

  // Solved Questions Reveal State
  const [revealedAnswers, setRevealedAnswers] = useState<{ [key: string]: boolean }>({});

  // Audio Reading State
  const [speakingSection, setSpeakingSection] = useState<string | null>(null);
  const [copiedNote, setCopiedNote] = useState(false);

  useEffect(() => {
    // Sync external changes
    setSelectedSubject(subject);
    setSelectedGrade(grade);
  }, [subject, grade]);

  // Handle curriculum category change
  const handleCategoryChange = (category: CurriculumCategoryType) => {
    setCurriculumCategory(category);
    const availableExams = CURRICULUM_DATA[category].exams;
    setBoard(availableExams[0]);
  };

  const handleGenerateMasterNotes = async (customTopic?: string, overrideBoard?: string) => {
    const targetTopic = customTopic || topic;
    if (!targetTopic.trim()) return;

    const targetBoard = overrideBoard || board;

    setIsLoading(true);
    setError(null);
    stopAnySpeaking();

    try {
      const data = await safeApiFetch<MasterRevisionNote>("/api/generate-master-notes", {
        method: "POST",
        body: JSON.stringify({
          topic: targetTopic,
          subject: selectedSubject,
          grade: selectedGrade,
          board: targetBoard,
          curriculumType: curriculumCategory,
          chapterNumber: chapterNumber,
        }),
      });

      setMasterNote(data);
      setActiveSectionFilter("all");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while generating ZenithGPT notes.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyNotes = () => {
    if (!masterNote) return;
    const textToCopy = `
ZENITHGPT MASTER REVISION NOTES
${masterNote.chapterNumber}: ${masterNote.chapterTitle}
Subject: ${masterNote.subject} | Grade: ${masterNote.grade} | Target Exam/Board: ${masterNote.board}

--- INTRODUCTION ---
${typeof masterNote.introduction === "string" ? masterNote.introduction : masterNote.introduction.overview}

--- IMPORTANT DEFINITIONS ---
${masterNote.importantDefinitions.map(d => `• ${d.term}: ${d.definition} (${d.formula || ""})`).join("\n")}

--- FORMULA SHEET ---
${masterNote.formulaSheet.map(f => `${f.name}: ${f.formula}`).join("\n")}

--- RAPID REVISION SUMMARY ---
${masterNote.rapidRevisionSheet.onePageSummary}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2000);
  };

  const handleSpeakText = async (sectionKey: string, text: string) => {
    if (speakingSection === sectionKey) {
      stopAnySpeaking();
      setSpeakingSection(null);
      return;
    }

    setSpeakingSection(sectionKey);
    try {
      await speakText(text, "Neutral Indian English", voicePreset, forceBrowserTTS);
    } catch (e) {
      console.error(e);
    } finally {
      setSpeakingSection(null);
    }
  };

  const toggleAnswerReveal = (id: string) => {
    setRevealedAnswers(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Formula Calculator Logic
  const openCalculator = (formulaItem: any) => {
    setActiveCalcFormula(formulaItem);
    setCalcInputs({});
    setCalcResult(null);
  };

  const calculateFormulaResult = () => {
    if (!activeCalcFormula) return;
    const fName = activeCalcFormula.name.toLowerCase();

    // Ohms law
    if (fName.includes("current") || activeCalcFormula.formula.includes("I = Q ÷ t")) {
      const Q = calcInputs["Q"] || 0;
      const t = calcInputs["t"] || 1;
      setCalcResult(Q / t);
    } else if (fName.includes("ohm") || activeCalcFormula.formula.includes("V = I × R")) {
      const I = calcInputs["I"] || 0;
      const R = calcInputs["R"] || 0;
      setCalcResult(I * R);
    } else if (fName.includes("power") || activeCalcFormula.formula.includes("P = V × I")) {
      const V = calcInputs["V"] || 0;
      const I = calcInputs["I"] || 0;
      setCalcResult(V * I);
    } else if (fName.includes("heating") || activeCalcFormula.formula.includes("H = I² × R × t")) {
      const I = calcInputs["I"] || 0;
      const R = calcInputs["R"] || 0;
      const t = calcInputs["t"] || 0;
      setCalcResult(I * I * R * t);
    } else {
      // General product fallback
      const values = Object.values(calcInputs);
      if (values.length > 0) {
        setCalcResult(values.reduce((a: number, b: number) => a * b, 1));
      }
    }
  };

  // Smart Detection triggers for entered topics
  const isCompetitiveBoard = curriculumCategory === "Competitive & Entrance Exams" || 
    /JEE|NEET|CUET|UPSC|SSC|Bank|NDA|CLAT|Olympiad|CA|Gate/i.test(board);

  return (
    <div className="space-y-6 antialiased">
      
      {/* HEADER BAR & CONTROLS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
            <BookMarked className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                <Sparkles className="h-3 w-3" /> All-in-One Revision Engine
              </span>
              <span className="text-xs font-bold text-slate-400">School • Entrance • Global • Higher Ed</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
              ZenithGPT Academic &amp; Competitive Exam Hub
            </h2>
          </div>
        </div>

        {/* Action Controls for Active Master Note */}
        {masterNote && (
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => handleSpeakText("full-summary", masterNote.rapidRevisionSheet.onePageSummary)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                speakingSection === "full-summary"
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200"
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{speakingSection === "full-summary" ? "Speaking..." : "Audio Summary"}</span>
            </button>

            <button
              onClick={handleCopyNotes}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              {copiedNote ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedNote ? "Copied!" : "Copy"}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        )}
      </div>

      {/* GENERATION FORM & DYNAMIC CASCADING CURRICULUM SELECTOR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-5">
        
        {/* Presets Row across major educational tracks */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Featured Academic &amp; Competitive Exam Track Presets
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setCurriculumCategory("School Education");
                setBoard("CBSE / NCERT");
                setSelectedSubject("Science");
                setSelectedGrade("Grades 9–10");
                setMasterNote(ELECTRICITY_PRESET_NOTE);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                masterNote?.chapterTitle === "Electricity" && board.includes("CBSE")
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                  : "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
              }`}
            >
              ⚡ Class 10 Physics: Electricity (CBSE)
            </button>

            <button
              onClick={() => {
                setCurriculumCategory("Competitive & Entrance Exams");
                setBoard("JEE Main (Engineering)");
                setSelectedSubject("Physics");
                setSelectedGrade("Grades 11–12");
                handleGenerateMasterNotes("Electrostatics & Capacitance", "JEE Main (Engineering)");
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              ⚛️ JEE Main: Electrostatics &amp; Capacitance
            </button>

            <button
              onClick={() => {
                setCurriculumCategory("Competitive & Entrance Exams");
                setBoard("NEET UG (Medical Entrance)");
                setSelectedSubject("Biology");
                setSelectedGrade("Grades 11–12");
                handleGenerateMasterNotes("Human Circulation & Heart", "NEET UG (Medical Entrance)");
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              🩸 NEET UG: Human Circulation &amp; Heart
            </button>

            <button
              onClick={() => {
                setCurriculumCategory("Competitive & Entrance Exams");
                setBoard("UPSC Civil Services (CSE)");
                setSelectedSubject("Social Science");
                setSelectedGrade("Graduate");
                handleGenerateMasterNotes("Indian Constitution - Fundamental Rights", "UPSC Civil Services (CSE)");
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              📜 UPSC CSE: Indian Constitution
            </button>

            <button
              onClick={() => {
                setCurriculumCategory("Competitive & Entrance Exams");
                setBoard("CUET UG (Common University Entrance Test)");
                setSelectedSubject("Economics");
                setSelectedGrade("Grades 11–12");
                handleGenerateMasterNotes("Financial Statement Analysis", "CUET UG (Common University Entrance Test)");
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              📊 CUET Commerce: Financial Analysis
            </button>

            <button
              onClick={() => {
                setCurriculumCategory("Higher Education & Professional");
                setBoard("Artificial Intelligence, Machine Learning & Data Science");
                setSelectedSubject("Computer Science");
                setSelectedGrade("Undergraduate");
                handleGenerateMasterNotes("Binary Search Trees & Graph Algorithms", "Artificial Intelligence, Machine Learning & Data Science");
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              💻 B.Tech CS / AI: Binary Search Trees
            </button>
          </div>
        </div>

        {/* 2-LEVEL CASCADING CURRICULUM SELECTOR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          
          {/* Level 1: Curriculum Category */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <span>1. Select Curriculum Track</span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-normal">(Primary System)</span>
            </label>
            <select
              value={curriculumCategory}
              onChange={(e) => handleCategoryChange(e.target.value as CurriculumCategoryType)}
              className="w-full h-11 px-3.5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30 text-slate-900 dark:text-slate-100 text-xs font-bold focus:outline-hidden focus:border-indigo-500"
            >
              {Object.keys(CURRICULUM_DATA).map((cat) => (
                <option key={cat} value={cat}>
                  {CURRICULUM_DATA[cat as CurriculumCategoryType].icon} {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level 2: Specific Board / Competitive Exam / University Track */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <span>2. Select Exam / Board / System</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-normal">({CURRICULUM_DATA[curriculumCategory].exams.length} Available)</span>
            </label>
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-hidden focus:border-indigo-500"
            >
              {CURRICULUM_DATA[curriculumCategory].exams.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TOPIC INPUT, SUBJECT & GRADE SELECTORS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-3">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter Topic or Chapter (e.g., Organic Chemistry, Electrostatics, Indian Constitution)"
              className="w-full h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs font-medium focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          <div>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectType)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs font-medium focus:outline-hidden"
            >
              <option value="Science">Science (Physics/Chem/Bio)</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Social Science">Social Science / History / Polity</option>
              <option value="Computer Science">Computer Science / Coding</option>
              <option value="Artificial Intelligence">Artificial Intelligence / ML</option>
              <option value="Economics">Economics / Commerce</option>
              <option value="English Language">English</option>
            </select>
          </div>

          <div>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value as GradeLevelType)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs font-medium focus:outline-hidden"
            >
              <option value="Grades 6–8">Middle School (Grades 6-8)</option>
              <option value="Grades 9–10">Secondary (Grades 9-10)</option>
              <option value="Grades 11–12">Senior Sec (Grades 11-12)</option>
              <option value="Undergraduate">Undergraduate (College)</option>
              <option value="Graduate">Postgraduate / Professional</option>
            </select>
          </div>

          <div>
            <button
              onClick={() => handleGenerateMasterNotes()}
              disabled={isLoading || !topic.trim()}
              className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>Generate Notes</span>
            </button>
          </div>
        </div>

        {/* SMART CURRICULUM DETECTION & INLINE ADAPTATION CHIPS */}
        {topic.trim().length > 2 && (
          <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-indigo-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Tailor notes for <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">"{topic}"</span> across target exams:
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "CBSE / NCERT", cat: "School Education" },
                { label: "NEET UG (Medical Entrance)", cat: "Competitive & Entrance Exams" },
                { label: "JEE Main (Engineering)", cat: "Competitive & Entrance Exams" },
                { label: "JEE Advanced (IIT Entrance)", cat: "Competitive & Entrance Exams" },
                { label: "CUET UG (Common University Entrance Test)", cat: "Competitive & Entrance Exams" },
                { label: "ICSE / ISC", cat: "School Education" },
                { label: "Assam Board (ASSEB / SEBA / AHSEC)", cat: "School Education" },
                { label: "UPSC Civil Services (CSE)", cat: "Competitive & Entrance Exams" },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    setCurriculumCategory(item.cat as CurriculumCategoryType);
                    setBoard(item.label);
                    handleGenerateMasterNotes(topic, item.label);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    board === item.label
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400"
                  }`}
                >
                  {item.label.split("(")[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-xs border border-red-100 font-medium flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-red-800 font-display">⚠️ Error:</span>
              <span>{error}</span>
            </div>
            <button
              onClick={() => handleGenerateMasterNotes()}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs"
              id="retry-master-notes-btn"
            >
              Retry
            </button>
          </div>
        )}
      </div>

      {/* SECTION FILTER BAR */}
      {masterNote && (
        <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-2xl shadow-xs">
          <span className="text-xs font-bold text-slate-400 px-3 uppercase tracking-wider">Quick Filter:</span>
          
          <button
            onClick={() => setActiveSectionFilter("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSectionFilter === "all"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            All Sections
          </button>

          {(masterNote.competitiveExamInsights || isCompetitiveBoard) && (
            <button
              onClick={() => setActiveSectionFilter("booster")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                activeSectionFilter === "booster"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-amber-700 dark:text-amber-300 bg-amber-50/60 dark:bg-amber-950/40 hover:bg-amber-100"
              }`}
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>Competitive Booster</span>
            </button>
          )}

          <button
            onClick={() => setActiveSectionFilter("concepts")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSectionFilter === "concepts"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            📘 Core Concepts &amp; Laws
          </button>

          <button
            onClick={() => setActiveSectionFilter("formulas")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSectionFilter === "formulas"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            🧮 Formula Sheet &amp; SI Units
          </button>

          <button
            onClick={() => setActiveSectionFilter("numericals")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSectionFilter === "numericals"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            🔢 Solved Numericals ({masterNote.numericalProblems.length})
          </button>

          <button
            onClick={() => setActiveSectionFilter("questions")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSectionFilter === "questions"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            ❓ FAQs &amp; PYQs
          </button>

          <button
            onClick={() => setActiveSectionFilter("recap")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSectionFilter === "recap"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            ⚡ Mind Map &amp; Rapid Sheet
          </button>
        </div>
      )}

      {/* MASTER REVISION NOTES DISPLAY CONTAINER - TEXTBOOK STYLING */}
      {masterNote && (
        <div className="bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-10 shadow-sm text-slate-900 dark:text-slate-100 print:bg-white print:p-0 print:border-none print:shadow-none font-sans">
          
          {/* SECTION 1: CHAPTER TITLE & HEADER */}
          <div className="border-b-2 border-indigo-600/30 pb-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-black rounded-lg uppercase tracking-wider">
                  {masterNote.chapterNumber}
                </span>
                <span className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg">
                  {masterNote.subject}
                </span>
                <span className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg">
                  {masterNote.grade}
                </span>
                <span className="px-3 py-1 bg-amber-500 text-slate-950 text-xs font-black rounded-lg shadow-2xs">
                  {masterNote.board}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-400">ZenithGPT Academic Engine</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 font-display tracking-tight">
              {masterNote.chapterTitle} – Step-by-Step Revision Notes
            </h1>
          </div>

          {/* DEDICATED COMPETITIVE EXAM BOOSTER ENGINE DISPLAY */}
          {(activeSectionFilter === "all" || activeSectionFilter === "booster") && masterNote.competitiveExamInsights && (
            <div className="bg-linear-to-br from-amber-500/10 via-slate-900 to-indigo-950 border-2 border-amber-500/40 rounded-3xl p-6 text-white space-y-6 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-500/30 pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-lg shadow-xs">
                    🎯
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded">
                      Competitive &amp; Entrance Exam Booster
                    </span>
                    <h3 className="text-lg font-bold font-display text-white mt-0.5">
                      Rank-Booster Strategy &amp; Shortcut Hacks for {masterNote.board}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* High Weightage & PYQ Trends */}
                {masterNote.competitiveExamInsights.highWeightageTopics && masterNote.competitiveExamInsights.highWeightageTopics.length > 0 && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Flame className="h-4 w-4 fill-amber-400" /> High-Weightage Core Topics
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {masterNote.competitiveExamInsights.highWeightageTopics.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Shortcut Methods */}
                {masterNote.competitiveExamInsights.shortcutMethods && masterNote.competitiveExamInsights.shortcutMethods.length > 0 && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="h-4 w-4 fill-indigo-400" /> Time-Saving Shortcut Techniques
                    </h4>
                    <div className="space-y-2 text-xs">
                      {masterNote.competitiveExamInsights.shortcutMethods.map((sc, idx) => (
                        <div key={idx} className="bg-indigo-950/60 p-2.5 rounded-xl border border-indigo-500/30">
                          <p className="font-bold text-indigo-200">{sc.title}</p>
                          <p className="text-slate-300 text-[11px] mt-0.5">{sc.technique}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conceptual Traps */}
                {masterNote.competitiveExamInsights.conceptualTraps && masterNote.competitiveExamInsights.conceptualTraps.length > 0 && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
                    <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4 text-rose-400" /> Conceptual Traps &amp; Examiner Pitfalls
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {masterNote.competitiveExamInsights.conceptualTraps.map((trap, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">⚠️</span>
                          <span>{trap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Rank Improvement Tips */}
                {masterNote.competitiveExamInsights.rankImprovementTips && masterNote.competitiveExamInsights.rankImprovementTips.length > 0 && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-emerald-400" /> Rank Improvement &amp; Accuracy Tips
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {masterNote.competitiveExamInsights.rankImprovementTips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold">🏆</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            </div>
          )}

          {(activeSectionFilter === "all" || activeSectionFilter === "concepts") && (
            <>
              {/* SECTION 2: INTRODUCTION */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    1
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Introduction &amp; Real-Life Applications
                  </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-2xs">
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                    {typeof masterNote.introduction === "string" ? masterNote.introduction : masterNote.introduction.overview}
                  </p>

                  {typeof masterNote.introduction !== "string" && masterNote.introduction.importance && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <p className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
                        Why This Chapter Matters:
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {masterNote.introduction.importance}
                      </p>
                    </div>
                  )}

                  {typeof masterNote.introduction !== "string" && masterNote.introduction.realLifeApplications && masterNote.introduction.realLifeApplications.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Everyday Real-Life Applications:
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {masterNote.introduction.realLifeApplications.map((app, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                            <span className="text-emerald-500 font-bold">✔</span>
                            <span>{app}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 3: LEARNING OBJECTIVES */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    2
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Learning Objectives &amp; Exam Checklist
                  </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-2xs">
                  <ul className="space-y-2">
                    {masterNote.learningObjectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                        <span className="h-4 w-4 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* SECTION 4: IMPORTANT DEFINITIONS */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    3
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Important Definitions (High-Yield for Exams)
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {masterNote.importantDefinitions.map((def, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-300 font-display">
                          {def.term}
                        </h4>
                        {def.symbol && (
                          <span className="text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded font-bold">
                            Symbol: {def.symbol}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {def.definition}
                      </p>

                      {(def.formula || def.siUnit) && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                          {def.formula && <span>Formula: <strong>{def.formula}</strong></span>}
                          {def.siUnit && <span>SI Unit: <strong>{def.siUnit}</strong></span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 5: KEY CONCEPTS */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    4
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Key Concepts &amp; In-Depth Explanations
                  </h3>
                </div>

                <div className="space-y-4">
                  {masterNote.keyConcepts.map((concept, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-2xs"
                    >
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 font-display border-b border-slate-100 dark:border-slate-800 pb-2">
                        {concept.heading || concept.title}
                      </h4>

                      <div className="space-y-2">
                        {concept.content ? concept.content.map((paragraph, pIdx) => (
                          <p key={pIdx} className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {paragraph}
                          </p>
                        )) : (
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {concept.explanation}
                          </p>
                        )}
                      </div>

                      {concept.examples && concept.examples.length > 0 && (
                        <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 p-3 rounded-xl space-y-1">
                          <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block">
                            💡 Real-Life Illustration:
                          </span>
                          {concept.examples.map((ex, exIdx) => (
                            <p key={exIdx} className="text-xs text-slate-700 dark:text-slate-300">
                              {ex}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {(activeSectionFilter === "all" || activeSectionFilter === "formulas") && (
            <>
              {/* SECTION 6: IMPORTANT FORMULA SHEET */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                      5
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                      Important Formula Sheet &amp; Equations
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    Click any row to open Interactive Calculator
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {masterNote.formulaSheet.map((fItem, idx) => (
                    <div
                      key={idx}
                      onClick={() => openCalculator(fItem)}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-500 rounded-2xl p-4 space-y-3 shadow-2xs cursor-pointer transition-all hover:scale-[1.01]"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-display">
                          {fItem.name}
                        </h4>
                        <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded flex items-center gap-1">
                          <Calculator className="h-3 w-3" /> Calc
                        </span>
                      </div>

                      {/* Clean Textbook Equation Display */}
                      <div className="bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 rounded-xl text-center font-mono font-bold text-sm md:text-base text-indigo-900 dark:text-indigo-300">
                        {fItem.formula}
                      </div>

                      <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">Where:</p>
                        {Array.isArray(fItem.variables) ? (
                          <ul className="space-y-0.5 pl-2">
                            {fItem.variables.map((v, vIdx) => (
                              <li key={vIdx}>
                                <strong>{v.name}</strong> = {v.meaning}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="pl-2">{fItem.variables}</p>
                        )}
                      </div>

                      {(fItem.siUnit || fItem.unit) && (
                        <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                          SI Unit: <strong>{fItem.siUnit || fItem.unit}</strong>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 7: SI UNITS & SYMBOLS TABLE */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    6
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    SI Units &amp; Standard Symbols Table
                  </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase text-[10px] font-bold">
                      <tr>
                        <th className="p-3">Physical Quantity</th>
                        <th className="p-3">Symbol</th>
                        <th className="p-3">SI Unit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                      {masterNote.siUnitsAndSymbols.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-3 font-semibold">{item.quantity}</td>
                          <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{item.symbol}</td>
                          <td className="p-3 font-mono">{item.siUnit || item.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SECTION 8: LAWS, PRINCIPLES, THEOREMS */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    7
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Important Laws, Principles &amp; Theorems
                  </h3>
                </div>

                <div className="space-y-3">
                  {masterNote.importantLaws.map((law, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-2.5 shadow-2xs"
                    >
                      <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-300 font-display">
                        {law.title || law.name}
                      </h4>

                      <div className="bg-indigo-50/50 dark:bg-indigo-950/30 border-l-4 border-indigo-600 p-3 rounded-r-xl">
                        <p className="text-xs font-semibold text-indigo-950 dark:text-indigo-200 leading-relaxed italic">
                          "{law.statement}"
                        </p>
                      </div>

                      {law.explanation && (
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          {law.explanation}
                        </p>
                      )}

                      {law.applications && law.applications.length > 0 && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                          <strong>Applications:</strong> {law.applications.join(", ")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {(activeSectionFilter === "all" || activeSectionFilter === "concepts") && (
            <>
              {/* SECTION 9: IMPORTANT DIAGRAMS TO PRACTICE */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    8
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Important Diagrams to Practice
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {masterNote.importantDiagrams.map((diag, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-display">
                          {diag.name}
                        </h4>
                        <span className="text-[10px] font-bold bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded">
                          {diag.importance}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {diag.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 10: COMPARISON TABLES */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    9
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Important Comparison Tables &amp; Differences
                  </h3>
                </div>

                <div className="space-y-4">
                  {masterNote.importantTables.map((tbl, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-2xs overflow-hidden"
                    >
                      <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-300 font-display">
                        {tbl.title}
                      </h4>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[500px]">
                          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase text-[10px] font-bold">
                            <tr>
                              {tbl.headers.map((h, hIdx) => (
                                <th key={hIdx} className="p-2.5">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                            {tbl.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className={`p-2.5 ${cIdx === 0 ? "font-semibold" : ""}`}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 11: POINTS TO REMEMBER */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    10
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Important Points to Remember &amp; Common Mistakes
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2 shadow-2xs">
                    <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      ⭐ Exam Facts
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {masterNote.pointsToRemember.examFacts.map((fact, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-indigo-500">•</span>
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2 shadow-2xs">
                    <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                      🔥 Frequently Asked
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {masterNote.pointsToRemember.frequentlyAsked.map((faq, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-500">•</span>
                          <span>{faq}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2 shadow-2xs">
                    <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                      ⚠️ Common Mistakes to Avoid
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {masterNote.pointsToRemember.commonMistakes.map((m, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-rose-500">•</span>
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}

          {(activeSectionFilter === "all" || activeSectionFilter === "numericals") && (
            <>
              {/* SECTION 12 & 13: SOLVED NUMERICAL PROBLEMS */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    11
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Solved Numerical Problems (Step-by-Step Format)
                  </h3>
                </div>

                <div className="space-y-4">
                  {masterNote.numericalProblems.map((num) => (
                    <div
                      key={num.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-lg">
                          Numerical {num.id} • {num.difficulty}
                        </span>
                        <button
                          onClick={() => toggleAnswerReveal(`num-${num.id}`)}
                          className="text-xs font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{revealedAnswers[`num-${num.id}`] ? "Hide Solution" : "Show Solution"}</span>
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {num.problem}
                      </p>

                      <AnimatePresence>
                        {(revealedAnswers[`num-${num.id}`] || activeSectionFilter === "numericals") && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-2 text-xs text-slate-700 dark:text-slate-300 font-mono"
                          >
                            <p className="text-indigo-900 dark:text-indigo-300 font-bold">Given:</p>
                            <ul className="pl-3 list-disc">
                              {num.given.map((g, gIdx) => (
                                <li key={gIdx}>{g}</li>
                              ))}
                            </ul>

                            <p className="text-indigo-900 dark:text-indigo-300 font-bold pt-1">Formula Used:</p>
                            <p className="pl-3 font-bold text-indigo-600 dark:text-indigo-400">{num.formula}</p>

                            <p className="text-indigo-900 dark:text-indigo-300 font-bold pt-1">Calculations &amp; Steps:</p>
                            <ol className="pl-3 list-decimal space-y-1">
                              {num.steps.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ol>

                            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-sm font-bold text-emerald-600 dark:text-emerald-400 font-sans">
                              Answer = {num.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {(activeSectionFilter === "all" || activeSectionFilter === "questions") && (
            <>
              {/* SECTION 15, 16, 17: BOARD QUESTIONS (FAQs, PYQs, HOTS) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    12
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Frequently Asked Questions &amp; Previous Year Trends (PYQs)
                  </h3>
                </div>

                <div className="space-y-3">
                  {masterNote.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded">
                          {faq.marks} Question
                        </span>
                        <button
                          onClick={() => toggleAnswerReveal(`faq-${idx}`)}
                          className="text-xs font-bold text-slate-500 hover:text-indigo-600 cursor-pointer"
                        >
                          {revealedAnswers[`faq-${idx}`] ? "Hide Model Answer" : "Show Model Answer"}
                        </button>
                      </div>

                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Q: {faq.question}
                      </p>

                      {revealedAnswers[`faq-${idx}`] && (
                        <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border-l-2 border-indigo-600 p-3 rounded-r-xl text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          <strong>Answer:</strong> {faq.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {(activeSectionFilter === "all" || activeSectionFilter === "recap") && (
            <>
              {/* SECTION 20: MIND MAP SUMMARY */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    13
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Mind Map Summary Tree
                  </h3>
                </div>

                <div className="bg-slate-900 text-indigo-200 border border-slate-800 rounded-2xl p-5 font-mono text-xs overflow-x-auto shadow-2xs leading-relaxed">
                  <pre className="whitespace-pre">{masterNote.mindMapText}</pre>
                </div>
              </div>

              {/* SECTION 21 & 22: RAPID REVISION & MNEMONICS */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    14
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    Rapid Revision Sheet &amp; Mnemonics
                  </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-2xs">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      One-Page Chapter Summary:
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                      {masterNote.rapidRevisionSheet.onePageSummary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                      Mnemonics &amp; Memory Shortcuts:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {masterNote.mnemonics.map((m, idx) => (
                        <div key={idx} className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 p-3 rounded-xl space-y-1">
                          <p className="text-xs font-bold text-amber-900 dark:text-amber-300">{m.name}</p>
                          <p className="text-xs text-slate-700 dark:text-slate-300">{m.trick}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 23: LAST-MINUTE REVISION TIPS */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    15
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display">
                    ⭐ Last-Minute Revision Tips
                  </h3>
                </div>

                <div className="bg-linear-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-5 space-y-2.5 shadow-md">
                  <ul className="space-y-2 text-xs">
                    {masterNote.lastMinuteTips.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">✔</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}

        </div>
      )}

      {/* INTERACTIVE FORMULA CALCULATOR DRAWER MODAL */}
      <AnimatePresence>
        {activeCalcFormula && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm font-display">
                    Formula Calculator
                  </h3>
                </div>
                <button
                  onClick={() => setActiveCalcFormula(null)}
                  className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1">
                <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-300">
                  {activeCalcFormula.name}
                </h4>
                <div className="p-2.5 bg-slate-100 dark:bg-slate-950 font-mono text-center font-bold text-sm text-indigo-600 dark:text-indigo-400 rounded-xl">
                  {activeCalcFormula.formula}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Enter Known Variable Values:
                </p>
                {Array.isArray(activeCalcFormula.variables) ? activeCalcFormula.variables.map((v: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-3">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 w-16">
                      {v.name}:
                    </label>
                    <input
                      type="number"
                      placeholder={`Enter ${v.meaning.split("(")[0]}`}
                      value={calcInputs[v.name] || ""}
                      onChange={(e) => setCalcInputs({ ...calcInputs, [v.name]: parseFloat(e.target.value) || 0 })}
                      className="flex-1 h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden"
                    />
                  </div>
                )) : (
                  <p className="text-xs text-slate-500">Variable formula calculation active.</p>
                )}
              </div>

              <button
                onClick={calculateFormulaResult}
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Calculator className="h-4 w-4" />
                <span>Compute Answer</span>
              </button>

              {calcResult !== null && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-center space-y-1">
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">
                    Calculated Result:
                  </span>
                  <p className="text-base font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    {calcResult} {activeCalcFormula.siUnit || activeCalcFormula.unit || ""}
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
