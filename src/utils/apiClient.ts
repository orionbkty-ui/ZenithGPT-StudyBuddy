/**
 * Production-Ready Safe API Client & Client Fallback for ZenithGPT AI Tutor
 * 
 * Features:
 * - Specific, diagnostic error messages (no generic connection masking)
 * - Automatic exponential backoff retries & request timeouts
 * - Detailed developer console logging system
 * - Request payload validation (prompts, images, size limits)
 * - Network status detection (navigator.onLine)
 * - Automatic Client-Side Gemini Fallback via @google/genai SDK when backend server is offline/static hosted
 */

import { GoogleGenAI, Type } from "@google/genai";

export interface ApiFetchOptions extends RequestInit {
  timeoutMs?: number;
}

export interface RetryOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  backoffFactor?: number;
}

// Developer Logging Helper
export function logDeveloperDiagnostic(logData: {
  endpoint: string;
  durationMs: number;
  statusCode: number | string;
  modelUsed?: string;
  attempt: number;
  networkError?: string;
  rateLimited?: boolean;
  success: boolean;
  payloadExcerpt?: string;
}) {
  const isDev = (import.meta as any).env?.DEV || (typeof window !== "undefined" && window.localStorage?.getItem("zenith_dev_mode") === "true");
  if (isDev || !logData.success) {
    const badge = logData.success ? "%c[ZenithGPT API SUCCESS]" : "%c[ZenithGPT API DIAGNOSTIC]";
    const style = logData.success ? "color: #10B981; font-weight: bold;" : "color: #EF4444; font-weight: bold;";
    
    console.groupCollapsed(`${badge} ${logData.endpoint} (Attempt ${logData.attempt})`, style);
    console.log("⏱️ Duration:", `${logData.durationMs}ms`);
    console.log("📊 Status Code:", logData.statusCode);
    console.log("🤖 Model / Mode:", logData.modelUsed || "Auto-Failover Chain");
    if (logData.rateLimited) console.warn("⚠️ Rate Limited (429)");
    if (logData.networkError) console.error("❌ Diagnostic Error:", logData.networkError);
    if (logData.payloadExcerpt) console.log("🔍 Payload Excerpt:", logData.payloadExcerpt);
    console.groupEnd();
  }
}

// Request Payload Validation Helper
export function validateRequestPayload(prompt?: string, maxChars = 15000): { isValid: boolean; error?: string; cleanPrompt: string } {
  if (typeof window !== "undefined" && navigator.onLine === false) {
    return {
      isValid: false,
      error: "Internet connection unavailable. Please check your network and try again.",
      cleanPrompt: "",
    };
  }

  if (!prompt || !prompt.trim()) {
    return {
      isValid: false,
      error: "Prompt cannot be empty. Please enter a question or study topic.",
      cleanPrompt: "",
    };
  }

  const clean = prompt.trim();
  if (clean.length > maxChars) {
    return {
      isValid: false,
      error: `Prompt exceeds maximum length (${clean.length}/${maxChars} characters). Please shorten your input.`,
      cleanPrompt: clean.slice(0, maxChars),
    };
  }

  return { isValid: true, cleanPrompt: clean };
}

// Helper to get client-side Gemini API key securely
function getClientGeminiApiKey(): string {
  if (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_GEMINI_API_KEY) {
    return (import.meta as any).env.VITE_GEMINI_API_KEY;
  }
  if (typeof process !== "undefined" && process.env?.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }
  if (typeof window !== "undefined" && (window as any).GEMINI_API_KEY) {
    return (window as any).GEMINI_API_KEY;
  }
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("zenith_gemini_api_key");
    if (saved) return saved;
  }
  return "";
}

// Client-Side Gemini Fallback Engine (Runs when backend /api is unreachable or static Netlify hosting without backend)
async function executeClientGeminiFallback<T>(url: string, bodyJson: any): Promise<T> {
  const apiKey = getClientGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      "Gemini API key is missing. Please configure GEMINI_API_KEY in your environment variables or AI Studio Secrets."
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelName = "gemini-3.6-flash";

  console.log(`[ZenithGPT Client Fallback] Executing ${url} client-side via model [${modelName}]...`);

  const endpoint = url.replace(/.*\/api\//, "");

  if (endpoint === "chat") {
    const { message, history, subject, grade, language } = bodyJson;
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const systemInstruction = `You are ZenithGPT, a world-class AI educational assistant, master tutor, and research companion. Deliver accurate, structured, step-by-step responses tailored to Subject: ${subject || "General"}, Grade: ${grade || "Middle School"}, Language: ${language || "English"}.`;

    const chat = ai.chats.create({
      model: modelName,
      config: { systemInstruction, temperature: 0.7 },
      history: formattedHistory,
    });

    const response = await chat.sendMessage({ message });
    return { response: response.text || "I am ready to help you learn!" } as T;
  }

  if (endpoint === "check-intent") {
    const { text, subject, grade, language } = bodyJson;
    if (!text || !text.trim()) {
      return { hasMistakes: false, correctedText: text || "", isAmbiguous: false } as T;
    }

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: `Analyze query for typos/ambiguity: "${text}" [Subject: ${subject}, Grade: ${grade}, Lang: ${language}]`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hasMistakes: { type: Type.BOOLEAN },
              correctedText: { type: Type.STRING },
              suggestionPrompt: { type: Type.STRING },
              isAmbiguous: { type: Type.BOOLEAN },
              clarificationQuestion: { type: Type.STRING },
            },
            required: ["hasMistakes", "correctedText", "isAmbiguous"],
          },
        },
      });
      return JSON.parse(response.text || "{}") as T;
    } catch {
      return { hasMistakes: false, correctedText: text, isAmbiguous: false } as T;
    }
  }

  if (endpoint === "simplify") {
    const { paragraph, grade } = bodyJson;
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Simplify this paragraph for grade '${grade || "Grade 6-8"}': "${paragraph}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            simplifiedText: { type: Type.STRING },
            coreConcept: { type: Type.STRING },
            technicalTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { term: { type: Type.STRING }, definition: { type: Type.STRING } },
                required: ["term", "definition"],
              },
            },
            everydayExamples: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["simplifiedText", "coreConcept", "technicalTerms", "everydayExamples", "keyTakeaways"],
        },
      },
    });
    return JSON.parse(response.text || "{}") as T;
  }

  if (endpoint === "translate") {
    const { text, targetLanguage } = bodyJson;
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Translate to '${targetLanguage}': "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translatedText: { type: Type.STRING },
            academicTermsMap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  translated: { type: Type.STRING },
                  definition: { type: Type.STRING },
                },
                required: ["original", "translated", "definition"],
              },
            },
          },
          required: ["translatedText", "academicTermsMap"],
        },
      },
    });
    return JSON.parse(response.text || "{}") as T;
  }

  if (endpoint === "generate-image") {
    const { prompt: rawPrompt, subject, grade } = bodyJson;
    const apiKey = getClientGeminiApiKey();
    if (!apiKey) {
      throw new Error("Gemini API key is required for image generation.");
    }
    const ai = new GoogleGenAI({ apiKey });
    
    // Attempt Gemini Image generation
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: { parts: [{ text: rawPrompt }] },
        config: { imageConfig: { aspectRatio: "1:1" } }
      });
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            return { imageUrl: `data:image/png;base64,${part.inlineData.data}`, fallback: false } as T;
          }
        }
      }
    } catch (e) {
      console.warn("Client fallback image model failed, trying SVG vector generation...", e);
    }

    // Attempt client-side SVG diagram generation via gemini-3.6-flash
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `You are an expert scientific illustrator and senior SVG designer. Create a complete, highly detailed, beautifully styled vector SVG diagram representing: "${rawPrompt}" (${subject || "Science"}, ${grade || "Class 10"}).
      Design Guidelines:
      1. Use viewBox="0 0 800 600".
      2. Draw accurate shapes, curves, clear labels, flow arrows, cross-sections, and annotations for key scientific components.
      3. Use a clean off-white background (fill="#FAFBFD") with professional textbook typography and vibrant academic colors.
      4. Return ONLY valid SVG XML code inside <svg>...</svg> without markdown formatting or preamble text.`
    });

    const rawText = response.text || "";
    const svgMatch = rawText.match(/<svg[\s\S]*?<\/svg>/i);
    if (svgMatch && svgMatch[0].length > 200 && !/ZenithGPT Academic Visual|Placeholder/i.test(svgMatch[0])) {
      let svgCode = svgMatch[0].trim();
      if (!svgCode.includes("xmlns=")) {
        svgCode = svgCode.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const base64Svg = btoa(unescape(encodeURIComponent(svgCode)));
      return { imageUrl: `data:image/svg+xml;base64,${base64Svg}`, fallback: true } as T;
    }

    throw new Error("Unable to generate valid educational diagram for this prompt. Please check your network and try again.");
  }

  if (endpoint === "health") {
    return { status: "ok", apiConfigured: true, mode: "client-fallback" } as T;
  }

  throw new Error(`Endpoint /api/${endpoint} is not supported in client fallback mode.`);
}

export async function safeApiFetch<T = any>(
  url: string,
  options: ApiFetchOptions = {},
  retryOptions: RetryOptions = {}
): Promise<T> {
  // Check browser network status first
  if (typeof window !== "undefined" && navigator.onLine === false) {
    throw new Error("Internet connection unavailable. Please check your network and try again.");
  }

  const maxRetries = retryOptions.maxRetries ?? 3;
  const initialDelayMs = retryOptions.initialDelayMs ?? 1000;
  const backoffFactor = retryOptions.backoffFactor ?? 2;
  const timeoutMs = options.timeoutMs ?? 30000;

  let attempt = 0;
  let lastError: Error | null = null;
  const startTime = Date.now();

  let bodyJson: any = null;
  if (options.body && typeof options.body === "string") {
    try {
      bodyJson = JSON.parse(options.body);
    } catch {
      bodyJson = null;
    }
  }

  while (attempt < maxRetries) {
    attempt++;
    const requestStart = Date.now();

    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeoutMs);

      const requestHeaders: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(options.headers as Record<string, string> || {}),
      };

      const response = await fetch(url, {
        ...options,
        headers: requestHeaders,
        signal: controller.signal,
      });

      clearTimeout(id);

      const durationMs = Date.now() - requestStart;
      const contentType = response.headers.get("content-type") || "";
      const status = response.status;

      const responseText = await response.text();

      // Check if response is HTML or SPA fallback page (e.g. Netlify index.html served for /api/*)
      const trimmedText = responseText.trim().toLowerCase();
      const isHtml =
        contentType.includes("text/html") ||
        trimmedText.startsWith("<!doctype") ||
        trimmedText.startsWith("<html") ||
        trimmedText.startsWith("<head");

      if (isHtml || status === 404) {
        logDeveloperDiagnostic({
          endpoint: url,
          durationMs,
          statusCode: status,
          attempt,
          networkError: `Server returned HTML or 404 instead of JSON API response (${contentType})`,
          success: false,
          payloadExcerpt: responseText.slice(0, 150),
        });

        // Trigger Client-Side Gemini Fallback if available
        if (bodyJson) {
          try {
            const fallbackResult = await executeClientGeminiFallback<T>(url, bodyJson);
            logDeveloperDiagnostic({
              endpoint: url,
              durationMs: Date.now() - startTime,
              statusCode: "200 (Client Fallback)",
              attempt,
              success: true,
            });
            return fallbackResult;
          } catch (fallbackErr: any) {
            throw new Error(fallbackErr.message || "Backend service is unreachable and client API key is missing.");
          }
        }

        throw new Error(`The requested AI endpoint (${url}) was not found on the server.`);
      }

      // Verify valid JSON response
      let data: any;
      try {
        data = JSON.parse(responseText);
      } catch (jsonErr) {
        if (attempt < maxRetries) {
          const delay = initialDelayMs * Math.pow(backoffFactor, attempt - 1);
          await new Promise((res) => setTimeout(res, delay));
          continue;
        }

        throw new Error("Invalid response format received from AI service. Please try again.");
      }

      // Handle HTTP Error status codes
      if (!response.ok) {
        const serverError = data?.error || data?.message;
        const isRateLimit = status === 429;

        logDeveloperDiagnostic({
          endpoint: url,
          durationMs,
          statusCode: status,
          attempt,
          rateLimited: isRateLimit,
          networkError: serverError || `HTTP ${status}`,
          success: false,
        });

        let friendlyMessage = "ZenithGPT is temporarily unavailable. Please try again in a few moments.";

        if (serverError && typeof serverError === "string") {
          friendlyMessage = serverError;
        } else if (status === 400) {
          friendlyMessage = "The request could not be processed. Please check your prompt and try again.";
        } else if (status === 401 || status === 403) {
          friendlyMessage = "Gemini API key is invalid or unauthorized. Please verify your environment configuration.";
        } else if (status === 429) {
          friendlyMessage = "Gemini API rate limit or quota exceeded. Please wait a moment and try again.";
        } else if (status >= 500) {
          friendlyMessage = "ZenithGPT AI model is currently busy. Automatic retry is reconnecting.";
        }

        // Retry on server-side errors (5xx) or rate limits (429)
        if ((status >= 500 || status === 429) && attempt < maxRetries) {
          const delay = initialDelayMs * Math.pow(backoffFactor, attempt - 1);
          await new Promise((res) => setTimeout(res, delay));
          continue;
        }

        throw new Error(friendlyMessage);
      }

      // Check if backend returned success: false
      if (data && data.success === false && data.error) {
        throw new Error(data.error);
      }

      logDeveloperDiagnostic({
        endpoint: url,
        durationMs,
        statusCode: status,
        attempt,
        success: true,
      });

      return data as T;
    } catch (err: any) {
      lastError = err;

      // Retry on network errors or timeouts
      if (
        attempt < maxRetries &&
        (err.name === "AbortError" ||
          err.message?.includes("fetch") ||
          err.message?.includes("network") ||
          err.message?.includes("Failed to fetch"))
      ) {
        const delay = initialDelayMs * Math.pow(backoffFactor, attempt - 1);
        await new Promise((res) => setTimeout(res, delay));
        continue;
      }

      // Attempt client fallback on network disconnects if body exists
      if (bodyJson) {
        try {
          const fallbackResult = await executeClientGeminiFallback<T>(url, bodyJson);
          return fallbackResult;
        } catch (fallbackErr: any) {
          // preserve specific error message
          if (fallbackErr.message && !fallbackErr.message.includes("unreachable")) {
            throw fallbackErr;
          }
        }
      }

      let msg = err?.message || "An unexpected network error occurred.";
      if (err.name === "AbortError") {
        msg = "The AI request timed out after 30 seconds. Please try again.";
      }
      throw new Error(msg);
    }
  }

  throw lastError || new Error("Unable to connect to ZenithGPT AI service. Please check your network and API key.");
}
