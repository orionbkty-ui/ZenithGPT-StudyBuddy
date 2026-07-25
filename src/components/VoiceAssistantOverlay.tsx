import React, { useState, useEffect, useRef } from "react";
import { 
  Mic, MicOff, Volume2, VolumeX, X, Sparkles, RefreshCw, Globe, 
  Settings, Play, Pause, Zap, Check, Radio, FastForward
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { LanguageType, SubjectType, GradeLevelType } from "../types";
import { speakText, stopAnySpeaking } from "../utils/audio";

export const INDIAN_VOICE_LANGUAGES = [
  { name: "Auto-Detect & Code-Switching", code: "en-IN", native: "Auto (Multilingual)" },
  { name: "English (Indian)", code: "en-IN", native: "English" },
  { name: "Hindi (हिन्दी)", code: "hi-IN", native: "हिन्दी" },
  { name: "Assamese (অসমীয়া)", code: "as-IN", native: "অসমীয়া" },
  { name: "Bengali (বাংলা)", code: "bn-IN", native: "বাংলা" },
  { name: "Marathi (मराठी)", code: "mr-IN", native: "मराठी" },
  { name: "Gujarati (ગુજરાતી)", code: "gu-IN", native: "ગુજરાતી" },
  { name: "Punjabi (ਪੰਜਾਬੀ)", code: "pa-IN", native: "ਪੰਜਾਬੀ" },
  { name: "Tamil (தமிழ்)", code: "ta-IN", native: "தமிழ்" },
  { name: "Telugu (తెలుగు)", code: "te-IN", native: "తెలుగు" },
  { name: "Kannada (ಕನ್ನಡ)", code: "kn-IN", native: "ಕನ್ನಡ" },
  { name: "Malayalam (മലയാളം)", code: "ml-IN", native: "മലയാളം" },
  { name: "Odia (ଓଡ଼ିଆ)", code: "or-IN", native: "ଓଡ଼ିଆ" },
  { name: "Urdu (اردو)", code: "ur-IN", native: "اردو" },
  { name: "Sanskrit (संस्कृतम्)", code: "sa-IN", native: "संस्कृतम्" },
  { name: "Konkani (कोंकणी)", code: "kok-IN", native: "कोंकणी" },
  { name: "Manipuri (মৈতৈলোন্)", code: "mni-IN", native: "মৈতৈলোন্" },
  { name: "Bodo (बर')", code: "brx-IN", native: "बर'" },
  { name: "Santali (সাঁওতালি)", code: "sat-IN", native: "সাঁওতালি" },
  { name: "Dogri (डोगरी)", code: "doi-IN", native: "डोगरी" },
  { name: "Kashmiri (कॉशुर)", code: "ks-IN", native: "कॉशुर" },
  { name: "Maithili (मैथिली)", code: "mai-IN", native: "मैथिली" },
  { name: "Nepali (नेपाली)", code: "ne-IN", native: "नेपाली" },
  { name: "Sindhi (सिन्धी)", code: "sd-IN", native: "सिन्धी" },
];

interface VoiceAssistantOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  subject: SubjectType;
  grade: GradeLevelType;
  language: LanguageType;
  voicePreset: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
  forceBrowserTTS: boolean;
  onSendVoiceMessage: (text: string) => Promise<string>; // Returns AI text response
}

type AssistantState = "idle" | "listening" | "thinking" | "speaking" | "paused";

export const VoiceAssistantOverlay: React.FC<VoiceAssistantOverlayProps> = ({
  isOpen,
  onClose,
  subject,
  grade,
  language,
  voicePreset,
  forceBrowserTTS,
  onSendVoiceMessage,
}) => {
  const [assistantState, setAssistantState] = useState<AssistantState>("idle");
  const [selectedLangCode, setSelectedLangCode] = useState<string>("en-IN");
  const [liveTranscript, setLiveTranscript] = useState<string>("");
  const [lastAiResponse, setLastAiResponse] = useState<string>("");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [wakeWordEnabled, setWakeWordEnabled] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);
  const isContinuousRef = useRef<boolean>(true);
  const assistantStateRef = useRef<AssistantState>("idle");

  assistantStateRef.current = assistantState;

  // Sync initial language code
  useEffect(() => {
    const matched = INDIAN_VOICE_LANGUAGES.find(l => l.name === language);
    if (matched) {
      setSelectedLangCode(matched.code);
    }
  }, [language]);

  // Clean up speech recognition & TTS when closed
  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopAnySpeaking();
      setAssistantState("idle");
    } else {
      startListening();
    }
    return () => {
      stopListening();
      stopAnySpeaking();
    };
  }, [isOpen]);

  const startListening = () => {
    stopAnySpeaking();
    if (typeof window === "undefined") return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setLiveTranscript("⚠️ Web Speech API is not supported in this browser. You can still type in chat.");
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = selectedLangCode;

      recognition.onstart = () => {
        setAssistantState("listening");
      };

      recognition.onresult = (event: any) => {
        let interimText = "";
        let finalText = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalText += event.results[i][0].transcript;
          } else {
            interimText += event.results[i][0].transcript;
          }
        }

        const currentSpeech = finalText || interimText;
        setLiveTranscript(currentSpeech);

        if (finalText.trim()) {
          handleVoiceQuerySubmit(finalText.trim());
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "no-speech" && isContinuousRef.current && isOpen) {
          // Restart listening after brief pause
          setTimeout(() => {
            if (assistantStateRef.current === "listening" || assistantStateRef.current === "idle") {
              startListening();
            }
          }, 1000);
        } else if (event.error !== "aborted") {
          setAssistantState("idle");
        }
      };

      recognition.onend = () => {
        if (assistantStateRef.current === "listening" && isContinuousRef.current && isOpen) {
          // Restart listening
          startListening();
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error("Failed to start speech recognition:", e);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }
  };

  const handleVoiceQuerySubmit = async (queryText: string) => {
    stopListening();
    setAssistantState("thinking");

    // Check voice command shortcuts
    const lowerQuery = queryText.toLowerCase();
    if (lowerQuery.includes("stop speaking") || lowerQuery.includes("quiet") || lowerQuery.includes("silence")) {
      stopAnySpeaking();
      setAssistantState("listening");
      startListening();
      return;
    }

    if (lowerQuery.includes("switch to hindi") || lowerQuery.includes("speak in hindi")) {
      setSelectedLangCode("hi-IN");
      speakAndContinue("हिंदी भाषा में बदल दिया गया है। आप क्या सीखना चाहते हैं?");
      return;
    }

    if (lowerQuery.includes("switch to english") || lowerQuery.includes("speak in english")) {
      setSelectedLangCode("en-IN");
      speakAndContinue("Switched to English. What would you like to explore today?");
      return;
    }

    try {
      const aiResponseText = await onSendVoiceMessage(queryText);
      setLastAiResponse(aiResponseText);
      await speakAndContinue(aiResponseText);
    } catch (err) {
      console.error("Error processing voice query:", err);
      setAssistantState("idle");
    }
  };

  const speakAndContinue = async (text: string) => {
    if (isMuted) {
      setAssistantState("idle");
      setTimeout(() => startListening(), 1000);
      return;
    }

    setAssistantState("speaking");
    
    // Convert text to spoken speech
    const langObj = INDIAN_VOICE_LANGUAGES.find(l => l.code === selectedLangCode);
    const langName = langObj ? langObj.name : "Neutral Indian English";

    await speakText(text, langName, voicePreset, forceBrowserTTS);

    // As soon as AI finishes speaking, resume continuous hands-free listening
    if (isOpen && isContinuousRef.current) {
      setAssistantState("listening");
      startListening();
    } else {
      setAssistantState("idle");
    }
  };

  const togglePause = () => {
    if (assistantState === "speaking") {
      stopAnySpeaking();
      setAssistantState("paused");
    } else if (assistantState === "listening") {
      stopListening();
      setAssistantState("paused");
    } else if (assistantState === "paused" || assistantState === "idle") {
      setAssistantState("listening");
      startListening();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8 text-white select-none overflow-hidden"
        id="gemini-live-voice-assistant-overlay"
      >
        {/* Top Control Header */}
        <div className="flex items-center justify-between w-full max-w-4xl mx-auto z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-400 font-black font-display text-lg">
              Z
            </div>
            <div>
              <h2 className="text-lg font-bold font-display flex items-center gap-2">
                ZenithGPT Voice <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2 py-0.5 rounded-full font-sans font-bold">LIVE</span>
              </h2>
              <p className="text-xs text-slate-400">Multilingual Hands-Free AI Tutor • {subject} ({grade})</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Settings Toggle */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                showSettings ? "bg-indigo-600 border-indigo-400 text-white" : "bg-white/10 border-white/20 text-slate-300 hover:bg-white/20"
              }`}
              title="Voice Settings"
            >
              <Settings className="h-5 w-5" />
            </button>

            {/* Exit Voice Assistant */}
            <button
              onClick={() => {
                stopListening();
                stopAnySpeaking();
                onClose();
              }}
              className="p-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-rose-600/80 hover:border-rose-500 text-white transition-all cursor-pointer"
              title="End Voice Assistant"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Settings Drawer Modal */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto w-full bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-5 my-2 backdrop-blur-2xl text-xs space-y-4 z-20 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <h4 className="font-bold text-sm text-indigo-300 flex items-center gap-2 font-display">
                  <Globe className="h-4 w-4 text-indigo-400" /> Voice Assistant Settings
                </h4>
                <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Indian Regional Language:</label>
                  <select
                    value={selectedLangCode}
                    onChange={(e) => {
                      setSelectedLangCode(e.target.value);
                      if (assistantState === "listening") startListening();
                    }}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-hidden"
                  >
                    {INDIAN_VOICE_LANGUAGES.map((lang) => (
                      <option key={lang.code + lang.name} value={lang.code}>
                        {lang.name} ({lang.native})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">AI Speaking Speed:</label>
                  <div className="flex gap-1.5 bg-slate-800 p-1 rounded-xl border border-slate-700">
                    {[0.8, 1.0, 1.25, 1.5].map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setSpeechSpeed(spd)}
                        className={`flex-1 py-1 rounded-lg font-bold text-center transition-all cursor-pointer ${
                          speechSpeed === spd ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center Animated Interactive Audio Orb / Waveform Visualizer */}
        <div className="flex flex-col items-center justify-center my-auto z-10 max-w-2xl mx-auto w-full text-center space-y-8">
          <div className="relative flex items-center justify-center">
            {/* Outer Pulsing Glow Rings */}
            <div
              className={`absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full transition-all duration-700 blur-3xl opacity-50 ${
                assistantState === "listening"
                  ? "bg-emerald-500 scale-110 animate-pulse"
                  : assistantState === "thinking"
                  ? "bg-indigo-600 scale-125 animate-ping"
                  : assistantState === "speaking"
                  ? "bg-cyan-400 scale-125 animate-pulse"
                  : "bg-amber-500/30 scale-90"
              }`}
            />

            {/* Central 3D Liquid Orb */}
            <motion.div
              animate={
                assistantState === "listening"
                  ? { scale: [1, 1.08, 1], rotate: [0, 5, -5, 0] }
                  : assistantState === "thinking"
                  ? { scale: [1, 0.92, 1.05, 1], rotate: [0, 180, 360] }
                  : assistantState === "speaking"
                  ? { scale: [1, 1.15, 0.98, 1.1, 1] }
                  : { scale: 1 }
              }
              transition={{ repeat: Infinity, duration: assistantState === "thinking" ? 2 : 1.5, ease: "easeInOut" }}
              className={`w-40 h-40 sm:w-48 sm:h-48 rounded-full border-2 shadow-2xl flex items-center justify-center relative overflow-hidden transition-colors duration-500 ${
                assistantState === "listening"
                  ? "bg-linear-to-tr from-emerald-600 via-teal-500 to-cyan-400 border-emerald-300"
                  : assistantState === "thinking"
                  ? "bg-linear-to-tr from-indigo-700 via-purple-600 to-pink-500 border-purple-300"
                  : assistantState === "speaking"
                  ? "bg-linear-to-tr from-blue-600 via-indigo-500 to-cyan-300 border-cyan-200"
                  : "bg-slate-800 border-slate-700"
              }`}
            >
              {/* Dynamic Sound Wave Motion Lines */}
              <div className="flex items-center justify-center gap-1.5 h-16 w-full px-6 z-10">
                {[0.4, 0.8, 1.0, 0.6, 0.9, 0.3, 0.7, 1.0, 0.5, 0.8].map((h, idx) => (
                  <motion.div
                    key={idx}
                    animate={{
                      height:
                        assistantState === "listening"
                          ? [`${h * 20}px`, `${h * 50}px`, `${h * 20}px`]
                          : assistantState === "speaking"
                          ? [`${h * 30}px`, `${h * 60}px`, `${h * 15}px`]
                          : "8px",
                    }}
                    transition={{ repeat: Infinity, duration: 0.4 + idx * 0.1, ease: "easeInOut" }}
                    className="w-1.5 bg-white rounded-full shadow-xs"
                  />
                ))}
              </div>
            </motion.div>
          </div>

          {/* Assistant State Status Text & Live Transcript */}
          <div className="space-y-3 px-4 w-full">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-xs font-bold uppercase tracking-wider">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  assistantState === "listening"
                    ? "bg-emerald-400 animate-ping"
                    : assistantState === "thinking"
                    ? "bg-purple-400 animate-spin"
                    : assistantState === "speaking"
                    ? "bg-cyan-400 animate-pulse"
                    : "bg-amber-400"
                }`}
              />
              <span>
                {assistantState === "listening" && "Listening to you... Speak freely"}
                {assistantState === "thinking" && "ZenithGPT is formulating an explanation..."}
                {assistantState === "speaking" && "Zenith AI Speaking..."}
                {assistantState === "paused" && "Hands-Free Voice Mode Paused"}
                {assistantState === "idle" && "Ready • Tap Mic to Speak"}
              </span>
            </div>

            {/* Live Real-time Spoken Transcript Display */}
            {liveTranscript && (
              <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl max-w-xl mx-auto backdrop-blur-md animate-fadeIn">
                <p className="text-xs text-slate-400 font-mono mb-1 text-left">Your Voice Query:</p>
                <p className="text-sm font-semibold text-emerald-300 text-left leading-relaxed">
                  "{liveTranscript}"
                </p>
              </div>
            )}

            {/* Last AI Response Spoken Preview */}
            {assistantState === "speaking" && lastAiResponse && (
              <div className="p-4 bg-indigo-950/60 border border-indigo-500/30 rounded-2xl max-w-xl mx-auto backdrop-blur-md animate-fadeIn">
                <p className="text-xs text-indigo-300 font-mono mb-1 text-left">AI Tutor Explanation:</p>
                <p className="text-xs text-slate-200 text-left line-clamp-3 leading-relaxed">
                  {lastAiResponse}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="flex items-center justify-center gap-4 sm:gap-6 z-10 pb-4 max-w-xl mx-auto w-full">
          {/* Mute Mic Toggle */}
          <button
            onClick={() => {
              setIsMuted(!isMuted);
              if (!isMuted) stopListening();
            }}
            className={`p-4 rounded-full border transition-all cursor-pointer ${
              isMuted
                ? "bg-rose-600 border-rose-500 text-white shadow-lg"
                : "bg-white/10 border-white/20 text-slate-200 hover:bg-white/20"
            }`}
            title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </button>

          {/* Primary Pause / Resume Circle */}
          <button
            onClick={togglePause}
            className={`p-6 rounded-full border-2 transition-all cursor-pointer shadow-xl ${
              assistantState === "listening" || assistantState === "speaking"
                ? "bg-linear-to-tr from-indigo-600 to-purple-600 border-indigo-300 text-white scale-105"
                : "bg-emerald-600 border-emerald-400 text-white hover:scale-105"
            }`}
            title="Pause / Resume Voice Assistant"
          >
            {assistantState === "listening" || assistantState === "speaking" ? (
              <Pause className="h-8 w-8" />
            ) : (
              <Play className="h-8 w-8 ml-0.5" />
            )}
          </button>

          {/* Stop AI Speech Button */}
          <button
            onClick={() => {
              stopAnySpeaking();
              setAssistantState("listening");
              startListening();
            }}
            className="p-4 rounded-full bg-white/10 border border-white/20 text-slate-200 hover:bg-white/20 transition-all cursor-pointer"
            title="Stop AI Speaking & Start Listening"
          >
            <VolumeX className="h-6 w-6" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
