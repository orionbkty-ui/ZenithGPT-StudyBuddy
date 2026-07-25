import React, { useState } from "react";
import { BookOpen, Sparkles, HelpCircle, Volume2, ArrowRight, CheckCircle2, ListChecks, Lightbulb, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SimplificationResult, GradeLevelType } from "../types";
import { speakText, stopAnySpeaking } from "../utils/audio";
import { triggerMathRenderer } from "../utils/mathRenderer";
import { safeApiFetch } from "../utils/apiClient";

interface TextbookSimplifierProps {
  grade: GradeLevelType;
  voicePreset: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
  forceBrowserTTS: boolean;
}

const SAMPLE_TEXTS = [
  {
    label: "Photosynthesis (Biology)",
    text: "Photosynthesis is a multi-stage endothermic biochemical pathway whereby phototrophic organisms utilize solar electromagnetic radiation to synthesize high-energy hexose carbohydrates from inorganic carbon dioxide and water molecules, simultaneously releasing diatomic oxygen as an atmospheric byproduct.",
  },
  {
    label: "Force & Gravity (Physics)",
    text: "According to Newton's universal formulation, gravitational attraction between two point masses is directly proportional to the algebraic product of their inertial masses and inversely proportional to the square of the radial distance separating their centers of mass, as mediated by the gravitational constant.",
  },
  {
    label: "Mitosis (Biology)",
    text: "Mitosis is a process of nuclear division in eukaryotic cells occurring when a parent cell divides to produce two identical daughter cells. During division, chromatin condenses into distinct chromosomes, which are subsequently segregated along the mitotic spindle by microtubules before cytokinesis occurs.",
  },
];

export const TextbookSimplifier: React.FC<TextbookSimplifierProps> = ({
  grade,
  voicePreset,
  forceBrowserTTS,
}) => {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SimplificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [speakingField, setSpeakingField] = useState<"simplified" | "examples" | null>(null);

  React.useEffect(() => {
    if (result) {
      triggerMathRenderer();
    }
  }, [result]);

  const handleSimplify = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    stopAnySpeaking();

    try {
      const data = await safeApiFetch<SimplificationResult>("/api/simplify", {
        method: "POST",
        body: JSON.stringify({
          paragraph: inputText,
          grade,
        }),
      });

      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while communicating with ZenithGPT.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadSample = (text: string) => {
    setInputText(text);
  };

  const handleSpeak = async (field: "simplified" | "examples", text: string) => {
    if (speakingField === field) {
      stopAnySpeaking();
      setSpeakingField(null);
      return;
    }

    setSpeakingField(field);
    try {
      await speakText(text, "Neutral Indian English", voicePreset, forceBrowserTTS);
    } catch (e) {
      console.error(e);
    } finally {
      setSpeakingField(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[calc(100vh-160px)]">
      {/* Input Side */}
      <div className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 bg-indigo-50 border border-indigo-100/60 rounded-xl flex items-center justify-center text-indigo-600">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-display">Textbook Decoder</h2>
            <p className="text-xs text-slate-500">Input any dense textbook paragraph to simplify it instantly</p>
          </div>
        </div>

        {/* Sample selection chips */}
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
            Try a challenging academic sample:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_TEXTS.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => loadSample(sample.text)}
                className="px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 rounded-lg text-xs font-semibold text-slate-600 transition-all text-left cursor-pointer"
                id={`sample-chip-${idx}`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input box */}
        <div className="flex-1 flex flex-col space-y-2">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste or type a difficult educational paragraph, scientific description, or historical overview here..."
            className="flex-1 min-h-[220px] p-4 bg-[#F8FAFC] border border-slate-200 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500/20 rounded-xl focus:outline-hidden text-slate-700 text-sm md:text-base leading-relaxed resize-none transition-all placeholder-slate-400 font-medium"
            id="textbook-paragraph-input"
          />
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Currently tailoring explanations for: <strong className="text-indigo-600 font-semibold">{grade}</strong></span>
            <span>{inputText.length} characters</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleSimplify}
          disabled={isLoading || !inputText.trim()}
          className="h-12 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors disabled:bg-indigo-300 disabled:cursor-not-allowed cursor-pointer"
          id="simplify-textbook-btn"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Decoding concept for {grade}...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              <span>Simplify Textbook Content</span>
            </>
          )}
        </button>
      </div>

      {/* Output Side */}
      <div className="flex flex-col bg-slate-50/50 border border-slate-200 rounded-2xl p-5 md:p-6 min-h-[350px] justify-center relative overflow-hidden">
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center space-y-4"
            >
              <div className="h-14 w-14 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-600 animate-spin">
                <Sparkles className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 font-display">ZenithGPT is Thinking</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-1">
                  We are parsing core concepts, separating technical terms, and drafting helpful analogies for {grade}.
                </p>
              </div>
            </motion.div>
          )}

          {!isLoading && !result && !error && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center text-center py-12 text-slate-400"
            >
              <Lightbulb className="h-12 w-12 text-slate-300 stroke-1 mb-3" />
              <p className="text-sm font-medium">Your simplified, interactive study guide will appear here.</p>
              <p className="text-xs text-slate-400 mt-1.5 max-w-xs leading-relaxed">
                Paste textbook content on the left and click "Simplify Textbook Content" to activate ZenithGPT's scientific breakdown.
              </p>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-50 border border-red-100 p-5 rounded-2xl text-center space-y-3 max-w-md mx-auto shadow-xs"
            >
              <p className="text-sm font-bold text-red-800 font-display">Simplification Unavailable</p>
              <p className="text-xs text-red-600 leading-relaxed">{error}</p>
              <button
                onClick={handleSimplify}
                className="mt-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer inline-flex items-center gap-2"
                id="retry-simplify-btn"
              >
                <Sparkles className="h-4 w-4" />
                <span>Retry Request</span>
              </button>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 overflow-y-auto max-h-[calc(100vh-200px)] pr-2"
            >
              {/* Concept Title & Core summary */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md uppercase tracking-widest font-sans">
                    Core Concept Decoded
                  </span>
                  <button
                    onClick={() => handleSpeak("simplified", result.simplifiedText)}
                    className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer font-semibold ${
                      speakingField === "simplified" ? "bg-indigo-50 border-indigo-200 text-indigo-600" : "text-slate-500 bg-white"
                    }`}
                    title="Read Simplified Text"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{speakingField === "simplified" ? "Speaking..." : "Listen"}</span>
                  </button>
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  {result.coreConcept}
                </h3>
                <p className="text-slate-700 text-sm md:text-base leading-relaxed font-normal bg-slate-50/60 p-4 rounded-xl border border-slate-200">
                  {result.simplifiedText}
                </p>
              </div>

              {/* Real World Analogies */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Lightbulb className="h-4 w-4 text-amber-500" /> Real-Life Analogies
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  {result.everydayExamples.map((example, idx) => (
                    <div
                      key={idx}
                      className="bg-amber-50/20 border border-amber-100 p-4 rounded-xl flex gap-3 text-sm text-slate-700"
                    >
                      <span className="h-6 w-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="leading-relaxed">{example}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vocabulary / Tech Terms Dictionary */}
              {result.technicalTerms.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <BookOpen className="h-4 w-4 text-indigo-500" /> Interactive Dictionary
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.technicalTerms.map((term, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-slate-200 rounded-xl p-4 space-y-1 hover:border-indigo-300 transition-all hover:shadow-sm"
                      >
                        <p className="font-bold text-slate-900 text-sm font-display flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          {term.term}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                          {term.definition}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Takeaways */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <ListChecks className="h-4 w-4 text-indigo-500" /> High-Yield Takeaways
                </h4>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
                  {result.keyTakeaways.map((point, idx) => (
                    <div key={idx} className="flex gap-2.5 text-sm text-slate-700">
                      <ArrowRight className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                      <p className="leading-relaxed font-medium">{point}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
