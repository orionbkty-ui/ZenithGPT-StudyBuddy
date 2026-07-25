import React, { useState } from "react";
import { Languages, Sparkles, Volume2, ArrowRight, BookOpen, HelpCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TranslationResult, LanguageType, LANGUAGES } from "../types";
import { speakText, stopAnySpeaking } from "../utils/audio";
import { triggerMathRenderer } from "../utils/mathRenderer";
import { safeApiFetch } from "../utils/apiClient";

interface TranslatorProps {
  currentLanguage: LanguageType;
  onLanguageChange: (lang: LanguageType) => void;
  voicePreset: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
  forceBrowserTTS: boolean;
}

const SAMPLE_TEXTS = [
  {
    title: "Gravity (Physics)",
    text: "Gravity is a fundamental natural force that pulls objects toward one another. On Earth, gravity gives weight to physical objects, while the moon's gravity creates the ocean tides.",
  },
  {
    title: "Fractions (Maths)",
    text: "A fraction represents a numerical part of a whole. It consists of a numerator representing equal parts, and a denominator indicating how many of those parts make up a whole.",
  },
  {
    title: "Water Cycle (Environment)",
    text: "The water cycle describes how water evaporates from the surface of the earth, rises into the atmosphere, cools and condenses into rain or snow in clouds, and falls again to the surface as precipitation.",
  },
];

export const Translator: React.FC<TranslatorProps> = ({
  currentLanguage,
  onLanguageChange,
  voicePreset,
  forceBrowserTTS,
}) => {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  React.useEffect(() => {
    if (result) {
      triggerMathRenderer();
    }
  }, [result]);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    stopAnySpeaking();

    try {
      const data = await safeApiFetch<TranslationResult>("/api/translate", {
        method: "POST",
        body: JSON.stringify({
          text: inputText,
          targetLanguage: currentLanguage,
        }),
      });

      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during educational translation.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadSample = (text: string) => {
    setInputText(text);
  };

  const handleSpeakTranslated = async () => {
    if (!result) return;
    if (isSpeaking) {
      stopAnySpeaking();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    try {
      await speakText(result.translatedText, currentLanguage, voicePreset, forceBrowserTTS);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSpeaking(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[calc(100vh-160px)]">
      {/* Input / Control Side */}
      <div className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 bg-indigo-50 border border-indigo-100/60 rounded-xl flex items-center justify-center text-indigo-600">
            <Languages className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-display">Academic Translator</h2>
            <p className="text-xs text-slate-500">Translate and explain core terms in Indian languages</p>
          </div>
        </div>

        {/* Target Language selection bar */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block font-sans">
            Target Indian Language:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                onClick={() => onLanguageChange(lang)}
                className={`px-3 py-2 border rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                  currentLanguage === lang
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
                }`}
                id={`lang-select-btn-${lang}`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Helper Samples */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block font-sans">
            Select a textbook sample:
          </span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_TEXTS.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => loadSample(sample.text)}
                className="px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 rounded-lg text-xs font-semibold text-slate-600 transition-all text-left cursor-pointer"
                id={`trans-sample-btn-${idx}`}
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Input box */}
        <div className="flex-1 flex flex-col space-y-2">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter standard English study notes, questions, or vocabulary terms here..."
            className="flex-1 min-h-[180px] p-4 bg-[#F8FAFC] border border-slate-200 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500/20 rounded-xl focus:outline-hidden text-slate-700 text-sm md:text-base leading-relaxed resize-none transition-all placeholder-slate-400 font-medium"
            id="translator-text-input"
          />
          <div className="text-xs text-slate-400">
            {inputText.length} characters
          </div>
        </div>

        {/* Action button */}
        <button
          onClick={handleTranslate}
          disabled={isLoading || !inputText.trim() || currentLanguage === "Neutral Indian English"}
          className="h-12 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors disabled:bg-indigo-300 disabled:cursor-not-allowed cursor-pointer shadow-xs"
          id="translate-notes-btn"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Translating into {currentLanguage}...</span>
            </>
          ) : currentLanguage === "Neutral Indian English" ? (
            <span>Select an Indian Language above</span>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              <span>Translate and Map Key Terms</span>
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
                <Languages className="h-7 w-7" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 font-display">Translating Content</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-1">
                  Drafting linguistically natural translations and mapping technical terminology in {currentLanguage}.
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
              <Languages className="h-12 w-12 text-slate-300 stroke-1 mb-3 animate-pulse" />
              <p className="text-sm font-medium">Multilingual translation output will appear here.</p>
              <p className="text-xs text-slate-400 mt-1.5 max-w-xs leading-relaxed">
                Select your target language, enter English textbook sentences, and hit Translate to generate phonetic and term maps.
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
              <p className="text-sm font-bold text-red-800 font-display">Translation Unavailable</p>
              <p className="text-xs text-red-600 leading-relaxed">{error}</p>
              <button
                onClick={handleTranslate}
                className="mt-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer inline-flex items-center gap-2"
                id="retry-translate-btn"
              >
                <Languages className="h-4 w-4" />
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
              {/* Translated block */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md uppercase tracking-wider font-sans">
                    {currentLanguage} Translation
                  </span>
                  <button
                    onClick={handleSpeakTranslated}
                    className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all cursor-pointer font-semibold ${
                      isSpeaking ? "bg-indigo-50 border-indigo-200 text-indigo-600" : "text-slate-500 bg-white"
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{isSpeaking ? "Speaking..." : "Speak"}</span>
                  </button>
                </div>
                <p className="text-slate-800 text-base md:text-lg font-display leading-relaxed font-medium">
                  {result.translatedText}
                </p>
              </div>

              {/* Term Mapping Dictionary */}
              {result.academicTermsMap.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <BookOpen className="h-4 w-4 text-indigo-500" /> Subject Terminology mapping
                  </h4>
                  <div className="space-y-3">
                    {result.academicTermsMap.map((mapItem, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                      >
                        <div className="space-y-1 md:max-w-[70%]">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-indigo-900 text-sm font-display">
                              {mapItem.original}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                            <span className="font-bold text-emerald-600 text-sm font-display bg-emerald-50 px-2 py-0.5 rounded-md">
                              {mapItem.translated}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed font-medium">
                            {mapItem.definition}
                          </p>
                        </div>
                        {/* Instant Speech for single vocabulary terms */}
                        <button
                          onClick={() => speakText(`${mapItem.original}. translated is: ${mapItem.translated}`, currentLanguage, voicePreset, forceBrowserTTS)}
                          className="h-8 px-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-xs text-slate-500 flex items-center gap-1.5 self-start md:self-center shrink-0 cursor-pointer font-semibold"
                          title="Hear vocabulary pronunciation"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Hear both</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
