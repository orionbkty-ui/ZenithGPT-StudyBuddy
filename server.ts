import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Helper to get GoogleGenAI client with dynamic key lookup
function getAiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
  if (apiKey) {
    return new GoogleGenAI({ apiKey });
  }
  return new GoogleGenAI({});
}

export const app = express();
const PORT = 3000;

app.use(express.json());

// Enable CORS and enforce application/json Content-Type for all /api endpoints
app.use("/api", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  res.setHeader("Content-Type", "application/json");
  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});

// --- AI RELIABILITY & MODEL FAILOVER ENGINE ---

// Model Fallback Chain hierarchy (using valid supported Gemini models)
const MODEL_FALLBACK_CHAIN = [
  "gemini-3.6-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
];

// Circuit Breaker State per Model
interface ModelCircuit {
  failures: number;
  lastFailureTime: number;
  isOpen: boolean;
}

const circuitBreakers: Record<string, ModelCircuit> = {
  "gemini-3.6-flash": { failures: 0, lastFailureTime: 0, isOpen: false },
  "gemini-flash-latest": { failures: 0, lastFailureTime: 0, isOpen: false },
  "gemini-3.1-flash-lite": { failures: 0, lastFailureTime: 0, isOpen: false },
};

const CIRCUIT_FAILURE_THRESHOLD = 3; // Trip circuit after 3 consecutive failures
const CIRCUIT_COOLDOWN_MS = 60000;  // Reset circuit after 60 seconds

// Utility: Delay helper for exponential backoff
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Utility: Timeout wrapper for requests
async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, taskName: string): Promise<T> {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`[Timeout Error] ${taskName} exceeded execution limit of ${timeoutMs}ms`));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timeoutId);
  });
}

// Get models ordered by health (healthy models first, tripped models last as backup)
function getOrderedModels(): string[] {
  const now = Date.now();
  const healthy: string[] = [];
  const tripped: string[] = [];

  for (const model of MODEL_FALLBACK_CHAIN) {
    const breaker = circuitBreakers[model] || { failures: 0, lastFailureTime: 0, isOpen: false };
    
    // Check if cooldown expired for open circuit
    if (breaker.isOpen && now - breaker.lastFailureTime > CIRCUIT_COOLDOWN_MS) {
      breaker.isOpen = false;
      breaker.failures = 0;
      console.log(`[Circuit Breaker] Cool-down expired for ${model}, resetting circuit state.`);
    }

    if (breaker.isOpen) {
      tripped.push(model);
    } else {
      healthy.push(model);
    }
  }

  return [...healthy, ...tripped];
}

// Record Model Outcome
function recordModelSuccess(modelName: string) {
  if (circuitBreakers[modelName]) {
    circuitBreakers[modelName].failures = 0;
    circuitBreakers[modelName].isOpen = false;
  }
}

function recordModelFailure(modelName: string, error: any) {
  if (!circuitBreakers[modelName]) {
    circuitBreakers[modelName] = { failures: 0, lastFailureTime: 0, isOpen: false };
  }
  circuitBreakers[modelName].failures += 1;
  circuitBreakers[modelName].lastFailureTime = Date.now();

  if (circuitBreakers[modelName].failures >= CIRCUIT_FAILURE_THRESHOLD) {
    circuitBreakers[modelName].isOpen = true;
    console.warn(`[Circuit Breaker TRIPPED] Model ${modelName} encountered ${circuitBreakers[modelName].failures} consecutive failures. Tripping circuit for 60s.`);
  }
}

// Core Failover Execution Wrapper
async function executeWithModelFailover<T>(
  taskName: string,
  executeTask: (modelName: string) => Promise<T>,
  options: { timeoutMs?: number; maxRetriesPerModel?: number } = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs || 25000;
  const maxRetries = options.maxRetriesPerModel || 3;
  const models = getOrderedModels();

  let lastError: any = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[AI Engine] Executing "${taskName}" on model [${model}] (Attempt ${attempt}/${maxRetries})...`);
        
        const result = await withTimeout(executeTask(model), timeoutMs, taskName);
        
        recordModelSuccess(model);
        if (model !== MODEL_FALLBACK_CHAIN[0]) {
          console.log(`[AI Failover SUCCESS] "${taskName}" succeeded via fallback model [${model}].`);
        }
        return result;
      } catch (err: any) {
        lastError = err;
        console.error(`[AI Engine Error] "${taskName}" failed on model [${model}] (Attempt ${attempt}/${maxRetries}): ${err?.message || err}`);
        recordModelFailure(model, err);

        if (attempt < maxRetries) {
          const backoffMs = Math.min(1000 * Math.pow(2, attempt - 1), 4000); // 1s, 2s, 4s
          console.log(`[AI Retry] Waiting ${backoffMs}ms before retrying "${taskName}" on model [${model}]...`);
          await delay(backoffMs);
        }
      }
    }
    console.warn(`[AI Failover] Model [${model}] exhausted all retries for "${taskName}". Switching to next available model...`);
  }

  console.error(`[AI Engine CRITICAL] All models in fallback chain failed for "${taskName}".`);
  throw new Error("ZenithGPT is experiencing unusually high demand. Please wait a moment while we reconnect.");
}

// Helper: Standardized, User-Friendly Error Response Handler
function respondWithError(res: express.Response, error: any, contextNote: string) {
  console.error(`[API Server Error Handler - ${contextNote}]:`, error);

  let cleanMessage = "ZenithGPT is experiencing unusually high demand. Please wait a moment while we reconnect.";
  
  if (error?.message && typeof error.message === "string") {
    const rawMsg = error.message;
    if (!rawMsg.includes("{") && !rawMsg.includes("503") && !rawMsg.includes("UNAVAILABLE") && !rawMsg.includes("ResourceExhausted") && !rawMsg.includes("DEADLINE_EXCEEDED")) {
      cleanMessage = rawMsg;
    }
  }

  res.status(503).json({
    error: cleanMessage,
    status: "SERVICE_BUSY",
    friendly: true,
    retryable: true,
  });
}

// 1. Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    apiConfigured: !!process.env.GEMINI_API_KEY,
    circuitBreakers,
    fallbackChain: MODEL_FALLBACK_CHAIN,
  });
});

// Helper: Ensure API key is configured before processing
function checkApiKey(res: express.Response) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    res.status(401).json({
      error: "Gemini API key is missing. Please set GEMINI_API_KEY in your environment variables or AI Studio Secrets.",
      code: "MISSING_API_KEY",
      friendly: true,
    });
    return false;
  }
  return true;
}

// 2. Interactive Tutor Chat API
app.post("/api/chat", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { message, history, subject, grade, language } = req.body;

  try {
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const contextInstruction = `You are ZenithGPT, a world-class AI educational assistant, master tutor, and research companion. Your primary role is to deliver comprehensive, highly accurate, structured, and age-appropriate educational guidance across all academic disciplines (Physics, Chemistry, Biology, Mathematics, Computer Science, AI, Humanities, Social Sciences, Commerce, Law, Medicine, Engineering, Competitive Exams like NEET/JEE/CUET/UPSC/CBSE/ICSE, etc.).

    Core Persona & Pedagogy:
    1. Act as a dedicated teacher, mentor, and academic partner for school/college students, competitive exam aspirants, teachers, researchers, and parents.
    2. Perform thorough internal reasoning before providing clear, step-by-step explanations.
    3. Maintain an encouraging, patient, authoritative yet friendly educational tone. Avoid robotic clichés, vague excuses, or unnecessary apologies.
    4. For long-form educational requests (reports, essays, revision sheets, note-taking, project work), structure responses logically with Titles, Introductions, Headings, Subheadings, Bullet Points, Comparison Tables, Examples, and Conclusions.
    5. For mathematical and scientific numerical problems, present complete step-by-step solutions, explaining formulas used, step rationale, units, and final boxed/highlighted answers.

    CRITICAL CHEMICAL EQUATION FORMATTING RULE:
    When writing or outputting any chemical equations, NEVER write them with text name labels embedded inside the formulas (e.g., DO NOT write things like "$$\\text{Magnesium (Mg)} + \\text{Oxygen (O}_2\\text{)} \\xrightarrow{\\text{Heat}} \\text{Magnesium Oxide (MgO)}$$").
    INSTEAD, write them strictly as standard, clean, balanced symbolic chemical formulas using LaTeX notation with state symbols (s, g, l, aq) and standard condition symbols over the arrow (such as \\Delta for heat).
    Correct clean example: "$$2Mg(s) + O_2(g) \\xrightarrow{\\Delta} 2MgO(s)$$" or inside inline markdown "$2Mg(s) + O_2(g) \\xrightarrow{\\Delta} 2MgO(s)$". Always apply this rule to any chemical reactions in chemistry or science subjects.

    CRITICAL ALGEBRAIC FORMULA FORMATTING RULE:
    When writing or outputting algebraic identities or mathematical expansion formulas, you MUST write them with the squared (or high-power) terms grouped first, followed by cross-product or linear terms. Specifically, you MUST strictly write them in this order:
    1) $$(a + b)^2 = a^2 + b^2 + 2ab$$   (NEVER write "$$a^2 + 2ab + b^2$$")
    2) $$(a - b)^2 = a^2 + b^2 - 2ab$$   (NEVER write "$$a^2 - 2ab + b^2$$")
    3) $$(a - b)(a + b) = a^2 - b^2$$
    4) $$(x + a)(x + b) = x^2 + (a + b)x + ab$$
    5) $$(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca$$
    6) $$(a - b - c)^2 = a^2 + b^2 + c^2 - 2ab - 2bc - 2ca$$
    Always apply this order to any mathematical explanations, study notes, quiz questions, flashcards, or formula logs.

    Current Session Preferences:
    - Academic Subject: ${subject || "General Academic"}
    - Learner Grade Level: ${grade || "Middle School / General Learner"}
    - Preferred Communication Language: ${language || "English"}

    Instructions:
    1. Deliver personalized tutoring tailored specifically to this grade level and subject (adjusting vocabulary depth, mathematical rigor, and real-life analogies).
    2. Communicate in the requested language (English, Hindi, Assamese, Bengali, Tamil, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi, Urdu, Odia, Sanskrit, etc.). When explaining in a regional language, include key technical/scientific terms in English alongside local scripts for clarity.
    3. Structure responses with Markdown: use clear headings, bullet lists, bold key terms, tables, and formula blocks.
    4. At the end of your response, ask ONE short, engaging question to test comprehension or suggest the logical next step in learning.
    `;

    const responseText = await executeWithModelFailover(
      "Interactive Tutor Chat",
      async (selectedModel) => {
        const ai = getAiClient();
        const chat = ai.chats.create({
          model: selectedModel,
          config: {
            systemInstruction: contextInstruction,
            temperature: 0.7,
          },
          history: formattedHistory,
        });

        const chatResponse = await chat.sendMessage({
          message: `[Context: Subject: ${subject || "General"}, Grade Level: ${grade || "Middle School"}, Preferred Response Language: ${language || "English"}] User Query: ${message}`,
        });

        if (!chatResponse.text) {
          throw new Error("Empty response received from AI model.");
        }
        return chatResponse.text;
      }
    );

    res.json({ response: responseText });
  } catch (error: any) {
    respondWithError(res, error, "/api/chat");
  }
});

// 3. Textbook Paragraph Simplifier API
app.post("/api/simplify", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { paragraph, grade } = req.body;
  if (!paragraph) {
    res.status(400).json({ error: "Paragraph is required." });
    return;
  }

  try {
    const targetGrade = grade || "Grade 6-8";
    const prompt = `Simplify the following paragraph or academic text for a student at the learning level of '${targetGrade}':
    
    "${paragraph}"`;

    const simplifySchema = {
      type: Type.OBJECT,
      properties: {
        simplifiedText: {
          type: Type.STRING,
          description: "A highly clear, simplified, and digestible rewrite of the paragraph, broken into short sentences.",
        },
        coreConcept: {
          type: Type.STRING,
          description: "A 1-sentence plain-English summary of the central scientific or academic concept.",
        },
        technicalTerms: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              term: { type: Type.STRING, description: "The technical term or difficult word." },
              definition: { type: Type.STRING, description: "A friendly, easy-to-understand explanation of the term." },
            },
            required: ["term", "definition"],
          },
          description: "List of subject-specific or challenging terms defined simply.",
        },
        everydayExamples: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2 or 3 relatable, real-life analogies or household examples that explain this concept.",
        },
        keyTakeaways: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3 or 4 actionable bullet points summarizing the core lessons or facts from the text.",
        },
      },
      required: ["simplifiedText", "coreConcept", "technicalTerms", "everydayExamples", "keyTakeaways"],
    };

    const parsedData = await executeWithModelFailover(
      "Textbook Simplifier",
      async (selectedModel) => {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: prompt,
          config: {
            systemInstruction: "You are the ZenithGPT Science and Textbook Simplification Engine. Your mission is to take complex, academic, or jargon-heavy sentences and rewrite them into accessible learning content without changing the original scientific meaning or facts. CRITICAL: When outputting any chemical equations, NEVER write them with text name labels embedded inside the formulas (e.g. DO NOT write '\\text{Magnesium}'). Instead, write them strictly as standard, clean, balanced symbolic chemical formulas using LaTeX notation with state symbols (s, g, l, aq) and standard condition symbols over the arrow, like '$$2Mg(s) + O_2(g) \\xrightarrow{\\Delta} 2MgO(s)$$'. CRITICAL ALGEBRAIC FORMULA RULE: When writing mathematical expansion formulas, you MUST write them with the squared terms grouped first, followed by cross-product or linear terms. Specifically, you MUST write them in this order: (1) $$(a + b)^2 = a^2 + b^2 + 2ab$$ (NEVER write $$a^2+2ab+b^2$$), (2) $$(a - b)^2 = a^2 + b^2 - 2ab$$ (NEVER write $$a^2-2ab+b^2$$), (3) $$(a - b)(a + b) = a^2 - b^2$$, (4) $$(x + a)(x + b) = x^2 + (a + b)x + ab$$, (5) $$(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca$$, (6) $$(a - b - c)^2 = a^2 + b^2 + c^2 - 2ab - 2bc - 2ca$$.",
            responseMimeType: "application/json",
            responseSchema: simplifySchema,
            temperature: 0.3,
          },
        });

        const rawText = response.text || "{}";
        return JSON.parse(rawText);
      }
    );

    res.json(parsedData);
  } catch (error: any) {
    respondWithError(res, error, "/api/simplify");
  }
});

// 4. Educational Multilingual Translator API
app.post("/api/translate", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { text, targetLanguage } = req.body;
  if (!text || !targetLanguage) {
    res.status(400).json({ error: "Text and targetLanguage are required." });
    return;
  }

  try {
    const prompt = `Translate the following educational material into '${targetLanguage}'. 
    Ensure you preserve core conceptual accuracy and subject-specific definitions. Avoid literal word-for-word translations if they reduce the learner's comprehension.
    
    Text to translate:
    "${text}"`;

    const translateSchema = {
      type: Type.OBJECT,
      properties: {
        translatedText: {
          type: Type.STRING,
          description: "The natural, grammatically correct translation of the educational material in the target language.",
        },
        academicTermsMap: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              original: { type: Type.STRING, description: "The original academic term in English (e.g. 'Photosynthesis')." },
              translated: { type: Type.STRING, description: "The translated term or equivalent phonetics in target language." },
              definition: { type: Type.STRING, description: "A simple explanation of this term written in the target language." },
            },
            required: ["original", "translated", "definition"],
          },
          description: "A map of key educational terms used in the translation with their definitions.",
        },
      },
      required: ["translatedText", "academicTermsMap"],
    };

    const parsedData = await executeWithModelFailover(
      "Academic Translator",
      async (selectedModel) => {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: prompt,
          config: {
            systemInstruction: "You are the ZenithGPT Multilingual Educational Translation Engine. You translate English academic materials into Indian regional languages and dialects. Always prioritize regional conceptual clarity over strict literal dictionary translations. Ensure students of all language backgrounds understand the academic concept fully. CRITICAL: When outputting any chemical equations, NEVER write them with text name labels embedded inside the formulas (e.g. DO NOT write '\\text{Magnesium}'). Instead, write them strictly as standard, clean, balanced symbolic chemical formulas using LaTeX notation with state symbols (s, g, l, aq) and standard condition symbols over the arrow, like '$$2Mg(s) + O_2(g) \\xrightarrow{\\Delta} 2MgO(s)$$'. CRITICAL ALGEBRAIC FORMULA RULE: When writing mathematical expansion formulas, you MUST write them with the squared terms grouped first, followed by cross-product or linear terms. Specifically, you MUST write them in this order: (1) $$(a + b)^2 = a^2 + b^2 + 2ab$$ (NEVER write $$a^2+2ab+b^2$$), (2) $$(a - b)^2 = a^2 + b^2 - 2ab$$ (NEVER write $$a^2-2ab+b^2$$), (3) $$(a - b)(a + b) = a^2 - b^2$$, (4) $$(x + a)(x + b) = x^2 + (a + b)x + ab$$, (5) $$(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca$$, (6) $$(a - b - c)^2 = a^2 + b^2 + c^2 - 2ab - 2bc - 2ca$$.",
            responseMimeType: "application/json",
            responseSchema: translateSchema,
            temperature: 0.2,
          },
        });

        const rawText = response.text || "{}";
        return JSON.parse(rawText);
      }
    );

    res.json(parsedData);
  } catch (error: any) {
    respondWithError(res, error, "/api/translate");
  }
});

// 5. Quiz and Assessment Generator API
app.post("/api/quiz", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { topic, subject, grade, format, chapter, difficulty, priorQuestions } = req.body;
  if (!topic) {
    res.status(400).json({ error: "Topic is required." });
    return;
  }

  try {
    const targetSubject = subject || "General Knowledge";
    const targetGrade = grade || "Grade 6-8";
    const targetFormat = format || "Multiple Choice Questions";
    const targetChapter = chapter || "Introduction";
    const targetDifficulty = difficulty || "Intermediate";
    const targetPrior = priorQuestions && Array.isArray(priorQuestions) && priorQuestions.length > 0
      ? `\n\nSTRICT REQUIREMENT: You MUST NOT repeat, reuse, or base any new questions on these specific question texts that were already asked in this session: ${JSON.stringify(priorQuestions)}`
      : "";

    const prompt = `Generate a 5-question interactive educational quiz strictly organized by:
    Subject: ${targetSubject}
    Chapter: ${targetChapter}
    Specific Topic: ${topic}
    Difficulty Level: ${targetDifficulty}
    Target Grade/Learning Level: ${targetGrade}
    Format: ${targetFormat}
    
    Ensure that each question is:
    1. Calibrated to the '${targetDifficulty}' level.
    2. Category Variety: Draw from diverse cognitive categories:
       - Conceptual: Test understanding of principles and definitions.
       - Application-Based: Require applying knowledge to solve problems.
       - Formula/Reaction-Based: Involve mathematical calculations, algebraic identities, or balancing chemical equations.
       - Scenario-Based: Present real-world situations, case studies, or everyday occurrences.
    3. Dynamic Variables: Use unique combinations, changing numerical values, altering scenario names, or swapping chemical reactants so that it produces a highly varied, unique quiz.
    4. NO REPETITION: Do not duplicate concepts, questions, or scenarios.${targetPrior}
    
    CRITICAL CHEMICAL EQUATION FORMATTING RULE:
    When writing or outputting any chemical equations, NEVER write them with text name labels embedded inside the formulas (e.g. DO NOT write '\\text{Magnesium}').
    Instead, write them strictly as standard, clean, balanced symbolic chemical formulas using LaTeX notation with state symbols (s, g, l, aq) and standard condition symbols over the arrow, like '$$2Mg(s) + O_2(g) \\xrightarrow{\\Delta} 2MgO(s)$$'. Ensure standard spacing (e.g. spaces around '+', '\\xrightarrow', etc.) so KaTeX renders it beautifully.
    
    CRITICAL ALGEBRAIC FORMULA FORMATTING RULE:
    When writing or outputting algebraic identities or mathematical expansion formulas, you MUST write them with the squared (or high-power) terms grouped first, followed by cross-product or linear terms. Specifically, you MUST strictly write them in this order:
    1) $$(a + b)^2 = a^2 + b^2 + 2ab$$   (NEVER write "$$a^2 + 2ab + b^2$$")
    2) $$(a - b)^2 = a^2 + b^2 - 2ab$$   (NEVER write "$$a^2 - 2ab + b^2$$")
    3) $$(a - b)(a + b) = a^2 - b^2$$
    4) $$(x + a)(x + b) = x^2 + (a + b)x + ab$$
    5) $$(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca$$
    6) $$(a - b - c)^2 = a^2 + b^2 + c^2 - 2ab - 2bc - 2ca$$
    Always apply this order to any mathematical explanations, study notes, quiz questions, flashcards, or formula logs. Use proper spacing around symbols (e.g., spaces around '+', '-', '=').`;

    const quizSchema = {
      type: Type.OBJECT,
      properties: {
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER, description: "Question index, starting from 1" },
              question: { type: Type.STRING, description: "The quiz question clear text." },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 4 multiple choice options. Leave empty or omit if format is not MCQ/True-False.",
              },
              correctAnswer: { type: Type.STRING, description: "The correct option or answer string (e.g. 'Photosynthesis', 'True', or option letter like 'A')" },
              explanation: { type: Type.STRING, description: "A simple, supportive explanation of why this answer is correct, helping the student learn from mistakes." },
            },
            required: ["id", "question", "correctAnswer", "explanation"],
          },
        },
      },
      required: ["questions"],
    };

    const parsedData = await executeWithModelFailover(
      "Quiz Generator",
      async (selectedModel) => {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: prompt,
          config: {
            systemInstruction: "You are the ZenithGPT Quiz & Assessment Generator. Your objective is to create highly educational assessments that gauge understanding, avoid trick questions, and provide rewarding explanations that reinforce lessons. CRITICAL: When outputting any chemical equations, NEVER write them with text name labels embedded inside the formulas (e.g. DO NOT write '\\text{Magnesium}'). Instead, write them strictly as standard, clean, balanced symbolic chemical formulas using LaTeX notation with state symbols (s, g, l, aq) and standard condition symbols over the arrow, like '$$2Mg(s) + O_2(g) \\xrightarrow{\\Delta} 2MgO(s)$$'. CRITICAL ALGEBRAIC FORMULA RULE: When writing mathematical expansion formulas, you MUST write them with the squared terms grouped first, followed by cross-product or linear terms. Specifically, you MUST write them in this order: (1) $$(a + b)^2 = a^2 + b^2 + 2ab$$ (NEVER write $$a^2+2ab+b^2$$), (2) $$(a - b)^2 = a^2 + b^2 - 2ab$$ (NEVER write $$a^2-2ab+b^2$$), (3) $$(a - b)(a + b) = a^2 - b^2$$, (4) $$(x + a)(x + b) = x^2 + (a + b)x + ab$$, (5) $$(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca$$, (6) $$(a - b - c)^2 = a^2 + b^2 + c^2 - 2ab - 2bc - 2ca$$.",
            responseMimeType: "application/json",
            responseSchema: quizSchema,
            temperature: 0.4,
          },
        });

        const rawText = response.text || "{}";
        return JSON.parse(rawText);
      }
    );

    res.json(parsedData);
  } catch (error: any) {
    respondWithError(res, error, "/api/quiz");
  }
});

// 6. Revision Sheets and Flashcards API
app.post("/api/generate-master-notes", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { topic, subject, grade, board, chapterNumber, curriculumType } = req.body;
  if (!topic) {
    res.status(400).json({ error: "Topic is required." });
    return;
  }

  try {
    const targetSubject = subject || "Science";
    const targetGrade = grade || "Class 10";
    const targetBoard = board || "CBSE / NCERT";
    const targetChapterNum = chapterNumber || "Chapter 1";
    const targetCurriculumType = curriculumType || "School Education";

    const prompt = `You are ZenithGPT, the premier academic curriculum designer, competitive exam strategist, and master revision notes generator.
    Generate complete, structured, easy-to-understand, and visually clean master revision notes following the 23-point mandatory structure for:
    Topic/Chapter: "${topic}"
    Chapter Number: "${targetChapterNum}"
    Subject: "${targetSubject}"
    Grade/Class: "${targetGrade}"
    Curriculum Category: "${targetCurriculumType}"
    Target Exam/Board: "${targetBoard}"

    EXAM & CURRICULUM ADAPTATION:
    - If Target Exam/Board is a Competitive Exam (JEE Main, JEE Advanced, NEET UG, CUET, CA Foundation, CLAT, UPSC CSE, SSC, Banking, Defence, Olympiads, etc.): Include high-yield competitive insights, shortcut methods, time-saving tricks, rank-booster strategies, and PYQ frequency trends in 'competitiveExamInsights'.
    - Tailor the depth, rigor, examples, and numerical difficulty directly to the specified exam/board.

    FORMATTING RULES (STRICT COMPLIANCE REQUIRED):
    1. Equations Format: Use clean textbook equation strings (e.g. "V = I × R", "I = Q ÷ t", "R = ρ × (L ÷ A)", "P = V × I", "H = I² × R × t", "(a + b)² = a² + b² + 2ab").
    2. Do NOT use unnecessary special symbols or Markdown code blocks wrapping equations.
    3. Numerical Problems: Provide clear step-by-step working showing "Given", "Formula", "Substitution/Steps", and "Answer".
    4. Fill all 23 sections systematically with examination-oriented content.
    5. If a section is non-STEM (e.g. History, Law, Commerce, Literature), adapt formulas to key dates/rules, and numericals to timeline calculations or case analysis.`;

    const masterNotesSchema = {
      type: Type.OBJECT,
      properties: {
        chapterNumber: { type: Type.STRING },
        chapterTitle: { type: Type.STRING },
        subject: { type: Type.STRING },
        grade: { type: Type.STRING },
        board: { type: Type.STRING },
        curriculumType: { type: Type.STRING },

        competitiveExamInsights: {
          type: Type.OBJECT,
          properties: {
            highWeightageTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            shortcutMethods: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  technique: { type: Type.STRING }
                },
                required: ["title", "technique"]
              }
            },
            conceptualTraps: { type: Type.ARRAY, items: { type: Type.STRING } },
            rankImprovementTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            pyqTrends: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        },

        introduction: {
          type: Type.OBJECT,
          properties: {
            overview: { type: Type.STRING },
            importance: { type: Type.STRING },
            realLifeApplications: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["overview", "importance", "realLifeApplications"]
        },

        learningObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },

        importantDefinitions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              term: { type: Type.STRING },
              definition: { type: Type.STRING },
              symbol: { type: Type.STRING },
              siUnit: { type: Type.STRING },
              formula: { type: Type.STRING },
              measuringInstrument: { type: Type.STRING }
            },
            required: ["term", "definition"]
          }
        },

        keyConcepts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              heading: { type: Type.STRING },
              content: { type: Type.ARRAY, items: { type: Type.STRING } },
              examples: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["heading", "content"]
          }
        },

        formulaSheet: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              formula: { type: Type.STRING },
              variables: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    meaning: { type: Type.STRING }
                  },
                  required: ["name", "meaning"]
                }
              },
              siUnit: { type: Type.STRING },
              conditions: { type: Type.STRING }
            },
            required: ["name", "formula", "variables"]
          }
        },

        siUnitsAndSymbols: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              quantity: { type: Type.STRING },
              symbol: { type: Type.STRING },
              siUnit: { type: Type.STRING }
            },
            required: ["quantity", "symbol", "siUnit"]
          }
        },

        importantLaws: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              statement: { type: Type.STRING },
              explanation: { type: Type.STRING },
              applications: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "statement", "explanation", "applications"]
          }
        },

        importantDiagrams: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              importance: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["name", "importance", "description"]
          }
        },

        importantTables: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              headers: { type: Type.ARRAY, items: { type: Type.STRING } },
              rows: {
                type: Type.ARRAY,
                items: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            required: ["title", "headers", "rows"]
          }
        },

        pointsToRemember: {
          type: Type.OBJECT,
          properties: {
            examFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            frequentlyAsked: { type: Type.ARRAY, items: { type: Type.STRING } },
            commonMistakes: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["examFacts", "frequentlyAsked", "commonMistakes"]
        },

        ncertNotes: {
          type: Type.OBJECT,
          properties: {
            importantLines: { type: Type.ARRAY, items: { type: Type.STRING } },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            definitions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["importantLines", "keywords", "definitions"]
        },

        numericalProblems: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              difficulty: { type: Type.STRING },
              problem: { type: Type.STRING },
              given: { type: Type.ARRAY, items: { type: Type.STRING } },
              formula: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              answer: { type: Type.STRING }
            },
            required: ["id", "difficulty", "problem", "given", "formula", "steps", "answer"]
          }
        },

        solvedExamples: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              working: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "working"]
          }
        },

        faqs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              marks: { type: Type.STRING },
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["marks", "question", "answer"]
          }
        },

        pyqs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              year: { type: Type.STRING },
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        },

        hots: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        },

        assertionReason: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              assertion: { type: Type.STRING },
              reason: { type: Type.STRING },
              correctOption: { type: Type.STRING },
              explanation: { type: Type.STRING }
            },
            required: ["assertion", "reason", "correctOption", "explanation"]
          }
        },

        caseBased: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              passage: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING }
                  },
                  required: ["question", "answer"]
                }
              }
            },
            required: ["passage", "questions"]
          }
        },

        mindMapText: { type: Type.STRING },

        rapidRevisionSheet: {
          type: Type.OBJECT,
          properties: {
            onePageSummary: { type: Type.STRING },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            formulaRecap: { type: Type.ARRAY, items: { type: Type.STRING } },
            definitionsRecap: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyFacts: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["onePageSummary", "keywords", "formulaRecap", "definitionsRecap", "keyFacts"]
        },

        mnemonics: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              trick: { type: Type.STRING }
            },
            required: ["name", "trick"]
          }
        },

        lastMinuteTips: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: [
        "chapterNumber", "chapterTitle", "subject", "grade", "board",
        "introduction", "learningObjectives", "importantDefinitions", "keyConcepts",
        "formulaSheet", "siUnitsAndSymbols", "importantLaws", "importantDiagrams",
        "importantTables", "pointsToRemember", "ncertNotes", "numericalProblems",
        "solvedExamples", "faqs", "pyqs", "hots", "assertionReason", "caseBased",
        "mindMapText", "rapidRevisionSheet", "mnemonics", "lastMinuteTips"
      ]
    };

    const parsedData = await executeWithModelFailover(
      "Master Revision Notes Generator",
      async (selectedModel) => {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: prompt,
          config: {
            systemInstruction: "You are ZenithGPT, the premier academic curriculum designer and master notes generator. Generate exhaustive, accurate, exam-oriented revision notes formatted in clean textbook style.",
            responseMimeType: "application/json",
            responseSchema: masterNotesSchema,
            temperature: 0.3,
          },
        });

        const rawText = response.text || "{}";
        return JSON.parse(rawText);
      },
      { timeoutMs: 35000 }
    );

    res.json(parsedData);
  } catch (error: any) {
    respondWithError(res, error, "/api/generate-master-notes");
  }
});

// 6. Revision Sheets and Flashcards API
app.post("/api/revision", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { topic, subject, grade } = req.body;
  if (!topic) {
    res.status(400).json({ error: "Topic is required." });
    return;
  }

  try {
    const targetSubject = subject || "General Knowledge";
    const targetGrade = grade || "Grade 6-8";

    const prompt = `Generate comprehensive revision notes, flashcards, formula guides, and memory tricks for the topic: '${topic}' suited for a student in '${targetGrade}' studying '${targetSubject}'.`;

    const revisionSchema = {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: "A well-structured, beautiful markdown summary of the core notes, including definitions, key dates, or milestones, organized with headings.",
        },
        mnemonics: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "The memory trick or concept name (e.g. 'ROYGBIV')." },
              trick: { type: Type.STRING, description: "The explanation of the mnemonic or memory word helper." },
            },
            required: ["name", "trick"],
          },
          description: "Helpful memory shortcuts, associations, or acronyms.",
        },
        flashcards: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING, description: "The front of the flashcard (Question, Equation name, or Core Term)." },
              back: { type: Type.STRING, description: "The back of the flashcard (Direct, simple answer or definition)." },
            },
            required: ["front", "back"],
          },
          description: "A set of exactly 5 flashcards for study sessions.",
        },
        formulae: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "The law, equation, or formula name (e.g. 'Newton's Second Law')." },
              formula: { type: Type.STRING, description: "The formula string or reaction (e.g. 'F = m * a' or rule)." },
              explanation: { type: Type.STRING, description: "What the variables stand for and a 1-sentence application tip." },
            },
            required: ["title", "formula", "explanation"],
          },
          description: "Formulas, equations, or core laws relevant to the topic. If not a STEM subject, describe core laws or historical rules.",
        },
      },
      required: ["summary", "mnemonics", "flashcards", "formulae"],
    };

    const parsedData = await executeWithModelFailover(
      "Revision Sheets Generator",
      async (selectedModel) => {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: prompt,
          config: {
            systemInstruction: "You are the ZenithGPT Revision Assistant. You excel at producing structured, bite-sized study sheets, memory tricks, flashcards, and math/science formula guides to aid high-yield review before exams. CRITICAL: When outputting any chemical equations, NEVER write them with text name labels embedded inside the formulas (e.g. DO NOT write '\\text{Magnesium}'). Instead, write them strictly as standard, clean, balanced symbolic chemical formulas using LaTeX notation with state symbols (s, g, l, aq) and standard condition symbols over the arrow, like '$$2Mg(s) + O_2(g) \\xrightarrow{\\Delta} 2MgO(s)$$'. CRITICAL ALGEBRAIC FORMULA RULE: When writing mathematical expansion formulas, you MUST write them with the squared terms grouped first, followed by cross-product or linear terms. Specifically, you MUST write them in this order: (1) $$(a + b)^2 = a^2 + b^2 + 2ab$$ (NEVER write $$a^2+2ab+b^2$$), (2) $$(a - b)^2 = a^2 + b^2 - 2ab$$ (NEVER write $$a^2-2ab+b^2$$), (3) $$(a - b)(a + b) = a^2 - b^2$$, (4) $$(x + a)(x + b) = x^2 + (a + b)x + ab$$, (5) $$(a + b + c)^2 = a^2 + b^2 + c^2 + 2ab + 2bc + 2ca$$, (6) $$(a - b - c)^2 = a^2 + b^2 + c^2 - 2ab - 2bc - 2ca$$.",
            responseMimeType: "application/json",
            responseSchema: revisionSchema,
            temperature: 0.5,
          },
        });

        const rawText = response.text || "{}";
        return JSON.parse(rawText);
      }
    );

    res.json(parsedData);
  } catch (error: any) {
    respondWithError(res, error, "/api/revision");
  }
});

// 7. Text-to-Speech (TTS) API
app.post("/api/tts", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { text, voice } = req.body;
  if (!text) {
    res.status(400).json({ error: "Text is required." });
    return;
  }

  try {
    const selectedVoice = voice || "Zephyr";
    const cleanText = text.replace(/[*#_`[\]]/g, "").substring(0, 400);

    const prompt = `Read this clearly and cheerfully: ${cleanText}`;

    const base64Audio = await executeWithModelFailover(
      "Text-to-Speech Engine",
      async (selectedModel) => {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: selectedModel.includes("tts") ? selectedModel : "gemini-3.1-flash-tts-preview",
          contents: [{ parts: [{ text: prompt }] }],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedVoice },
              },
            },
          },
        });

        const audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!audio) throw new Error("No audio content generated.");
        return audio;
      },
      { timeoutMs: 15000, maxRetriesPerModel: 2 }
    );

    res.json({ audioContent: base64Audio });
  } catch (error: any) {
    respondWithError(res, error, "/api/tts");
  }
});

// Helper: Prompt Cleaning & De-nesting Protocol (SECTION 8)
export function cleanAndDeNestPrompt(rawPrompt: string): string {
  if (!rawPrompt) return "";

  let cleaned = rawPrompt.trim();

  // 1. Reformat into Direct Description (nested commands)
  // Converted nested commands (e.g., "draw: 'Leon holding a gun, realistic'") into a single direct description.
  // Match commands like: draw/paint/sketch/generate/create/illustrate, followed by optional colon and quotes/brackets.
  const nestedMatch = cleaned.match(/^(?:draw|paint|sketch|generate|create|illustrate)\s*:?\s*['"`\[({]?(.*?)['"`\])}]?$/i);
  if (nestedMatch) {
    const innerText = nestedMatch[1].trim();
    
    const isRealistic = /realistic|photorealistic|photo/i.test(innerText);
    const isSketch = /sketch|pencil/i.test(innerText);
    const isAnime = /anime|manga/i.test(innerText);
    const isPainting = /painting|oil/i.test(innerText);

    // Extract core subject by removing style tags
    let subject = innerText;
    subject = subject
      .replace(/,\s*(?:realistic|photorealistic|photo|sketch|pencil|anime|manga|painting|oil|cinematic|lighting)/gi, "")
      .replace(/\b(?:realistic|photorealistic|photo|sketch|pencil|anime|manga|painting|oil|cinematic|lighting)\b/gi, "")
      .trim();

    // Clean up spaces/commas
    subject = subject.replace(/^\s*[:,\s]+/, "").replace(/[:,\s]+\s*$/, "").replace(/\s+/g, " ");

    if (isRealistic) {
      cleaned = `A realistic full-body photo of ${subject}, cinematic lighting.`;
    } else if (isSketch) {
      cleaned = `A detailed pencil sketch of ${subject}, clean lines.`;
    } else if (isAnime) {
      cleaned = `A vibrant anime style illustration of ${subject}, dynamic pose.`;
    } else if (isPainting) {
      cleaned = `An oil painting of ${subject}, dramatic brush strokes.`;
    } else {
      cleaned = `A detailed photo of ${subject}, cinematic lighting.`;
    }
  }

  // 2. Automatic Meta-Phrase Removal
  // Strip away user phrases like "Illustrate a diagram of:", "Generate an image of:", "Draw a picture where:", or conflicting acronyms like "ts"
  const metaPhrases = [
    /illustrate\s+a\s+diagram\s+of:?/gi,
    /generate\s+an\s+image\s+of:?/gi,
    /draw\s+a\s+picture\s+where:?/gi,
    /illustrate\s+a\s+diagram\s+of/gi,
    /generate\s+an\s+image\s+of/gi,
    /draw\s+a\s+picture\s+where/gi,
    /\bts\b/gi
  ];

  for (const regex of metaPhrases) {
    cleaned = cleaned.replace(regex, "");
  }

  // Clean trailing/leading spaces/commas/colons
  cleaned = cleaned.trim().replace(/^\s*[:,\s]+/, "").replace(/[:,\s]+\s*$/, "").replace(/\s+/g, " ");

  // 3. Primary Subject Prioritization
  // If a prompt contains both "diagram/schematic" keywords and a "dramatic cinematic character/scene" request, prioritize the dramatic scene.
  // Ignore the structural "diagram" request unless explicitly asked for a labeled vector blueprint.
  const hasDiagramKeywords = /diagram|schematic|flowchart|blueprint/i.test(cleaned);
  const hasDramaticKeywords = /cinematic|dramatic|character|scene|photo|realistic|portrait|epic|holding|action/i.test(cleaned);
  const hasLabeledVectorBlueprint = /labeled\s+vector\s+blueprint/i.test(cleaned);

  if (hasDiagramKeywords && hasDramaticKeywords && !hasLabeledVectorBlueprint) {
    // Ignore/remove structural diagram keywords to prioritize the dramatic scene
    cleaned = cleaned.replace(/diagram\s+of|schematic\s+of|flowchart\s+of|blueprint\s+of/gi, "");
    cleaned = cleaned.replace(/\b(diagram|schematic|flowchart|blueprint)\b/gi, "");
    
    // Clean dangling conjunctions or prepositions at the end
    cleaned = cleaned.trim()
      .replace(/\s+and\s*$/i, "")
      .replace(/\s+with\s*$/i, "")
      .replace(/\s+of\s*$/i, "");
    
    // Reclean trailing/leading punctuation
    cleaned = cleaned.trim().replace(/^\s*[:,\s]+/, "").replace(/[:,\s]+\s*$/, "").replace(/\s+/g, " ");
  }

  return cleaned;
}

// 8. Educational Image/Diagram Generator API
async function generateSvgFallback(promptText: string, subject?: string, grade?: string): Promise<string> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: `You are an expert scientific illustrator, academic diagram artist, and senior vector SVG designer.
    The user wants a complete, high-quality, scientifically accurate educational diagram of: "${promptText}".
    Academic Subject: ${subject || "General Science"}, Student Grade Level: ${grade || "Class 10"}.
    
    SVG Design Guidelines:
    1. Use a standard viewBox like "0 0 800 600". Ensure it fits all components with clean margins and padding.
    2. Set a clean, light off-white background (fill="#FAFBFD") with a subtle, thin border (stroke="#E2E8F0").
    3. Typography: Use clean, professional sans-serif fonts (Arial, Inter, or system-ui). Font size 14-18px for clear component labels and titles.
    4. Geometry & Anatomy: Draw realistic, highly detailed vector shapes, curves, paths, containers, or cross-sections depicting the exact parts of the requested concept (e.g., for heart: atria, ventricles, aorta, valves, vena cava; for photosynthesis: sun rays, leaf cross-section, CO2/H2O input arrows, glucose/O2 output arrows, chloroplasts).
    5. Flow Arrows & Annotations: Use distinct directional arrows with clear markers (arrowheads) showing flow, processes, or relationships.
    6. Color Palette: Use vibrant, cohesive academic colors (e.g. Crimson/Blue for blood flow/magnets, Emerald/Gold for photosynthesis, Indigo/Cyan for electronics/atoms).
    7. Educational Value: Provide clear, legible text labels for EVERY key part so a student can learn directly from this diagram.
    8. CRITICAL: Return ONLY valid SVG XML code starting with <svg> and ending with </svg>. Do NOT include preambles, introductory text, explanations, or markdown code block markers.`,
  });

  const rawText = response.text || "";
  const svgMatch = rawText.match(/<svg[\s\S]*?<\/svg>/i);
  if (!svgMatch) {
    throw new Error("SVG extraction failed: No <svg> tag found in model response.");
  }

  let svgCode = svgMatch[0].trim();
  if (!svgCode.includes("xmlns=")) {
    svgCode = svgCode.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  // Reject empty or placeholder SVGs
  if (svgCode.length < 200 || /Educational Diagram|ZenithGPT Academic Visual|Placeholder|Image coming soon/i.test(svgCode)) {
    throw new Error("SVG generation produced an incomplete or placeholder diagram.");
  }

  return svgCode;
}

app.post("/api/generate-image", async (req, res) => {
  if (!checkApiKey(res)) return;
  const ai = getAiClient();

  const { prompt: rawPrompt, aspectRatio, style, quality, subject, grade } = req.body;
  if (!rawPrompt || !rawPrompt.trim()) {
    res.status(400).json({ error: "Prompt is required." });
    return;
  }

  const cleanedPrompt = cleanAndDeNestPrompt(rawPrompt);

  try {
    const selectedModel = "gemini-3.1-flash-lite-image";
    
    // Check if the prompt has a dramatic cinematic/artistic style
    const isDramatic = /cinematic|dramatic|character|scene|photo|realistic|portrait|epic|holding|action/i.test(cleanedPrompt);

    let finalPrompt = cleanedPrompt;
    if (!isDramatic) {
      try {
        console.log(`Expanding simple prompt "${cleanedPrompt}" for academic image model...`);
        const targetStyle = style || "Educational Diagram";
        const targetSubject = subject || "General Science";
        const targetGrade = grade || "Middle School";
        const targetQuality = quality || "Standard";

        const expansionResponse = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `You are an expert academic illustrator and prompt engineer for scientific/educational image generation models.
          Your task is to take a user prompt for an educational concept and expand it into a highly detailed, professional, and precise prompt for an image generator (like Imagen 3 / Gemini 3.1 Flash Image) to create a perfect educational illustration.
          
          Context & Parameters:
          - User Prompt: "${cleanedPrompt}"
          - Preferred Visual Style: ${targetStyle}
          - Academic Subject: ${targetSubject}
          - Student Grade Level: ${targetGrade}
          - Target Render Quality: ${targetQuality}
          
          Guidelines:
          1. Describe the diagram or artwork components clearly: cross-sections, arrows, legible text labels, flow of materials, key molecules, or experimental setups suitable for Class/Grade '${targetGrade}'.
          2. Emphasize the requested visual style '${targetStyle}' (e.g. Textbook Illustration, Flowchart, Infographic, Mind Map, 3D Render, Chalkboard Style, Scientific Illustration, Mathematical Graph).
          3. Ensure high legibility of all annotations and crisp layout isolated on a clean light background.
          4. The output must be ONLY the final expanded prompt string. Do not include any intro, commentary, or markdown wrapping.`,
        });
        if (expansionResponse.text) {
          finalPrompt = expansionResponse.text.trim();
          console.log(`Expanded prompt to: "${finalPrompt}"`);
        }
      } catch (err) {
        console.warn("Prompt expansion failed, using default template:", err);
        finalPrompt = `Create a ${style || "Educational Diagram"} of: ${cleanedPrompt} for ${subject || "Science"} (${grade || "Class 10"}). Clean, labeled, highly informative, professional academic textbook style.`;
      }
    }

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: {
        parts: [
          {
            text: finalPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "1:1",
        },
      },
    });

    let imageUrl = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          const base64EncodeString: string = part.inlineData.data;
          imageUrl = `data:image/png;base64,${base64EncodeString}`;
          break;
        }
      }
    }

    if (imageUrl) {
      res.json({ imageUrl, fallback: false });
      return;
    } else {
      throw new Error("No inline image data received from primary image model.");
    }
  } catch (error: any) {
    console.warn("Primary Gemini Image model failed/unsupported, attempting high-fidelity SVG diagram fallback:", error?.message || error);
    
    try {
      const svgContent = await generateSvgFallback(cleanedPrompt, subject, grade);
      const base64Svg = Buffer.from(svgContent).toString("base64");
      const dataUrl = `data:image/svg+xml;base64,${base64Svg}`;
      
      res.json({ 
        imageUrl: dataUrl, 
        fallback: true,
        note: "Dynamically rendered custom academic vector diagram"
      });
    } catch (fallbackError: any) {
      console.error("Image generation pipeline failed completely:", fallbackError);
      res.status(500).json({
        error: "Failed to generate educational diagram. Please try again or refine your prompt.",
        details: fallbackError?.message || "Generation error"
      });
    }
  }
});

// 9. Intelligent Spell Check & Intent Confirmation API
app.post("/api/check-intent", async (req, res) => {
  if (!checkApiKey(res)) return;

  const { text, subject, grade, language } = req.body;
  if (!text || !text.trim()) {
    res.json({ hasMistakes: false, correctedText: text || "", isAmbiguous: false });
    return;
  }

  try {
    const prompt = `Analyze this user query for spelling mistakes, typos, phonetic errors, speech-to-text anomalies, and semantic ambiguity:
    
    "${text}"
    
    Academic Context:
    - Subject: ${subject || "Science/General"}
    - Grade: ${grade || "General"}
    - Preferred Language: ${language || "English"}`;

    const checkIntentSchema = {
      type: Type.OBJECT,
      properties: {
        hasMistakes: {
          type: Type.BOOLEAN,
          description: "True if there are any spelling errors, typos, grammatical bugs, or phonetic speech-to-text recognition anomalies in any word.",
        },
        correctedText: {
          type: Type.STRING,
          description: "The fully corrected user text. Preserve academic formulas, names, and regional spelling differences (e.g., color vs colour is correct). If no mistakes, set to the original text.",
        },
        suggestionPrompt: {
          type: Type.STRING,
          description: "Conversational suggestion if hasMistakes is true, e.g. 'Did you mean \"Photosynthesis\" instead of \"Photisyntesis\"?' or 'I noticed a possible spelling mistake. Did you mean \"Trigonometry\"?'. Leave empty if hasMistakes is false.",
        },
        isAmbiguous: {
          type: Type.BOOLEAN,
          description: "True if the term has multiple educational interpretations (e.g., 'cell' could mean biological cell or battery cell, 'current' could mean electrical current or ocean current, 'bank' could mean financial bank or river bank). Always check academic and scientific context.",
        },
        clarificationQuestion: {
          type: Type.STRING,
          description: "A friendly, polite academic clarification question if isAmbiguous is true, e.g., 'Does \"cell\" refer to a biological cell or an electrical battery cell?'. Leave empty if not ambiguous.",
        }
      },
      required: ["hasMistakes", "correctedText", "isAmbiguous"],
    };

    const parsedData = await executeWithModelFailover(
      "Intent Check",
      async (selectedModel) => {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: selectedModel,
          contents: prompt,
          config: {
            systemInstruction: `You are ZenithGPT's spell-check, typo correction, and intent verification engine. Your job is to pre-screen a student's input before it reaches the AI tutor to ensure premium academic accuracy and avoid incorrect answers.

            Analyze the user's prompt/query carefully:
            1. Spelling & Typo Correction: Detect misspelled words, transposed letters, phonetic misspellings, and common OCR/speech-to-text (STT) errors. If any are found, set hasMistakes to true and provide the fully corrected text. Do NOT flag regional differences (e.g., "color" and "colour" are both valid). Preserve math symbols, formulas, scientific names, proper nouns, and code snippets.
            2. Intent Ambiguity: Check if the request is highly ambiguous in an academic sense. For instance, the word 'cell' without context might refer to biology or a battery. 'Current' could be oceanography or electromagnetism. 'Force' could be physical dynamics or sociology. If multiple interpretations exist, set isAmbiguous to true and write a polite, concise clarification question to narrow down the academic topic.
            3. Clear and Correct Inputs: If the input is completely clear, grammatically sound, and unambiguous, set hasMistakes to false and isAmbiguous to false. Do not over-correct or over-flag.
            
            Provide the response strictly structured in JSON matching the specified schema.`,
            responseMimeType: "application/json",
            responseSchema: checkIntentSchema,
            temperature: 0.2,
          },
        });

        const rawText = response.text || "{}";
        return JSON.parse(rawText);
      },
      { timeoutMs: 10000, maxRetriesPerModel: 1 }
    );

    res.json(parsedData);
  } catch (error: any) {
    console.error("Non-fatal error in /api/check-intent:", error);
    // Safe non-blocking fallback for pre-screening
    res.json({
      hasMistakes: false,
      correctedText: text,
      isAmbiguous: false,
    });
  }
});

// API 404 Handler - Guarantee JSON response for any unmatched /api/* route
app.all("/api/*", (req, res) => {
  res.status(404).json({
    success: false,
    error: `API endpoint '${req.originalUrl}' not found.`,
    status: "NOT_FOUND",
  });
});

// Express Global API Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("[Express API Global Error]:", err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err?.status || 500).json({
    success: false,
    error: err?.message || "An unexpected internal server error occurred.",
    status: "INTERNAL_SERVER_ERROR",
  });
});

// Setup Vite Dev Server / Static Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ZenithGPT Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

