export type SubjectType =
  | "Science"
  | "Mathematics"
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "Environmental Science"
  | "Computer Science"
  | "Artificial Intelligence"
  | "Social Science"
  | "History"
  | "Geography"
  | "Political Science"
  | "Economics"
  | "English Language"
  | "General Knowledge"
  | "Logical Reasoning";

export type GradeLevelType =
  | "Grades 1–3"
  | "Grades 4–5"
  | "Grades 6–8"
  | "Grades 9–10"
  | "Grades 11–12"
  | "Undergraduate"
  | "Graduate"
  | "Adult Learner";

export type LanguageType =
  | "Neutral Indian English"
  | "Hindi (हिन्दी)"
  | "Assamese (অসমীয়া)"
  | "Bengali (বাংলা)"
  | "Marathi (मराठी)"
  | "Gujarati (ગુજરાતી)"
  | "Punjabi (ਪੰਜਾਬੀ)"
  | "Tamil (தமிழ்)"
  | "Telugu (తెలుగు)"
  | "Kannada (ಕನ್ನಡ)"
  | "Malayalam (മലയാളം)"
  | "Odia (ଓଡ଼ିଆ)"
  | "Urdu (اردو)";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  audioUrl?: string; // Cache generated TTS url
  isGeneratingAudio?: boolean;
  imageUrl?: string; // If this message contains a generated image
  imagePrompt?: string; // Prompt used to generate the image
  imageStyle?: string; // Style used (e.g., Educational Diagram, Textbook Illustration)
  imageSubject?: string; // Subject context
  imageGrade?: string; // Grade level context
  isFavorite?: boolean; // Starred/Favorited status
  isThinking?: boolean; // For stable layout loading indicator inside message bubble
  isError?: boolean; // Indicates AI request failure
  failedPrompt?: string; // Preserves failed prompt for one-click retry
}

export interface TechnicalTerm {
  term: string;
  definition: string;
}

export interface SimplificationResult {
  simplifiedText: string;
  coreConcept: string;
  technicalTerms: TechnicalTerm[];
  everydayExamples: string[];
  keyTakeaways: string[];
}

export interface AcademicTermMapping {
  original: string;
  translated: string;
  definition: string;
}

export interface TranslationResult {
  translatedText: string;
  academicTermsMap: AcademicTermMapping[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizResult {
  questions: QuizQuestion[];
}

export interface Mnemonic {
  name: string;
  trick: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface MasterRevisionNote {
  chapterNumber: string;
  chapterTitle: string;
  subject: string;
  grade: string;
  board: string;
  curriculumType?: string;
  competitiveExamInsights?: {
    highWeightageTopics?: string[];
    shortcutMethods?: Array<{ title: string; technique: string }>;
    conceptualTraps?: string[];
    rankImprovementTips?: string[];
    pyqTrends?: string[];
  };
  introduction: string | {
    overview: string;
    importance?: string;
    realLifeApplications?: string[];
  };
  learningObjectives: string[];
  importantDefinitions: Array<{
    term: string;
    definition: string;
    symbol?: string;
    siUnit?: string;
    formula?: string;
    measuringInstrument?: string;
  }>;
  keyConcepts: Array<{
    title?: string;
    heading?: string;
    explanation?: string;
    content?: string[];
    keyPoints?: string[];
    examples?: string[];
  }>;
  formulaSheet: Array<{
    name: string;
    formula: string;
    variables: string | Array<{ name: string; meaning: string }>;
    unit?: string;
    siUnit?: string;
    conditions?: string;
  }>;
  siUnitsAndSymbols: Array<{ quantity: string; unit?: string; siUnit?: string; symbol: string }>;
  importantLaws: Array<{
    name?: string;
    title?: string;
    statement: string;
    formula?: string;
    explanation?: string;
    applications?: string[];
  }>;
  importantDiagrams: Array<{ name: string; importance: string; description: string }>;
  importantTables: Array<{ title: string; headers: string[]; rows: string[][] }>;
  pointsToRemember: {
    examFacts: string[];
    frequentlyAsked: string[];
    commonMistakes: string[];
  };
  ncertNotes: {
    importantLines: string[];
    keywords: string[];
    definitions: string[];
  };
  numericalProblems: Array<{
    id: number;
    difficulty: string;
    problem: string;
    given: string[];
    formula: string;
    steps: string[];
    answer: string;
  }>;
  solvedExamples: Array<{ title: string; working: string[] }>;
  faqs: Array<{ marks: string; question: string; answer: string }>;
  pyqs: Array<{ year?: string; question: string; answer: string }>;
  hots: Array<{ question: string; answer: string }>;
  assertionReason: Array<{
    assertion: string;
    reason: string;
    correctOption: string;
    explanation: string;
  }>;
  caseBased: Array<{
    passage: string;
    questions: Array<{ question: string; answer: string }>;
  }>;
  mindMapText: string;
  rapidRevisionSheet: {
    onePageSummary: string;
    keywords: string[];
    formulaRecap: string[];
    definitionsRecap: string[];
    keyFacts: string[];
  };
  mnemonics: Array<{ name: string; trick: string }>;
  lastMinuteTips: string[];
}


export interface Formula {
  title: string;
  formula: string;
  explanation: string;
}

export interface RevisionResult {
  summary: string;
  mnemonics: Mnemonic[];
  flashcards: Flashcard[];
  formulae: Formula[];
}

export const SUBJECTS: SubjectType[] = [
  "Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Environmental Science",
  "Computer Science",
  "Artificial Intelligence",
  "Social Science",
  "History",
  "Geography",
  "Political Science",
  "Economics",
  "English Language",
  "General Knowledge",
  "Logical Reasoning",
];

export const GRADES: GradeLevelType[] = [
  "Grades 1–3",
  "Grades 4–5",
  "Grades 6–8",
  "Grades 9–10",
  "Grades 11–12",
  "Undergraduate",
  "Graduate",
  "Adult Learner",
];

export const LANGUAGES: LanguageType[] = [
  "Neutral Indian English",
  "Hindi (हिन्दी)",
  "Assamese (অসমীয়া)",
  "Bengali (বাংলা)",
  "Marathi (मराठी)",
  "Gujarati (ગુજરાતી)",
  "Punjabi (ਪੰਜਾਬੀ)",
  "Tamil (தமிழ்)",
  "Telugu (తెలుగు)",
  "Kannada (ಕನ್ನಡ)",
  "Malayalam (മലയാളം)",
  "Odia (ଓଡ଼ିଆ)",
  "Urdu (اردو)",
];

export interface UserProfile {
  username: string;
  displayName: string;
  profilePic: string; // url or base64
  bio: string;
  gender: "Male" | "Female" | "Prefer not to say";
  grade: GradeLevelType;
  preferredLanguage: LanguageType;
  country?: string;
  learningInterests: SubjectType[];
  onboardingCompleted: boolean;
  email: string;
  signUpDate: string;
}

export interface SavedItem {
  id: string;
  type: "flashcard" | "mnemonic" | "formula" | "translation";
  title: string;
  content: string;
  subtitle?: string;
  savedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: "academic" | "system" | "social";
}

export interface LearningStats {
  studyHours: number;
  quizzesTaken: number;
  averageScore: number;
  streakDays: number;
  wordsTranslated: number;
  level: number;
  xp: number;
}

