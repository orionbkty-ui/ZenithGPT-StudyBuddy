import { safeApiFetch } from "./apiClient";

/**
 * Utility to handle Text-to-Speech (TTS) inside ZenithGPT.
 * Supports premium server-side Gemini TTS and high-compatibility browser Speech Synthesis.
 */

// Mapping of language display name to SpeechSynthesis locale codes (for fallback)
const BROWSER_LANG_MAP: Record<string, string> = {
  "Neutral Indian English": "en-IN",
  "Hindi (हिन्दी)": "hi-IN",
  "Assamese (অসমীয়া)": "as-IN",
  "Bengali (বাংলা)": "bn-IN",
  "Marathi (मराठी)": "mr-IN",
  "Gujarati (ગુજરાતી)": "gu-IN",
  "Punjabi (ਪੰਜਾਬੀ)": "pa-IN",
  "Tamil (தமிழ்)": "ta-IN",
  "Telugu (తెలుగు)": "te-IN",
  "Kannada (ಕನ್ನಡ)": "kn-IN",
  "Malayalam (മലയാളം)": "ml-IN",
  "Odia (ଓଡ଼ିଆ)": "or-IN",
  "Urdu (اردو)": "ur-IN",
};

let currentAudio: HTMLAudioElement | null = null;

export function stopAnySpeaking(): void {
  // Stop backend audio player
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  // Stop browser voice synthesizer
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Speaks text using Gemini API (WAV stream) or falls back to Web Speech Synthesis.
 */
export async function speakText(
  text: string,
  languageName: string = "Neutral Indian English",
  voiceName: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon" = "Zephyr",
  forceBrowser: boolean = false
): Promise<{ success: boolean; mode: "gemini" | "browser" | "error" }> {
  stopAnySpeaking();

  if (!text) return { success: false, mode: "error" };

  // Try server-side Gemini TTS first if not forced to browser
  if (!forceBrowser) {
    try {
      const data = await safeApiFetch<{ audioContent?: string }>("/api/tts", {
        method: "POST",
        body: JSON.stringify({ text, voice: voiceName }),
      }, { maxRetries: 1 });

      if (data && data.audioContent) {
        const binary = atob(data.audioContent);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: "audio/wav" });
        const audioUrl = URL.createObjectURL(blob);

        const audio = new Audio(audioUrl);
        currentAudio = audio;
        await audio.play();
        return { success: true, mode: "gemini" };
      }
    } catch (e) {
      console.warn("Gemini TTS failed, falling back to browser SpeechSynthesis:", e);
    }
  }

  // Fallback to browser Speech Synthesis (Web Speech API)
  if (typeof window !== "undefined" && window.speechSynthesis) {
    return new Promise((resolve) => {
      // Clean up text of markdown markers to ensure smooth speech
      const cleanedText = text
        .replace(/[*#_`[\]]/g, "")
        .replace(/\(https?:\/\/[^\s)]+\)/g, "") // remove URLs
        .substring(0, 500); // safety length limit

      const utterance = new SpeechSynthesisUtterance(cleanedText);
      
      // Determine the locale code
      const locale = BROWSER_LANG_MAP[languageName] || "en-IN";
      utterance.lang = locale;
      
      // Find a matching voice for Indian English / target locale if possible
      const voices = window.speechSynthesis.getVoices();
      const match = voices.find((v) => v.lang.startsWith(locale) || v.lang.includes(locale.split("-")[0]));
      if (match) {
        utterance.voice = match;
      }
      
      utterance.rate = 0.95; // Slightly slower, encouraging accessibility
      utterance.pitch = 1.0;

      utterance.onend = () => {
        resolve({ success: true, mode: "browser" });
      };

      utterance.onerror = (err) => {
        console.error("Browser TTS Error:", err);
        resolve({ success: false, mode: "error" });
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  return { success: false, mode: "error" };
}
