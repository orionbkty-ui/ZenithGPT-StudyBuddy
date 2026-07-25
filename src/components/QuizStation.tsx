import React, { useState } from "react";
import { Award, Sparkles, CheckCircle2, XCircle, ChevronRight, RefreshCw, HelpCircle, FileText, Loader2, BookOpen, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { QuizResult, QuizQuestion, SubjectType, GradeLevelType } from "../types";
import { speakText, stopAnySpeaking } from "../utils/audio";
import { triggerMathRenderer } from "../utils/mathRenderer";
import { safeApiFetch } from "../utils/apiClient";

interface QuizStationProps {
  subject: SubjectType;
  grade: GradeLevelType;
  voicePreset: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
  forceBrowserTTS: boolean;
}

const QUIZ_FORMATS = [
  "Multiple Choice Questions",
  "True / False",
  "Fill in the Blanks",
];

const CHAPTERS_AND_TOPICS: Record<string, { name: string; topics: string[] }[]> = {
  "Science": [
    {
      name: "Chemical Reactions & Equations",
      topics: ["Balancing Chemical Equations", "Types of Chemical Reactions", "Oxidation and Reduction (Redox)"]
    },
    {
      name: "Carbon & Its Compounds",
      topics: ["Covalent Bonding & Hydrocarbons", "IUPAC Nomenclature & Functional Groups", "Soaps and Detergents"]
    },
    {
      name: "Optics",
      topics: ["Refraction Through a Glass Prism", "Spherical Mirrors & Lens Formula", "Total Internal Reflection"]
    },
    {
      name: "Life Processes",
      topics: ["Nutrition & Photosynthesis", "Respiration in Organisms", "Transportation & Blood Circulation"]
    }
  ],
  "Mathematics": [
    {
      name: "Quadratic Equations",
      topics: ["Discriminant & Nature of Roots", "Solving by Factoring", "Quadratic Formula Expansion", "Word Problems / Scenarios"]
    },
    {
      name: "Trigonometry",
      topics: ["Trigonometric Identities", "Unit Circle & Angles", "Height and Distance Scenarios"]
    },
    {
      name: "Calculus",
      topics: ["Limits of Functions", "Derivatives from First Principles", "Applications of Derivatives"]
    },
    {
      name: "Fractions & Percentages",
      topics: ["Comparing Fractions", "Percentage Change Applications", "Fraction Word Problems"]
    }
  ],
  "Physics": [
    {
      name: "Optics & Light",
      topics: ["Refraction Through a Glass Prism", "Spherical Mirrors & Lens Formula", "Total Internal Reflection"]
    },
    {
      name: "Electricity",
      topics: ["Ohm's Law & Resistance", "Series and Parallel Circuits", "Heating Effect of Electric Current"]
    }
  ],
  "Chemistry": [
    {
      name: "Chemical Reactions",
      topics: ["Balancing Chemical Equations", "Types of Chemical Reactions", "Oxidation and Reduction (Redox)"]
    },
    {
      name: "Carbon & Compounds",
      topics: ["Covalent Bonding & Hydrocarbons", "IUPAC Nomenclature & Functional Groups", "Soaps and Detergents Scenarios"]
    }
  ],
  "Biology": [
    {
      name: "Life Processes",
      topics: ["Nutrition & Photosynthesis", "Respiration in Organisms", "Transportation & Blood Circulation"]
    },
    {
      name: "Heredity & Evolution",
      topics: ["Mendel's Monohybrid/Dihybrid Crosses", "Sex Determination Scenarios", "Evolutionary Concepts"]
    }
  ],
  "Computer Science": [
    {
      name: "Data Structures",
      topics: ["Stacks and LIFO", "Queues and FIFO", "Binary Search Trees"]
    },
    {
      name: "Artificial Intelligence",
      topics: ["Activation Functions", "Neural Network Basics", "Machine Learning Paradigms"]
    }
  ],
  "History": [
    {
      name: "Colonial History",
      topics: ["Doctrine of Lapse", "Jallianwala Bagh Massacre", "Revolt of 1857"]
    },
    {
      name: "Ancient Civilizations",
      topics: ["Ancient Indus Valley Civilization", "Socio-economic structures", "Town planning of Mohenjo-daro"]
    }
  ],
  "Logical Reasoning": [
    {
      name: "Deductive Logic",
      topics: ["Syllogisms", "Venn Diagrams", "Truth Tables"]
    },
    {
      name: "Analytical Reasoning",
      topics: ["Seating Arrangements", "Blood Relations", "Direction Sense Test"]
    }
  ]
};

const SUGGESTED_TOPICS = [
  { topic: "Cell Structure", subject: "Biology" as SubjectType, chapter: "Life Processes" },
  { topic: "Ancient Indus Valley Civilization", subject: "History" as SubjectType, chapter: "Ancient Civilizations" },
  { topic: "Fractions & Percentages", subject: "Mathematics" as SubjectType, chapter: "Fractions & Percentages" },
];

export const QuizStation: React.FC<QuizStationProps> = ({
  subject: initialSubject,
  grade,
  voicePreset,
  forceBrowserTTS,
}) => {
  const [activeSubject, setActiveSubject] = useState<SubjectType>(initialSubject);
  const [selectedChapter, setSelectedChapter] = useState<string>("");
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [customChapter, setCustomChapter] = useState<string>("");
  const [customTopic, setCustomTopic] = useState<string>("");
  const [difficulty, setDifficulty] = useState<"Beginner" | "Intermediate" | "Advanced">("Intermediate");
  const [format, setFormat] = useState("Multiple Choice Questions");
  const [isLoading, setIsLoading] = useState(false);
  const [quiz, setQuiz] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Question session tracking to prevent duplicate or repetitive questions
  const [priorQuestions, setPriorQuestions] = useState<string[]>([]);

  // Active quiz playing states
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<number, string>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [isSpeakingExplanation, setIsSpeakingExplanation] = useState<number | null>(null);

  const availableChapters = CHAPTERS_AND_TOPICS[activeSubject] || [];

  // Reset chapters/topics whenever activeSubject changes
  React.useEffect(() => {
    const chapters = CHAPTERS_AND_TOPICS[activeSubject] || [];
    if (chapters.length > 0) {
      setSelectedChapter(chapters[0].name);
      setSelectedTopic(chapters[0].topics[0]);
    } else {
      setSelectedChapter("Custom");
      setSelectedTopic("Custom");
    }
    setCustomChapter("");
    setCustomTopic("");
  }, [activeSubject]);

  // Sync with prop initialSubject if it changes from header selection
  React.useEffect(() => {
    setActiveSubject(initialSubject);
  }, [initialSubject]);

  // Set topic defaults whenever selectedChapter changes
  React.useEffect(() => {
    if (selectedChapter && selectedChapter !== "Custom") {
      const chapterObj = availableChapters.find(c => c.name === selectedChapter);
      if (chapterObj && chapterObj.topics.length > 0) {
        setSelectedTopic(chapterObj.topics[0]);
      } else {
        setSelectedTopic("Custom");
      }
    }
  }, [selectedChapter, activeSubject]);

  React.useEffect(() => {
    if (quiz) {
      triggerMathRenderer();
    }
  }, [quiz, currentQuestionIndex, quizCompleted]);

  const handleGenerateQuiz = async () => {
    const finalChapter = selectedChapter === "Custom" ? (customChapter.trim() || "General Chapter") : selectedChapter;
    const finalTopic = (selectedChapter === "Custom" || selectedTopic === "Custom") ? (customTopic.trim() || "General Study") : selectedTopic;

    if (!finalTopic) {
      setError("Please select or enter a topic to continue.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setQuiz(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setSubmittedAnswers({});
    setQuizCompleted(false);
    setScore(0);
    stopAnySpeaking();

    try {
      const data = await safeApiFetch<QuizResult>("/api/quiz", {
        method: "POST",
        body: JSON.stringify({
          topic: finalTopic,
          subject: activeSubject,
          grade,
          format,
          chapter: finalChapter,
          difficulty,
          priorQuestions,
        }),
      });

      setQuiz(data);

      if (data && data.questions && Array.isArray(data.questions)) {
        // Track generated question texts in the session state to prevent duplication in subsequent rounds
        const currentQuestionTexts = data.questions.map((q: any) => q.question);
        setPriorQuestions(prev => {
          const merged = [...prev, ...currentQuestionTexts];
          return merged.slice(-50); // Keep last 50 questions to avoid huge request payload sizes
        });
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during quiz generation.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (submittedAnswers[currentQuestionIndex] !== undefined) return; // Answer already submitted
    setSelectedAnswer(option);
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer || !quiz) return;

    const currentQuestion = quiz.questions[currentQuestionIndex];
    const isCorrect = selectedAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();

    setSubmittedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: selectedAnswer,
    }));

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!quiz) return;

    setSelectedAnswer(null);
    stopAnySpeaking();

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleSpeakExplanation = async (qIndex: number, text: string) => {
    if (isSpeakingExplanation === qIndex) {
      stopAnySpeaking();
      setIsSpeakingExplanation(null);
      return;
    }

    setIsSpeakingExplanation(qIndex);
    try {
      await speakText(text, "Neutral Indian English", voicePreset, forceBrowserTTS);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSpeakingExplanation(null);
    }
  };

  const resetQuizEngine = () => {
    setQuiz(null);
    setQuizCompleted(false);
    setScore(0);
    setCurrentQuestionIndex(0);
    stopAnySpeaking();
  };

  const topic = (selectedChapter === "Custom" || selectedTopic === "Custom") ? (customTopic.trim() || "General Study") : selectedTopic;

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-5 md:p-8 shadow-sm min-h-[calc(100vh-160px)] flex flex-col justify-center">
      <AnimatePresence mode="wait">
        {/* State 1: Configuration Form */}
        {!isLoading && !quiz && (
          <motion.div
            key="config"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 bg-indigo-50 border border-indigo-100/60 rounded-xl flex items-center justify-center text-indigo-600 animate-pulse">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-display">Interactive Quiz Station</h2>
                <p className="text-xs text-slate-500 font-medium">Dynamic, zero-repetition cognitive assessments using real variables</p>
              </div>
            </div>

            {/* Predefined Chapter ➔ Topic selection tree */}
            <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 md:p-5 space-y-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block font-sans">
                Topic Selection System ({activeSubject})
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 block font-sans">Chapter</label>
                  <select
                    value={selectedChapter}
                    onChange={(e) => setSelectedChapter(e.target.value)}
                    className="h-11 w-full px-3.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs md:text-sm font-semibold focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                  >
                    {availableChapters.map((ch) => (
                      <option key={ch.name} value={ch.name}>{ch.name}</option>
                    ))}
                    <option value="Custom">✏️ Custom / Specific Chapter...</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-600 block font-sans">Specific Topic</label>
                  {selectedChapter !== "Custom" ? (
                    <select
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="h-11 w-full px-3.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs md:text-sm font-semibold focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                    >
                      {(availableChapters.find(c => c.name === selectedChapter)?.topics || []).map((tp) => (
                        <option key={tp} value={tp}>{tp}</option>
                      ))}
                      <option value="Custom">✏️ Custom Specific Topic...</option>
                    </select>
                  ) : (
                    <div className="h-11 px-3.5 border border-slate-200 bg-slate-100 rounded-xl flex items-center text-xs text-slate-400 font-bold font-sans">
                      Select Custom Chapter to write custom topic
                    </div>
                  )}
                </div>
              </div>

              {/* Custom Input boxes when "Custom" option is selected */}
              {selectedChapter === "Custom" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200/60">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 block font-sans">Custom Chapter Name</label>
                    <input
                      type="text"
                      value={customChapter}
                      onChange={(e) => setCustomChapter(e.target.value)}
                      placeholder="e.g. Newton's Laws, Electrochemistry..."
                      className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs md:text-sm font-semibold focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 block font-sans">Custom Specific Topic</label>
                    <input
                      type="text"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g. Free Body Diagrams, Balancing Redox Reactions..."
                      className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs md:text-sm font-semibold focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                </div>
              )}

              {selectedChapter !== "Custom" && selectedTopic === "Custom" && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200/60">
                  <label className="text-xs font-bold text-slate-600 block font-sans">Custom Specific Topic</label>
                  <input
                    type="text"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="e.g. Free Body Diagrams, Balancing Redox Reactions..."
                    className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs md:text-sm font-semibold focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                  />
                </div>
              )}
            </div>

            {/* Quick Suggested shortcuts */}
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2 font-sans">
                Quick Subjects/Topics Shortcuts:
              </span>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_TOPICS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveSubject(item.subject);
                      setSelectedChapter(item.chapter);
                      // Give state cycles a tiny moment to trigger, then select the topic
                      setTimeout(() => {
                        setSelectedTopic(item.topic);
                      }, 20);
                    }}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 rounded-lg text-xs font-semibold text-slate-600 transition-all text-left cursor-pointer"
                    id={`quiz-suggest-btn-${idx}`}
                  >
                    {item.topic} ({item.subject})
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty and Format inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block font-sans">Difficulty Level</label>
                <div className="flex gap-2">
                  {(["Beginner", "Intermediate", "Advanced"] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`flex-1 h-11 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        difficulty === diff
                          ? diff === "Beginner"
                            ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                            : diff === "Intermediate"
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                            : "bg-red-600 border-red-600 text-white shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
                      }`}
                      id={`quiz-difficulty-${diff}`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block font-sans">Quiz Format</label>
                <div className="flex gap-2">
                  {QUIZ_FORMATS.map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      className={`flex-1 h-11 px-3 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        format === fmt
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
                      }`}
                      id={`quiz-format-${fmt.replace(/\s+/g, "-")}`}
                    >
                      {fmt.split(" ")[0]} {/* First word of label */}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 p-4 bg-indigo-50/40 rounded-xl border border-indigo-100/60 font-medium">
              💡 <strong>Adaptive Cognitive Engine:</strong> We will construct an assessment calibrated for <strong className="text-indigo-600 font-semibold">{grade}</strong> in <strong className="text-indigo-600 font-semibold">{activeSubject}</strong>. Prior questions in the session are cached in state to prevent duplicates.
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-xs text-red-700 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-red-800 font-display">⚠️ Error:</span>
                  <span>{error}</span>
                </div>
                <button
                  onClick={handleGenerateQuiz}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs"
                  id="retry-quiz-btn"
                >
                  Retry
                </button>
              </div>
            )}

            <button
              onClick={handleGenerateQuiz}
              className="h-12 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              id="generate-quiz-btn"
            >
              <Sparkles className="h-5 w-5" />
              <span>Generate Dynamic Assessment</span>
            </button>
          </motion.div>
        )}

        {/* State 2: Loading Assessment */}
        {isLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center text-center py-12 space-y-4"
          >
            <div className="h-14 w-14 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-600 animate-spin">
              <Sparkles className="h-7 w-7" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 font-display">Generating Practice Quiz</h3>
              <p className="text-sm text-slate-500 max-w-sm mt-1">
                We are custom assembling 5 high-yield educational questions based on '{topic}' suited for {grade}.
              </p>
            </div>
          </motion.div>
        )}

        {/* State 3: Quiz Active */}
        {quiz && !quizCompleted && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 flex-1 flex flex-col justify-between"
          >
            {/* Header / progress */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md uppercase tracking-wider font-sans">
                  Question {currentQuestionIndex + 1} of {quiz.questions.length}
                </span>
                <h3 className="text-sm text-slate-500 mt-1 font-semibold font-display">Topic: {topic}</h3>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className="text-xs text-slate-500 font-bold font-sans">Score: {score}</span>
                <div className="h-2 w-24 bg-slate-100 rounded-full overflow-hidden mt-1.5 border border-slate-200/60">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${((currentQuestionIndex) / quiz.questions.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Question Text */}
            <div className="space-y-4 my-2">
              <h3 className="text-lg md:text-xl font-bold text-slate-900 leading-relaxed font-display">
                {quiz.questions[currentQuestionIndex].question}
              </h3>

              {/* Options mapping (For MCQs or TF) */}
              {quiz.questions[currentQuestionIndex].options && quiz.questions[currentQuestionIndex].options!.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 pt-2">
                  {quiz.questions[currentQuestionIndex].options!.map((option, idx) => {
                    const isSelected = selectedAnswer === option;
                    const isSubmitted = submittedAnswers[currentQuestionIndex] !== undefined;
                    const isCorrectAnswer = option.trim().toLowerCase() === quiz.questions[currentQuestionIndex].correctAnswer.trim().toLowerCase();
                    const wasSelectedAndIncorrect = isSelected && isSubmitted && !isCorrectAnswer;

                    let buttonStyles = "border-slate-200 hover:border-indigo-300 bg-white hover:bg-slate-50 cursor-pointer";
                    if (isSelected) buttonStyles = "border-indigo-600 bg-indigo-50/40 text-indigo-900 cursor-pointer";
                    if (isSubmitted && isCorrectAnswer) buttonStyles = "border-emerald-500 bg-emerald-50/80 text-emerald-900 font-semibold";
                    if (wasSelectedAndIncorrect) buttonStyles = "border-red-500 bg-red-50/80 text-red-900 font-semibold";

                    return (
                      <button
                        key={idx}
                        onClick={() => handleOptionSelect(option)}
                        disabled={isSubmitted}
                        className={`p-4 rounded-xl border text-left text-sm md:text-base font-semibold transition-all flex items-center justify-between ${buttonStyles}`}
                        id={`quiz-option-btn-${idx}`}
                      >
                        <span className="leading-relaxed">{option}</span>
                        {isSubmitted && isCorrectAnswer && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                        {wasSelectedAndIncorrect && <XCircle className="h-5 w-5 text-red-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* Text Input for short answer or missing choices */
                <div className="pt-2 space-y-3">
                  <input
                    type="text"
                    value={selectedAnswer || ""}
                    onChange={(e) => setSelectedAnswer(e.target.value)}
                    disabled={submittedAnswers[currentQuestionIndex] !== undefined}
                    placeholder="Type your answer here..."
                    className="h-12 w-full px-4 border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 bg-[#F8FAFC] focus:bg-white font-medium"
                    id="quiz-text-answer-field"
                  />
                  {submittedAnswers[currentQuestionIndex] !== undefined && (
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-900 font-semibold font-mono">
                      Correct Answer: {quiz.questions[currentQuestionIndex].correctAnswer}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Answer feedback section */}
            <AnimatePresence>
              {submittedAnswers[currentQuestionIndex] !== undefined && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {submittedAnswers[currentQuestionIndex].trim().toLowerCase() === quiz.questions[currentQuestionIndex].correctAnswer.trim().toLowerCase() ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md uppercase font-sans">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-md uppercase font-sans">
                          <XCircle className="h-3.5 w-3.5" /> Incorrect
                        </span>
                      )}
                      <span className="text-xs text-slate-500 font-bold">Tutor Explanation</span>
                    </div>

                    <button
                      onClick={() => handleSpeakExplanation(currentQuestionIndex, quiz.questions[currentQuestionIndex].explanation)}
                      className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer font-semibold ${
                        isSpeakingExplanation === currentQuestionIndex ? "bg-indigo-50 border-indigo-200 text-indigo-600 animate-pulse" : "text-slate-500 bg-white"
                      }`}
                      title="Read explanation aloud"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{isSpeakingExplanation === currentQuestionIndex ? "Speaking..." : "Read Aloud"}</span>
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                    {quiz.questions[currentQuestionIndex].explanation}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Form Actions */}
            <div className="flex justify-end pt-4 border-t border-slate-200 mt-4">
              {submittedAnswers[currentQuestionIndex] === undefined ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!selectedAnswer}
                  className="h-11 px-6 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:bg-indigo-300 font-bold text-sm flex items-center gap-1.5 cursor-pointer shadow-xs"
                  id="submit-answer-btn"
                >
                  <span>Submit Answer</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="h-11 px-6 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-bold text-sm flex items-center gap-1.5 cursor-pointer shadow-xs"
                  id="next-question-btn"
                >
                  <span>{currentQuestionIndex < quiz.questions.length - 1 ? "Next Question" : "View Results"}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* State 4: Quiz Completion Report */}
        {quizCompleted && quiz && (
          <motion.div
            key="completion"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6 space-y-6 max-w-md mx-auto"
          >
            <div className="h-20 w-20 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-600 mx-auto shadow-sm">
              <Award className="h-10 w-10 animate-bounce text-emerald-600" />
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-slate-900 font-display">Assessment Report</h3>
              <p className="text-sm text-slate-500">You have completed the ZenithGPT practice quiz</p>
            </div>

            {/* Score Ring / Badge */}
            <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-6 flex flex-col items-center justify-center space-y-2.5 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block font-sans">Final Score</span>
              <p className="text-4xl font-extrabold text-indigo-600 font-mono">
                {score} <span className="text-slate-400">/</span> {quiz.questions.length}
              </p>
              <span className="text-xs text-slate-500 font-semibold px-2 leading-relaxed">
                {score === quiz.questions.length ? "🌟 Perfect! You've mastered this concept!" : score >= 3 ? "👍 Good effort! Check your explanations to perfect your answers." : "📚 Try reviewing the revision sheets before retrying."}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleGenerateQuiz}
                className="h-11 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                id="retry-quiz-btn"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Restart Practice</span>
              </button>
              <button
                onClick={resetQuizEngine}
                className="h-11 px-5 bg-white border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-xs"
                id="new-topic-btn"
              >
                Change Topic
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
