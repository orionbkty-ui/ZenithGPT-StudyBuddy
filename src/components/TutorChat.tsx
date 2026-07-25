import React, { useState, useRef, useEffect } from "react";
import { 
  Send, Volume2, Sparkles, User, HelpCircle, Loader2, ArrowRight, 
  Mic, MicOff, Plus, Trash2, Maximize2, ChevronLeft, ChevronRight, 
  Download, Edit, X, Palette, Image, History, Menu, Pin, Archive, Search, Settings,
  LogOut, Users, BookMarked, BookOpen, Award, Gamepad2, Globe, Copy, RotateCcw,
  Heart, Share2, Paperclip, Sliders, Wand2, Layers, Ratio, FileText, Smile, Check, ExternalLink, RefreshCw, ZoomIn
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, SubjectType, GradeLevelType, LanguageType, UserProfile } from "../types";
import { speakText, stopAnySpeaking } from "../utils/audio";
import { triggerMathRenderer } from "../utils/mathRenderer";
import { VoiceAssistantOverlay } from "./VoiceAssistantOverlay";
import { EducationalResponseRenderer } from "./EducationalResponseRenderer";
import { safeApiFetch } from "../utils/apiClient";

const QUICK_PROMPT_SUGGESTIONS = [
  "Photosynthesis Process",
  "Human Heart Diagram",
  "Bar Magnet",
  "Cell Structure",
  "Electric Circuit",
  "Trigonometry Graph",
  "Water Cycle",
  "Periodic Table",
  "Solar System",
  "DNA Structure",
  "Coordinate Graph",
  "Venn Diagram"
];

const IMAGE_STYLES = [
  "Educational Diagram",
  "Textbook Illustration",
  "Scientific Illustration",
  "Laboratory Experiment",
  "Flowchart",
  "Infographic",
  "Mind Map",
  "Mathematical Graph",
  "Realistic",
  "3D Educational Render",
  "Chalkboard Style",
  "Cartoon for Kids"
];

const ASPECT_RATIOS = [
  { label: "Square (1:1)", value: "1:1" },
  { label: "Landscape (16:9)", value: "16:9" },
  { label: "Portrait (9:16)", value: "9:16" },
  { label: "A4 Page (3:4)", value: "3:4" },
  { label: "A3 Poster (4:3)", value: "4:3" }
];

const GRADE_LEVEL_OPTIONS: string[] = [
  "Grades 1–3",
  "Grades 4–5",
  "Grades 6–8",
  "Grades 9–10",
  "Grades 11–12",
  "Undergraduate",
  "Graduate",
  "Adult Learner"
];

const SUBJECT_OPTIONS: string[] = [
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "Geography",
  "History",
  "Computer Science",
  "English Language",
  "Environmental Science",
  "Economics",
  "Political Science"
];

const QUALITY_OPTIONS = ["Standard", "High", "Ultra HD"];

interface TutorChatProps {
  subject: SubjectType;
  grade: GradeLevelType;
  language: LanguageType;
  voicePreset: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
  forceBrowserTTS: boolean;
  currentUser?: UserProfile | null;
  onMenuTabSelect?: (tab: string | null) => void;
  initialQuery?: string;
  onClearInitialQuery?: () => void;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  subject: SubjectType;
  grade: GradeLevelType;
  language: LanguageType;
  timestamp: string;
  createdAt?: number;
  pinned?: boolean;
  archived?: boolean;
}

interface GeneratedImage {
  id: string;
  prompt: string;
  url: string;
  timestamp: string;
  sessionId: string;
}

const STARTER_PROMPTS = [
  { text: "Explain Quantum Physics to me simply", subject: "Physics" as SubjectType },
  { text: "How does the water cycle work in nature?", subject: "Environmental Science" as SubjectType },
  { text: "What was the cause of the French Revolution?", subject: "History" as SubjectType },
  { text: "Explain Newton's laws of motion with examples", subject: "Physics" as SubjectType },
];

const WELCOME_CONTENT = `Hello! I'm **ZenithGPT**, your multilingual AI Study Buddy. 🌟 I'm here to make learning easy, engaging, and inclusive. 

I can:
* Simplify complex academic lessons.
* Personalize answers to your exact class/grade level.
* Translate study material into 12 Indian regional languages.
* Generate assessments and mock quizzes.
* Generate visual diagrams and scientific illustrations (Click 🎨 Diagram).
* Read any explanation aloud to support visually impaired or auditory learners.

How can I help you learn today? Feel free to ask any question or click a starter card below!`;

export const TutorChat: React.FC<TutorChatProps> = ({
  subject,
  grade,
  language,
  voicePreset,
  forceBrowserTTS,
  currentUser,
  onMenuTabSelect,
  initialQuery,
  onClearInitialQuery,
}) => {
  // --- STATE PERSISTENCE ENGINE ---
  
  // 1. Chat Sessions State
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("zenith_chat_sessions");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error("Failed to parse saved chat sessions", e);
      }
    }
    // Default initial session
    const defaultSession: ChatSession = {
      id: "session-default",
      title: "Introduction",
      messages: [
        {
          id: "welcome",
          role: "model",
          content: WELCOME_CONTENT,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ],
      subject,
      grade,
      language,
      timestamp: new Date().toLocaleDateString(),
      createdAt: Date.now(),
      pinned: false,
      archived: false,
    };
    return [defaultSession];
  });

  // 2. Current Session ID
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    const savedId = localStorage.getItem("zenith_active_session_id");
    if (savedId && savedId !== "undefined") return savedId;
    return "session-default";
  });

  // 3. Generated Images Gallery State
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>(() => {
    const saved = localStorage.getItem("zenith_generated_images");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        console.error("Failed to parse saved generated images", e);
      }
    }
    return [];
  });

  // 4. UI Control States
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  
  // Sidebar Toggles
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [sidebarTab, setSidebarTab] = useState<"sessions" | "images">("sessions");
  const [searchQuery, setSearchQuery] = useState("");
  const [showArchivedOnly, setShowArchivedOnly] = useState(false);
  
  // Image Generation States
  const [activeMode, setActiveMode] = useState<"chat" | "image">("chat");
  const [isImagePanelOpen, setIsImagePanelOpen] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageStyle, setImageStyle] = useState<string>("Educational Diagram");
  const [imageAspectRatio, setImageAspectRatio] = useState<string>("1:1");
  const [imageSubject, setImageSubject] = useState<SubjectType>(subject);
  const [imageGrade, setImageGrade] = useState<GradeLevelType>(grade);
  const [imageQuality, setImageQuality] = useState<string>("High");
  const [imageProgress, setImageProgress] = useState<number>(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<GeneratedImage | null>(null);

  const [favoriteImageIds, setFavoriteImageIds] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("zenith_favorite_image_ids");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return new Set(parsed);
      } catch (e) {
        console.error(e);
      }
    }
    return new Set();
  });
  const [attachedFiles, setAttachedFiles] = useState<Array<{ name: string; type: string; url: string }>>([]);
  const [showMoreTools, setShowMoreTools] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imagePromptTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Drawer Toggles for Chat-First Layout
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [galleryDrawerOpen, setGalleryDrawerOpen] = useState(false);

  // --- SPELL CHECK & INTENT CONFIRMATION STATES ---
  const [isCheckingIntent, setIsCheckingIntent] = useState(false);
  const [activeCheckResult, setActiveCheckResult] = useState<{
    hasMistakes: boolean;
    correctedText: string;
    suggestionPrompt?: string;
    isAmbiguous: boolean;
    clarificationQuestion?: string;
  } | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    type: "chat" | "image";
    text: string;
  } | null>(null);
  const [clarificationInput, setClarificationInput] = useState("");

  // Session title renaming states
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitleText, setEditingTitleText] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollChatToBottom = (smooth = true) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
    }
  };

  // Ensure currentSessionId points to a valid session
  useEffect(() => {
    if (sessions.length > 0) {
      const exists = sessions.some(s => s.id === currentSessionId);
      if (!exists) {
        setCurrentSessionId(sessions[0].id);
      }
    }
  }, [sessions, currentSessionId]);

  // Derive current session messages
  const activeSession = sessions.find(s => s.id === currentSessionId) || sessions[0] || {
    id: "session-default",
    title: "Introduction",
    messages: [],
    subject,
    grade,
    language,
    timestamp: ""
  };
  const messages = activeSession.messages;

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("zenith_chat_sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("zenith_active_session_id", currentSessionId);
  }, [currentSessionId]);

  useEffect(() => {
    localStorage.setItem("zenith_generated_images", JSON.stringify(generatedImages));
  }, [generatedImages]);

  // Backfill createdAt, pinned, archived on mount for backward-compatibility
  useEffect(() => {
    let updated = false;
    const newSessions = sessions.map(s => {
      let isChanged = false;
      let createdAtVal = s.createdAt;
      if (!createdAtVal) {
        const parsed = Date.parse(s.timestamp);
        createdAtVal = isNaN(parsed) ? Date.now() : parsed;
        isChanged = true;
      }
      let pinnedVal = s.pinned;
      if (pinnedVal === undefined) {
        pinnedVal = false;
        isChanged = true;
      }
      let archivedVal = s.archived;
      if (archivedVal === undefined) {
        archivedVal = false;
        isChanged = true;
      }
      if (isChanged) {
        updated = true;
        return {
          ...s,
          createdAt: createdAtVal,
          pinned: pinnedVal,
          archived: archivedVal
        };
      }
      return s;
    });
    if (updated) {
      setSessions(newSessions);
    }
  }, []);

  // Keep active session parameters updated from the header preferences
  useEffect(() => {
    setSessions(prevSessions => 
      prevSessions.map(s => {
        if (s.id === currentSessionId) {
          return {
            ...s,
            subject,
            grade,
            language
          };
        }
        return s;
      })
    );
  }, [subject, grade, language, currentSessionId]);

  // Auto Scroll container directly (prevents whole page from scrolling or jumping)
  useEffect(() => {
    scrollChatToBottom(true);
    triggerMathRenderer();
  }, [messages]);

  // Handle initialQuery forward from dashboard quick inputs
  useEffect(() => {
    if (initialQuery) {
      handleSend(initialQuery);
      if (onClearInitialQuery) {
        onClearInitialQuery();
      }
    }
  }, [initialQuery]);

  // Cleanup speak on unmount
  useEffect(() => {
    return () => {
      stopAnySpeaking();
    };
  }, []);

  // Helper to update active session messages
  const setMessagesForActiveSession = (
    newMessages: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])
  ) => {
    setSessions(prevSessions => {
      return prevSessions.map(s => {
        if (s.id === currentSessionId) {
          const resolvedMessages = typeof newMessages === "function" ? newMessages(s.messages) : newMessages;
          
          // Auto rename title if it's default
          let newTitle = s.title;
          if (s.title === "Introduction" || s.title === "New Chat") {
            const firstUserMsg = resolvedMessages.find(m => m.role === "user");
            if (firstUserMsg) {
              const cleanedText = firstUserMsg.content.replace(/[*#_`[\]]/g, "");
              newTitle = cleanedText.substring(0, 25) + (cleanedText.length > 25 ? "..." : "");
            }
          }

          return {
            ...s,
            title: newTitle,
            messages: resolvedMessages,
            timestamp: new Date().toLocaleDateString()
          };
        }
        return s;
      });
    });
  };

  // Create New Session
  const handleNewChat = () => {
    try {
      const newId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const welcomeMsg: ChatMessage = {
        id: `welcome-${Date.now()}`,
        role: "model",
        content: `Hello! I'm ZenithGPT, your AI Tutor. How can I help you learn today? 📚

Focus: **${subject}** | Level: **${grade}** | Language: **${language}**

Ask me a question or click a suggested prompt to begin!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const newSession: ChatSession = {
        id: newId,
        title: "New Chat",
        messages: [welcomeMsg],
        subject,
        grade,
        language,
        timestamp: new Date().toLocaleDateString(),
        createdAt: Date.now(),
        pinned: false,
        archived: false,
      };

      setSessions(prev => [newSession, ...prev]);
      setCurrentSessionId(newId);
      setInput("");
      setSearchQuery("");
      setActiveCheckResult(null);
      setPendingAction(null);
      setHistoryDrawerOpen(false);
      setGalleryDrawerOpen(false);

      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }

      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
        scrollChatToBottom(false);
      }, 50);
    } catch (error) {
      console.error("Error creating new chat session:", error);
    }
  };

  // Toggle Pinned status
  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => prev.map(s => s.id === id ? { ...s, pinned: !s.pinned } : s));
  };

  // Toggle Archived status
  const handleToggleArchive = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => {
      const updated = prev.map(s => {
        if (s.id === id) {
          return { ...s, archived: !s.archived };
        }
        return s;
      });
      
      // If we archived the active session, switch to the first remaining non-archived session
      if (id === currentSessionId) {
        const remainingActive = updated.filter(s => !s.archived);
        if (remainingActive.length > 0) {
          setCurrentSessionId(remainingActive[0].id);
        } else {
          // If no active sessions are left, auto-create a new one
          const newId = `session-${Date.now()}`;
          const autoNewSession: ChatSession = {
            id: newId,
            title: "New Chat",
            messages: [
              {
                id: `welcome-${Date.now()}`,
                role: "model",
                content: WELCOME_CONTENT,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              }
            ],
            subject,
            grade,
            language,
            timestamp: new Date().toLocaleDateString(),
            createdAt: Date.now(),
            pinned: false,
            archived: false,
          };
          updated.push(autoNewSession);
          setCurrentSessionId(newId);
        }
      }
      return updated;
    });
  };

  // Delete Session
  const handleDeleteSession = (idToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length <= 1) {
      alert("You need to keep at least one active chat session.");
      return;
    }
    const updatedSessions = sessions.filter(s => s.id !== idToDelete);
    setSessions(updatedSessions);
    if (currentSessionId === idToDelete) {
      setCurrentSessionId(updatedSessions[0].id);
    }
  };

  // Session Editing Handlers
  const startEditingSession = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditingTitleText(currentTitle);
  };

  const saveSessionTitle = (id: string) => {
    if (!editingTitleText.trim()) return;
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title: editingTitleText.trim() } : s));
    setEditingSessionId(null);
  };

  // 9. Intelligent Spell Check, Typo Correction & Intent Verification Helper
  const checkPromptIntent = async (text: string): Promise<{
    hasMistakes: boolean;
    correctedText: string;
    suggestionPrompt?: string;
    isAmbiguous: boolean;
    clarificationQuestion?: string;
  } | null> => {
    try {
      return await safeApiFetch("/api/check-intent", {
        method: "POST",
        body: JSON.stringify({
          text,
          subject,
          grade,
          language,
        }),
      }, { maxRetries: 1 });
    } catch (err) {
      console.error("Error checking prompt intent:", err);
      return null;
    }
  };

  // Handle Send Chat Message with pre-screening
  const handleSend = async (textToSend?: string) => {
    const prompt = (textToSend || input).trim();
    if (!prompt) return;

    if (!textToSend) {
      setInput("");
    }

    // Stop any speech
    stopAnySpeaking();

    setIsCheckingIntent(true);
    const checkResult = await checkPromptIntent(prompt);
    setIsCheckingIntent(false);

    if (checkResult && (checkResult.hasMistakes || checkResult.isAmbiguous)) {
      setPendingAction({ type: "chat", text: prompt });
      setActiveCheckResult(checkResult);
      return;
    }

    await handleSendDirect(prompt);
  };

  // Direct send message after verification
  const handleSendDirect = async (prompt: string) => {
    // Detect image generation requests from chat prompt
    const isImageRequest = activeMode === "image" ||
      /^(generate|draw|illustrate|create|show|make|produce)\s+(a|an|the)?\s*(labelled|labeled|detailed|educational|scientific)?\s*(diagram|illustration|picture|image|drawing|sketch|chart|graph|map|flowchart|structure)\b/i.test(prompt) ||
      /\b(labelled diagram|labeled diagram|diagram of|draw the|draw a|illustrate the|illustrate a|generate a diagram|generate an image|generate a picture|bar magnet|photosynthesis|human heart diagram|cell structure diagram)\b/i.test(prompt);

    if (isImageRequest) {
      await handleGenerateImageDirect(prompt);
      return;
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const aiMsgId = `ai-${Date.now()}`;
    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      role: "model",
      content: "",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isThinking: true,
    };

    // Add user message and initial AI message bubble immediately to hold place without shifting
    setMessagesForActiveSession(prev => [...prev, userMsg, initialAiMsg]);
    setIsLoading(true);

    try {
      // Gather context history (last 8 messages in active session)
      const historyContext = messages.map((m) => ({
        role: m.role,
        content: m.content,
      })).slice(-8);

      const data = await safeApiFetch<{ response: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          message: prompt,
          history: historyContext,
          subject,
          grade,
          language,
        }),
      });

      const fullResponse = data.response;

      // Stream text line-by-line / chunk-by-chunk into the message bubble
      let currentLen = 0;
      const chunkSize = 15;
      const streamInterval = setInterval(() => {
        currentLen += chunkSize;
        if (currentLen >= fullResponse.length) {
          currentLen = fullResponse.length;
          clearInterval(streamInterval);
          setIsLoading(false);
        }

        const chunk = fullResponse.slice(0, currentLen);
        setMessagesForActiveSession(prev =>
          prev.map(m => m.id === aiMsgId ? { ...m, content: chunk, isThinking: false } : m)
        );
        scrollChatToBottom(true);
      }, 20);

    } catch (error: any) {
      console.error(error);
      setMessagesForActiveSession(prev =>
        prev.map(m => m.id === aiMsgId ? {
          ...m,
          isThinking: false,
          isError: true,
          failedPrompt: prompt,
          content: `⚠️ ${error.message || "ZenithGPT is temporarily unavailable. Please try again in a moment."}`
        } : m)
      );
      setIsLoading(false);
    }
  };

  // Handle direct message dispatch for Voice Assistant overlay
  const handleSendVoiceMessage = async (voicePrompt: string): Promise<string> => {
    if (!voicePrompt.trim()) return "";

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: voicePrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const aiMsgId = `ai-${Date.now()}`;
    const initialAiMsg: ChatMessage = {
      id: aiMsgId,
      role: "model",
      content: "",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isThinking: true,
    };

    setMessagesForActiveSession(prev => [...prev, userMsg, initialAiMsg]);
    setIsLoading(true);

    try {
      const historyContext = messages.map((m) => ({
        role: m.role,
        content: m.content,
      })).slice(-8);

      const data = await safeApiFetch<{ response: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          message: voicePrompt,
          history: historyContext,
          subject,
          grade,
          language,
        }),
      });

      const fullResponse = data.response;

      setMessagesForActiveSession(prev =>
        prev.map(m => m.id === aiMsgId ? { ...m, content: fullResponse, isThinking: false } : m)
      );
      scrollChatToBottom(true);
      setIsLoading(false);
      return fullResponse;
    } catch (error: any) {
      console.error(error);
      const errText = `I encountered an issue: ${error.message || "Connection failed"}`;
      setMessagesForActiveSession(prev =>
        prev.map(m => m.id === aiMsgId ? { ...m, isThinking: false, content: errText } : m)
      );
      setIsLoading(false);
      return errText;
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleFavoriteImage = (imgId: string) => {
    setFavoriteImageIds(prev => {
      const next = new Set(prev);
      if (next.has(imgId)) {
        next.delete(imgId);
        showToast("Removed from favorites");
      } else {
        next.add(imgId);
        showToast("Added to favorites ❤️");
      }
      localStorage.setItem("zenith_favorite_image_ids", JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const downloadImage = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "zenith_diagram.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Downloading educational illustration...");
  };

  const copyPromptText = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast("Prompt copied to clipboard!");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAttachedFiles(prev => [
            ...prev,
            { name: file.name, type: file.type, url: event.target!.result as string }
          ]);
          showToast(`Attached file: ${file.name}`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleShareImage = (imgUrl: string, promptText: string) => {
    if (navigator.share) {
      navigator.share({
        title: "ZenithGPT Educational Diagram",
        text: `Check out this educational diagram for "${promptText}" generated on ZenithGPT!`,
        url: window.location.href,
      }).catch(() => {
        navigator.clipboard.writeText(`${promptText} - ${window.location.href}`);
        showToast("Link & prompt details copied to clipboard!");
      });
    } else {
      navigator.clipboard.writeText(`${promptText} - ${window.location.href}`);
      showToast("Link & prompt details copied to clipboard!");
    }
  };

  const handleGenerateVariation = (promptText: string) => {
    const variationPrompt = `${promptText}, detailed textbook cross-section diagram with high-contrast annotations`;
    setImagePrompt(variationPrompt);
    setIsImagePanelOpen(true);
    setActiveMode("image");
    handleGenerateImageDirect(variationPrompt);
  };

  const handleEditPromptInPanel = (promptText: string) => {
    setImagePrompt(promptText);
    setIsImagePanelOpen(true);
    setActiveMode("image");
    if (imagePromptTextareaRef.current) imagePromptTextareaRef.current.focus();
    showToast("Loaded prompt into Image Studio for editing");
  };

  // Handle AI Image / Diagram Generation with pre-screening
  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim()) return;

    setShowImageModal(false);
    const promptText = imagePrompt.trim();

    setIsCheckingIntent(true);
    const checkResult = await checkPromptIntent(promptText);
    setIsCheckingIntent(false);

    if (checkResult && (checkResult.hasMistakes || checkResult.isAmbiguous)) {
      setPendingAction({ type: "image", text: promptText });
      setActiveCheckResult(checkResult);
      return;
    }

    await handleGenerateImageDirect(promptText);
  };

  // Direct image generation after verification
  const handleGenerateImageDirect = async (
    promptText: string,
    customOptions?: {
      style?: string;
      aspectRatio?: string;
      subject?: SubjectType;
      grade?: GradeLevelType;
      quality?: string;
    }
  ) => {
    setIsGeneratingImage(true);
    setImageProgress(15);

    const targetStyle = customOptions?.style || imageStyle;
    const targetAspect = customOptions?.aspectRatio || imageAspectRatio;
    const targetSubj = customOptions?.subject || imageSubject;
    const targetGrd = customOptions?.grade || imageGrade;
    const targetQual = customOptions?.quality || imageQuality;

    // Animated progress interval
    const progressInterval = setInterval(() => {
      setImageProgress(prev => (prev >= 90 ? 90 : prev + 12));
    }, 400);

    const userImgMsg: ChatMessage = {
      id: `user-img-${Date.now()}`,
      role: "user",
      content: `Illustrate a ${targetStyle} of: "${promptText}" (${targetSubj}, Grade: ${targetGrd})`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const aiImgMsgId = `ai-img-${Date.now()}`;
    const initialAiImgMsg: ChatMessage = {
      id: aiImgMsgId,
      role: "model",
      content: `ZenithGPT AI Image Studio is generating your educational illustration for "${promptText}" using Gemini 3.1 Flash Image...`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isThinking: true,
      imagePrompt: promptText,
      imageStyle: targetStyle,
      imageSubject: targetSubj,
      imageGrade: targetGrd,
    };

    setMessagesForActiveSession(prev => [...prev, userImgMsg, initialAiImgMsg]);
    scrollChatToBottom(true);

    try {
      const data = await safeApiFetch<{ imageUrl: string; fallback?: boolean }>("/api/generate-image", {
        method: "POST",
        body: JSON.stringify({
          prompt: promptText,
          style: targetStyle,
          aspectRatio: targetAspect,
          subject: targetSubj,
          grade: targetGrd,
          quality: targetQual,
        }),
      });

      clearInterval(progressInterval);
      setImageProgress(100);

      setMessagesForActiveSession(prev =>
        prev.map(m => m.id === aiImgMsgId ? {
          ...m,
          isThinking: false,
          content: `Here is your high-precision educational illustration for **${promptText}** (${targetStyle}, ${targetSubj}):`,
          imageUrl: data.imageUrl,
          imagePrompt: promptText,
          imageStyle: targetStyle,
          imageSubject: targetSubj,
          imageGrade: targetGrd,
        } : m)
      );

      // Save to global gallery
      const newImage: GeneratedImage = {
        id: `img-${Date.now()}`,
        prompt: promptText,
        url: data.imageUrl,
        timestamp: new Date().toLocaleString(),
        sessionId: currentSessionId
      };
      setGeneratedImages(prev => [newImage, ...prev]);
      showToast("Educational illustration generated successfully!");

    } catch (err: any) {
      clearInterval(progressInterval);
      console.error("Image generation error:", err);
      setMessagesForActiveSession(prev =>
        prev.map(m => m.id === aiImgMsgId ? {
          ...m,
          isThinking: false,
          imageUrl: undefined,
          isError: true,
          failedPrompt: promptText,
          imagePrompt: promptText,
          content: `⚠️ **Generation Error**: Unable to generate illustration for "${promptText}". ${err.message || "Please check your network and try again."}`
        } : m)
      );
      showToast("Failed to generate image.");
    } finally {
      setIsGeneratingImage(false);
      setTimeout(() => setImageProgress(0), 1000);
    }
  };

  // Confirmation/Clarification button handlers
  const handleAcceptCorrection = async () => {
    if (!pendingAction || !activeCheckResult) return;
    const correctedText = activeCheckResult.correctedText;
    
    const action = pendingAction;
    setPendingAction(null);
    setActiveCheckResult(null);

    if (action.type === "chat") {
      await handleSendDirect(correctedText);
    } else {
      await handleGenerateImageDirect(correctedText);
    }
  };

  const handleRejectCorrection = async () => {
    if (!pendingAction) return;
    const originalText = pendingAction.text;
    
    const action = pendingAction;
    setPendingAction(null);
    setActiveCheckResult(null);

    if (action.type === "chat") {
      await handleSendDirect(originalText);
    } else {
      await handleGenerateImageDirect(originalText);
    }
  };

  const handleSubmitClarification = async () => {
    if (!pendingAction || !clarificationInput.trim() || !activeCheckResult) return;
    
    const originalText = pendingAction.text;
    const clarificationText = clarificationInput.trim();
    // Maintain a clean, precise combination of original + clarification
    const combinedPrompt = `${originalText} (${clarificationText})`;

    setClarificationInput("");
    const action = pendingAction;
    setPendingAction(null);
    setActiveCheckResult(null);

    if (action.type === "chat") {
      await handleSendDirect(combinedPrompt);
    } else {
      await handleGenerateImageDirect(combinedPrompt);
    }
  };

  // Speak Aloud
  const handleSpeak = async (msgId: string, text: string) => {
    if (speakingMsgId === msgId) {
      stopAnySpeaking();
      setSpeakingMsgId(null);
      return;
    }

    setSpeakingMsgId(msgId);
    try {
      const res = await speakText(text, language, voicePreset, forceBrowserTTS);
      if (!res.success) {
        console.error("Audio generation failed");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSpeakingMsgId(null);
    }
  };

  // Markdown Formatter
  const renderFormattedText = (text: string) => {
    return text.split("\n").map((line, idx) => {
      let formattedLine = line;

      // Handle Bold **text**
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(formattedLine)) !== null) {
        if (match.index > lastIndex) {
          parts.push(formattedLine.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-semibold text-slate-900">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < formattedLine.length) {
        parts.push(formattedLine.substring(lastIndex));
      }

      const content = parts.length > 0 ? parts : formattedLine;

      // Bullet lists
      if (line.trim().startsWith("*") || line.trim().startsWith("-")) {
        const listText = line.replace(/^[\s*-]+/, "");
        return (
          <li key={idx} className="ml-4 list-disc text-slate-700 leading-relaxed my-1">
            {listText.includes("**") ? renderFormattedText(listText) : listText}
          </li>
        );
      }

      // Headings
      if (line.trim().startsWith("###")) {
        return (
          <h4 key={idx} className="text-md font-semibold text-indigo-900 mt-3 mb-1 font-display">
            {line.replace(/^###\s*/, "")}
          </h4>
        );
      }
      if (line.trim().startsWith("##")) {
        return (
          <h3 key={idx} className="text-lg font-bold text-slate-800 mt-4 mb-2 font-display border-b border-indigo-50 pb-1">
            {line.replace(/^##\s*/, "")}
          </h3>
        );
      }
      if (line.trim().startsWith("#")) {
        return (
          <h2 key={idx} className="text-xl font-extrabold text-slate-900 mt-5 mb-3 font-display">
            {line.replace(/^#\s*/, "")}
          </h2>
        );
      }

      if (!line.trim()) {
        return <div key={idx} className="h-2" />;
      }

      return (
        <p key={idx} className="text-slate-700 leading-relaxed my-1 text-sm md:text-base">
          {content}
        </p>
      );
    });
  };

  // Mic recording simulator
  const startVoiceCapture = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      const randomQuestions = [
        "Explain photosynthesis in easy words",
        "Can you give me a quiz on fractions?",
        "Explain Ohm's law with water analogy",
        "Explain standard division",
      ];
      const randomPick = randomQuestions[Math.floor(Math.random() * randomQuestions.length)];
      setInput(randomPick);
    }, 3000);
  };

  const stopVoiceCapture = () => {
    setIsRecording(false);
  };

  // --- CHRONOLOGICAL DATE GROUPING LOGIC ---
  const groupSessionsByDate = (sessionsToGroup: ChatSession[]) => {
    const today: ChatSession[] = [];
    const yesterday: ChatSession[] = [];
    const last7Days: ChatSession[] = [];
    const older: ChatSession[] = [];

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
    const startOf7DaysAgo = startOfToday - 7 * 24 * 60 * 60 * 1000;

    sessionsToGroup.forEach(s => {
      let sessionTime = s.createdAt;
      if (!sessionTime) {
        const parsed = Date.parse(s.timestamp);
        sessionTime = isNaN(parsed) ? Date.now() : parsed;
      }

      if (sessionTime >= startOfToday) {
        today.push(s);
      } else if (sessionTime >= startOfYesterday) {
        yesterday.push(s);
      } else if (sessionTime >= startOf7DaysAgo) {
        last7Days.push(s);
      } else {
        older.push(s);
      }
    });

    return { today, yesterday, last7Days, older };
  };

  // Filter sessions based on search query and archive view toggle
  const filteredSessions = sessions.filter(s => {
    // Archived view toggle
    if (showArchivedOnly) {
      if (!s.archived) return false;
    } else {
      if (s.archived) return false;
    }

    if (!searchQuery.trim()) return true;

    const query = searchQuery.toLowerCase();
    const matchTitle = s.title.toLowerCase().includes(query);
    const matchSubject = s.subject.toLowerCase().includes(query);
    const matchContent = s.messages.some(m => m.content.toLowerCase().includes(query));

    return matchTitle || matchSubject || matchContent;
  });

  const pinnedSessions = filteredSessions.filter(s => s.pinned);
  const recentSessions = filteredSessions.filter(s => !s.pinned);
  const groupedRecent = groupSessionsByDate(recentSessions);

  const renderSessionItem = (s: ChatSession) => {
    const isActive = s.id === currentSessionId;
    const isEditing = s.id === editingSessionId;

    return (
      <div
        key={s.id}
        onClick={() => {
          setCurrentSessionId(s.id);
          setHistoryDrawerOpen(false);
          if (window.innerWidth < 1024) setSidebarOpen(false);
          setTimeout(() => {
            inputRef.current?.focus();
            scrollChatToBottom(true);
          }, 50);
        }}
        className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer border transition-all ${
          isActive
            ? "bg-indigo-50/90 border-indigo-100 text-indigo-900 font-semibold shadow-xs"
            : "bg-white/40 border-slate-100/20 text-slate-600 hover:bg-white hover:border-slate-200 hover:text-slate-800"
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden flex-1">
          <History className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
          {isEditing ? (
            <input
              type="text"
              value={editingTitleText}
              onChange={(e) => setEditingTitleText(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveSessionTitle(s.id);
                if (e.key === "Escape") setEditingSessionId(null);
              }}
              onBlur={() => saveSessionTitle(s.id)}
              className="flex-1 text-xs border border-indigo-200 px-1.5 py-0.5 rounded-md focus:outline-hidden text-slate-800 font-medium"
              autoFocus
            />
          ) : (
            <div className="overflow-hidden">
              <p className="text-xs truncate font-medium pr-1">{s.title}</p>
              <p className="text-[9px] text-slate-400 font-sans mt-0.5">{s.subject} • {s.timestamp}</p>
            </div>
          )}
        </div>

        {/* Hover/Focus Actions */}
        {!isEditing && (
          <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity ml-1 pl-1 bg-slate-50 group-hover:bg-white rounded-md">
            {/* Pin / Unpin */}
            <button
              onClick={(e) => handleTogglePin(s.id, e)}
              className={`p-1 rounded-md transition-colors ${s.pinned ? "text-indigo-600 hover:bg-indigo-100" : "text-slate-400 hover:text-slate-100"}`}
              title={s.pinned ? "Unpin Chat" : "Pin Chat"}
            >
              <Pin className={`h-3 w-3 ${s.pinned ? "fill-current animate-pulse-slow" : ""}`} />
            </button>
            {/* Archive / Unarchive */}
            <button
              onClick={(e) => handleToggleArchive(s.id, e)}
              className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors"
              title={s.archived ? "Unarchive Chat" : "Archive Chat"}
            >
              <Archive className="h-3 w-3" />
            </button>
            {/* Rename */}
            <button
              onClick={(e) => startEditingSession(s.id, s.title, e)}
              className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-md transition-colors"
              title="Rename Chat"
            >
              <Edit className="h-3 w-3" />
            </button>
            {/* Delete */}
            <button
              onClick={(e) => handleDeleteSession(s.id, e)}
              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              title="Delete Chat"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[680px] w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden relative select-none">
      
      {/* 1. TOP COMPACT CONTROL BAR */}
      <div className="p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shrink-0 z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50 rounded-full text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Zenith AI Tutor</span>
          </span>

          {/* Segmented Mode Toggle */}
          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => {
                setActiveMode("chat");
                setIsImagePanelOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeMode === "chat"
                  ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              id="mode-toggle-chat"
            >
              <span>💬 AI Chat</span>
            </button>
            <button
              onClick={() => {
                setActiveMode("image");
                setIsImagePanelOpen(true);
                scrollChatToBottom(true);
                setTimeout(() => imagePromptTextareaRef.current?.focus(), 100);
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeMode === "image" || isImagePanelOpen
                  ? "bg-linear-to-r from-red-600 to-rose-600 text-white shadow-2xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              id="mode-toggle-image"
            >
              <span>🎨 Image Generation</span>
            </button>
          </div>

          <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300">
            {subject} • Grade {grade}
          </span>
          <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300">
            🌐 {language}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setGalleryDrawerOpen(!galleryDrawerOpen)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            title="View Diagram Gallery"
            id="btn-open-gallery-drawer"
          >
            <Image className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Gallery ({generatedImages.length})</span>
          </button>

          <button
            onClick={() => setHistoryDrawerOpen(!historyDrawerOpen)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            title="Saved Chat History"
            id="btn-open-history-drawer"
          >
            <History className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>History</span>
          </button>

          <button
            onClick={handleNewChat}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            title="Start New Chat Session"
            id="btn-new-chat-top"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* --- CHAT-FIRST CONTAINER --- */}
      <div className="flex-1 flex overflow-hidden relative">

        {sidebarOpen ? (
          /* --- FULL EXPANDED SIDEBAR DRAWER --- */
          <div className="w-72 sm:w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full shrink-0 z-30 transition-all duration-300 shadow-lg lg:shadow-none absolute lg:relative left-0 top-0 bottom-0">

            {/* Sidebar Actions */}
            <div className="p-4 border-b border-slate-200 flex flex-col gap-3 shrink-0">
              <button
                onClick={handleNewChat}
                className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors flex items-center justify-center gap-2 font-bold shadow-xs text-sm cursor-pointer"
                id="new-chat-sidebar-btn"
              >
                <Plus className="h-4 w-4" />
                <span>New Chat</span>
              </button>

              {/* Toggle Tab between Chats & Gallery */}
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => {
                    setSidebarTab("sessions");
                    setShowArchivedOnly(false);
                  }}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    sidebarTab === "sessions" && !showArchivedOnly
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-chats-toggle"
                >
                  <History className="h-3.5 w-3.5" />
                  <span>Chats ({sessions.filter(s => !s.archived).length})</span>
                </button>
                <button
                  onClick={() => setSidebarTab("images")}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    sidebarTab === "images"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-gallery-toggle"
                >
                  <Image className="h-3.5 w-3.5" />
                  <span>Gallery ({generatedImages.length})</span>
                </button>
              </div>
            </div>

            {/* Search Input (visible only for session tab) */}
            {sidebarTab === "sessions" && (
              <div className="px-4 py-2 border-b border-slate-100 shrink-0 bg-slate-50/50">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chats..."
                    className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:outline-hidden focus:border-indigo-500 font-medium text-slate-800 placeholder-slate-400 shadow-2xs"
                    id="search-chats-input"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Sidebar Scrollable Contents */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {sidebarTab === "sessions" ? (
                <>
                  {/* Pinned Chats */}
                  {pinnedSessions.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Pin className="h-3 w-3 fill-current text-slate-400" />
                        <span>Pinned Chats</span>
                      </p>
                      <div className="space-y-1">
                        {pinnedSessions.map(renderSessionItem)}
                      </div>
                    </div>
                  )}

                  {/* Chat History Grouped Chronologically */}
                  <div className="space-y-4">
                    {/* Chat History Header */}
                    <div className="px-2 flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <History className="h-3.5 w-3.5 text-slate-400" />
                      <span>Chat History</span>
                    </div>

                    {groupedRecent.today.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Today</p>
                        {groupedRecent.today.map(renderSessionItem)}
                      </div>
                    )}
                    {groupedRecent.yesterday.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Yesterday</p>
                        {groupedRecent.yesterday.map(renderSessionItem)}
                      </div>
                    )}
                    {groupedRecent.last7Days.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last 7 Days</p>
                        {groupedRecent.last7Days.map(renderSessionItem)}
                      </div>
                    )}
                    {groupedRecent.older.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Older</p>
                        {groupedRecent.older.map(renderSessionItem)}
                      </div>
                    )}

                    {filteredSessions.length === 0 && (
                      <div className="text-center py-8 text-slate-400 text-xs">
                        <History className="h-8 w-8 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                        <p className="font-semibold text-slate-500">No chats found</p>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  {generatedImages.length === 0 ? (
                    <div className="text-center py-10 px-4 text-slate-400 text-xs">
                      <Palette className="h-9 w-9 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                      <p className="font-semibold text-slate-500">No images generated yet.</p>
                      <p className="mt-1">Use the 🎨 Diagram button inside active chats to request illustrations.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {generatedImages.map((img) => (
                        <div
                          key={img.id}
                          className="group relative rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs cursor-pointer hover:shadow-md hover:border-indigo-200 transition-all"
                          onClick={() => setZoomedImage(img)}
                        >
                          <div className="aspect-square w-full bg-slate-50 relative overflow-hidden">
                            <img
                              src={img.url}
                              alt={img.prompt}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Maximize2 className="h-4 w-4 text-white" />
                            </div>
                          </div>
                          <div className="p-1.5 bg-white">
                            <p className="text-[10px] text-slate-700 font-medium truncate leading-tight" title={img.prompt}>
                              {img.prompt}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm("Are you sure you want to delete this generated diagram?")) {
                                setGeneratedImages(prev => prev.filter(i => i.id !== img.id));
                              }
                            }}
                            className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-xs"
                            title="Delete Diagram"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Archive Management Toggle Bar */}
            {sidebarTab === "sessions" && (
              <div className="p-2.5 border-t border-slate-200 bg-slate-100/50 flex items-center justify-between shrink-0">
                <button
                  onClick={() => setShowArchivedOnly(!showArchivedOnly)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    showArchivedOnly
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-200"
                  }`}
                  id="btn-toggle-archive-view"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>{showArchivedOnly ? "Active Chats" : "Archived Chats"}</span>
                </button>
                {showArchivedOnly && (
                  <span className="text-[9px] font-bold bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                    Archive view
                  </span>
                )}
              </div>
            )}

            {/* Dynamic Educational Workspace Destinations (Inspired by Gemini) */}
            <div className="p-3 border-t border-slate-200 bg-slate-100/50 space-y-1 shrink-0">
              <p className="px-2 mb-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">Learning Workspace</p>
              
              <button
                onClick={() => {
                  onMenuTabSelect?.("simplifier");
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-900 hover:bg-indigo-50 transition-all text-left cursor-pointer"
                id="sidebar-nav-simplifier"
              >
                <BookOpen className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span>Textbook Decoder</span>
              </button>

              <button
                onClick={() => {
                  onMenuTabSelect?.("translator");
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-900 hover:bg-indigo-50 transition-all text-left cursor-pointer"
                id="sidebar-nav-translator"
              >
                <Globe className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span>Multilingual Dictionary</span>
              </button>

              <button
                onClick={() => {
                  onMenuTabSelect?.("quiz");
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-900 hover:bg-indigo-50 transition-all text-left cursor-pointer"
                id="sidebar-nav-quiz"
              >
                <Award className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span>Interactive Quizzes</span>
              </button>

              <button
                onClick={() => {
                  onMenuTabSelect?.("revision");
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-900 hover:bg-indigo-50 transition-all text-left cursor-pointer"
                id="sidebar-nav-revision"
              >
                <BookMarked className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span>Revision Hub</span>
              </button>

              <button
                onClick={() => {
                  onMenuTabSelect?.("learningHub");
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-900 hover:bg-indigo-50 transition-all text-left cursor-pointer"
                id="sidebar-nav-learninghub"
              >
                <Gamepad2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span>Mini Games & Quizzes</span>
              </button>

              <button
                onClick={() => {
                  onMenuTabSelect?.("community");
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-900 hover:bg-indigo-50 transition-all text-left cursor-pointer"
                id="sidebar-nav-community"
              >
                <Users className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span>Zenith Community</span>
              </button>
            </div>

            {/* Sidebar Footer with Profile & Settings */}
            <div className="p-3 border-t border-slate-200 bg-slate-100/80 space-y-1.5 shrink-0">
              {currentUser && (
                <button
                  onClick={() => {
                    onMenuTabSelect?.("profile");
                    if (window.innerWidth < 1024) setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 p-2 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl transition-all cursor-pointer text-left shadow-2xs"
                  id="sidebar-profile-action"
                >
                  <img
                    src={currentUser.profilePic}
                    alt={currentUser.displayName}
                    className="h-7 w-7 rounded-full object-cover border border-indigo-100 shrink-0"
                  />
                  <div className="overflow-hidden flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate leading-tight">
                      {currentUser.displayName}
                    </p>
                    <p className="text-[9px] text-slate-400 truncate leading-none mt-0.5">
                      View Profile
                    </p>
                  </div>
                </button>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => {
                    onMenuTabSelect?.("settings");
                    if (window.innerWidth < 1024) setSidebarOpen(false);
                  }}
                  className="flex items-center justify-center gap-1.5 py-2 px-1 text-[10px] font-bold text-slate-600 hover:text-slate-900 hover:bg-white border border-slate-200/50 rounded-lg transition-all cursor-pointer"
                  title="Settings"
                  id="sidebar-settings-action"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  <span>Settings</span>
                </button>
                <button
                  onClick={() => onMenuTabSelect?.("signout")}
                  className="flex items-center justify-center gap-1.5 py-2 px-1 text-[10px] font-bold text-red-600 hover:text-red-700 hover:bg-red-50 border border-slate-200/50 rounded-lg transition-all cursor-pointer"
                  title="Sign Out"
                  id="sidebar-signout-action"
                >
                  <LogOut className="h-3.5 w-3.5 text-red-500 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* --- SLIM COLLAPSED ICON RAIL --- */
          <div className="hidden lg:flex flex-col items-center py-4 h-full w-full justify-between overflow-y-auto overflow-x-hidden bg-slate-50" id="sidebar-slim-view">
            {/* Top Items */}
            <div className="flex flex-col items-center gap-5 w-full">
              {/* Expand Trigger Hamburger */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2.5 hover:bg-slate-200 text-slate-700 hover:text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                title="Expand Navigation Menu"
                id="slim-rail-hamburger"
              >
                <Menu className="h-4.5 w-4.5 text-indigo-600" />
                {/* Custom Tooltip */}
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Expand Menu
                </div>
              </button>

              {/* Plus Button for New Chat */}
              <button
                onClick={handleNewChat}
                className="p-2.5 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 hover:border-indigo-200 text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group shadow-2xs cursor-pointer"
                id="slim-rail-newchat"
              >
                <Plus className="h-4.5 w-4.5 stroke-[2.5]" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  New Chat
                </div>
              </button>

              <hr className="w-8 border-slate-200/80" />

              {/* Chat View Button */}
              <button
                onClick={() => {
                  setSidebarTab("sessions");
                  setShowArchivedOnly(false);
                  setSidebarOpen(true);
                }}
                className={`p-2.5 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer ${
                  sidebarTab === "sessions" && !showArchivedOnly ? "bg-indigo-600 text-white" : "hover:bg-slate-200 text-slate-500 hover:text-slate-800"
                }`}
                id="slim-rail-sessions"
              >
                <History className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Active Chats ({sessions.filter(s => !s.archived).length})
                </div>
              </button>

              {/* Gallery View Button */}
              <button
                onClick={() => {
                  setSidebarTab("images");
                  setSidebarOpen(true);
                }}
                className={`p-2.5 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer ${
                  sidebarTab === "images" ? "bg-indigo-600 text-white" : "hover:bg-slate-200 text-slate-500 hover:text-slate-800"
                }`}
                id="slim-rail-gallery"
              >
                <Image className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Gallery Diagrams ({generatedImages.length})
                </div>
              </button>

              <hr className="w-8 border-slate-200/80" />

              {/* Workspace Destinations */}
              <button
                onClick={() => onMenuTabSelect?.("simplifier")}
                className="p-2.5 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-simplifier"
              >
                <BookOpen className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Textbook Decoder
                </div>
              </button>

              <button
                onClick={() => onMenuTabSelect?.("translator")}
                className="p-2.5 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-translator"
              >
                <Globe className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Multilingual Dictionary
                </div>
              </button>

              <button
                onClick={() => onMenuTabSelect?.("quiz")}
                className="p-2.5 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-quiz"
              >
                <Award className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Interactive Quizzes
                </div>
              </button>

              <button
                onClick={() => onMenuTabSelect?.("revision")}
                className="p-2.5 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-revision"
              >
                <BookMarked className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Revision Hub
                </div>
              </button>

              <button
                onClick={() => onMenuTabSelect?.("learningHub")}
                className="p-2.5 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-learninghub"
              >
                <Gamepad2 className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Mini Games & Quizzes
                </div>
              </button>

              <button
                onClick={() => onMenuTabSelect?.("community")}
                className="p-2.5 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-community"
              >
                <Users className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Zenith Community
                </div>
              </button>
            </div>

            {/* Bottom Items */}
            <div className="flex flex-col items-center gap-3 w-full">
              {currentUser && (
                <button
                  onClick={() => onMenuTabSelect?.("profile")}
                  className="h-8 w-8 rounded-full overflow-hidden border border-slate-200 hover:border-indigo-500 transition-all flex items-center justify-center relative group cursor-pointer"
                  id="slim-rail-profile"
                >
                  <img src={currentUser.profilePic} alt={currentUser.displayName} className="h-full w-full object-cover" />
                  <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                    My Profile: {currentUser.displayName}
                  </div>
                </button>
              )}

              <button
                onClick={() => onMenuTabSelect?.("settings")}
                className="p-2.5 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-settings"
              >
                <Settings className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Settings
                </div>
              </button>

              <button
                onClick={() => onMenuTabSelect?.("signout")}
                className="p-2.5 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-xl transition-all flex items-center justify-center relative group cursor-pointer"
                id="slim-rail-signout"
              >
                <LogOut className="h-4.5 w-4.5" />
                <div className="pointer-events-none scale-95 opacity-0 absolute left-14 bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all duration-200 shadow-lg whitespace-nowrap z-50 group-hover:opacity-100 group-hover:scale-100">
                  Sign Out
                </div>
              </button>
            </div>
          </div>
        )}

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden absolute inset-0 bg-black/20 backdrop-blur-xs z-20 transition-all duration-300" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* --- MAIN CHAT CONTAINER --- */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Workspace Display Bar */}
        <div className="bg-slate-50 px-6 py-2.5 border-b border-slate-200 flex flex-wrap gap-2 items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            {/* Hamburger / Menu toggle button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 border border-slate-200 rounded-xl bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-1.5 text-xs font-bold shrink-0 shadow-xs cursor-pointer"
              title="Toggle Navigation Menu"
              id="sidebar-hamburger-toggle"
            >
              <Menu className="h-4.5 w-4.5 text-indigo-600" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            <span className="flex items-center gap-1.5 ml-2">
              <span className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
              Focus: <strong className="text-slate-800 font-semibold">{activeSession.subject}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Level: <strong className="text-slate-700 font-semibold">{activeSession.grade}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span>Language: <strong className="text-slate-700 font-semibold">{activeSession.language}</strong></span>

            {/* Top Bar Voice Assistant Trigger */}
            <button
              onClick={() => setIsVoiceAssistantOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
              style={{ width: "121.312px" }}
              title="Launch Multilingual Hands-Free AI Voice Assistant"
              id="topbar-voice-assistant-btn"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
              <span>Voice Assistant</span>
            </button>
          </div>
        </div>

        {/* Chat Stream Area */}
        <div
          ref={scrollContainerRef}
          className="flex-1 min-h-0 min-w-0 overflow-y-auto p-4 md:p-6 bg-slate-50/30 dark:bg-slate-900/40 stable-scrollbar scroll-smooth"
        >
          <div className="max-w-4xl lg:max-w-5xl mx-auto w-full space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className={`flex gap-3 sm:gap-4 w-full min-w-0 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  id={`message-${msg.id}`}
                >
                  {msg.role !== "user" && (
                    <div className="h-9 w-9 rounded-2xl bg-indigo-600 flex items-center justify-center text-xs text-white shrink-0 shadow-xs font-bold font-display mt-0.5">
                      Z
                    </div>
                  )}

                  <div
                    className={`max-w-[88%] sm:max-w-[85%] min-w-[200px] rounded-3xl px-5 sm:px-6 py-4.5 ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-white rounded-br-xs shadow-sm"
                        : "bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 rounded-bl-xs shadow-xs"
                    }`}
                    style={msg.id.toString().startsWith("welcome") ? { maxWidth: "642.531px" } : {}}
                  >
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">{msg.content}</p>
                    ) : (
                      <div className="space-y-2">
                        {msg.isThinking && !msg.content ? (
                          <div className="flex items-center gap-3 py-1 text-slate-500 font-medium text-sm">
                            <div className="flex items-center gap-1.5 text-indigo-600">
                              <span className="typing-dot typing-dot-1"></span>
                              <span className="typing-dot typing-dot-2"></span>
                              <span className="typing-dot typing-dot-3"></span>
                            </div>
                            <span className="text-xs text-slate-500 font-semibold animate-pulse">
                              ZenithGPT is formulating an explanation...
                            </span>
                          </div>
                        ) : (
                          <>
                            <EducationalResponseRenderer
                              content={msg.content}
                              msgId={msg.id}
                              timestamp={msg.timestamp}
                              onReadAloud={() => handleSpeak(msg.id, msg.content)}
                              isSpeaking={speakingMsgId === msg.id}
                            />

                            {msg.isError && (msg.failedPrompt || msg.imagePrompt) && (
                              <div className="mt-3 pt-2.5 border-t border-red-200 dark:border-red-900/50 flex items-center gap-2 flex-wrap">
                                <button
                                  onClick={() => {
                                    const retryPrompt = msg.failedPrompt || msg.imagePrompt || "";
                                    handleGenerateImageDirect(retryPrompt);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-xs transition-all cursor-pointer"
                                >
                                  <RefreshCw className="h-3.5 w-3.5" />
                                  <span>Retry Generation</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setInput(msg.failedPrompt || msg.imagePrompt || "");
                                    if (inputRef.current) inputRef.current.focus();
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                                >
                                  <Edit className="h-3.5 w-3.5 text-slate-500" />
                                  <span>Edit Prompt</span>
                                </button>
                              </div>
                            )}
                          </>
                        )}

                        {/* Embed generated images */}
                        {msg.imageUrl && (
                          <div className="mt-3 space-y-2">
                            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md group bg-white dark:bg-slate-900">
                              <img
                                src={msg.imageUrl}
                                alt={msg.imagePrompt || msg.content}
                                className="w-full max-h-[480px] object-contain cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-200 bg-white dark:bg-slate-900 p-2"
                                referrerPolicy="no-referrer"
                                onError={() => {
                                  console.error("Image tag failed to render src:", msg.imageUrl);
                                  setMessagesForActiveSession(prev =>
                                    prev.map(m => m.id === msg.id ? {
                                      ...m,
                                      imageUrl: undefined,
                                      isError: true,
                                      failedPrompt: msg.imagePrompt || msg.content,
                                      content: `⚠️ **Display Error**: The generated illustration could not be displayed in the browser. Please click Retry below.`
                                    } : m)
                                  );
                                }}
                                onClick={() => setZoomedImage({
                                  id: msg.id,
                                  prompt: msg.imagePrompt || msg.content,
                                  url: msg.imageUrl!,
                                  timestamp: msg.timestamp,
                                  sessionId: currentSessionId
                                })}
                              />

                              {/* Badges Overlay */}
                              <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                                {msg.imageStyle && (
                                  <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-bold text-white border border-white/10">
                                    {msg.imageStyle}
                                  </span>
                                )}
                                {msg.imageSubject && (
                                  <span className="px-2 py-0.5 rounded-md bg-red-950/80 backdrop-blur-md text-[10px] font-bold text-red-200 border border-red-800/40">
                                    {msg.imageSubject}
                                  </span>
                                )}
                              </div>

                              {/* Zoom Quick Button */}
                              <button 
                                onClick={() => setZoomedImage({
                                  id: msg.id,
                                  prompt: msg.imagePrompt || msg.content,
                                  url: msg.imageUrl!,
                                  timestamp: msg.timestamp,
                                  sessionId: currentSessionId
                                })}
                                className="absolute top-2.5 right-2.5 p-2 bg-black/70 hover:bg-black rounded-xl text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                title="Expand Full Screen"
                              >
                                <Maximize2 className="h-4 w-4" />
                              </button>
                            </div>

                            {/* 8-Button Action Toolbar */}
                            <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                              <button
                                onClick={() => downloadImage(msg.imageUrl!, `zenith_${msg.imagePrompt || "diagram"}.png`)}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                                title="Download Image"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Download</span>
                              </button>

                              <button
                                onClick={() => copyPromptText(msg.imagePrompt || msg.content)}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                                title="Copy Prompt"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Copy Prompt</span>
                              </button>

                              <button
                                onClick={() => handleGenerateVariation(msg.imagePrompt || msg.content)}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                                title="Generate Variations"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Variations</span>
                              </button>

                              <button
                                onClick={() => handleEditPromptInPanel(msg.imagePrompt || msg.content)}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                                title="Edit Prompt in Panel"
                              >
                                <Edit className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Edit</span>
                              </button>

                              <button
                                onClick={() => setZoomedImage({
                                  id: msg.id,
                                  prompt: msg.imagePrompt || msg.content,
                                  url: msg.imageUrl!,
                                  timestamp: msg.timestamp,
                                  sessionId: currentSessionId
                                })}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                                title="Zoom Full Screen"
                              >
                                <ZoomIn className="h-3.5 w-3.5" />
                                <span className="hidden md:inline">Zoom</span>
                              </button>

                              <button
                                onClick={() => handleShareImage(msg.imageUrl!, msg.imagePrompt || msg.content)}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                                title="Share Image"
                              >
                                <Share2 className="h-3.5 w-3.5" />
                                <span className="hidden md:inline">Share</span>
                              </button>

                              <button
                                onClick={() => {
                                  const exists = generatedImages.some(i => i.url === msg.imageUrl);
                                  if (!exists) {
                                    setGeneratedImages(prev => [{
                                      id: `saved-${Date.now()}`,
                                      prompt: msg.imagePrompt || msg.content,
                                      url: msg.imageUrl!,
                                      timestamp: msg.timestamp,
                                      sessionId: currentSessionId
                                    }, ...prev]);
                                  }
                                  showToast("Saved to Diagram Gallery!");
                                }}
                                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white dark:hover:bg-slate-800 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                                title="Save to Diagram Gallery"
                              >
                                <Image className="h-3.5 w-3.5" />
                                <span className="hidden lg:inline">Library</span>
                              </button>

                              <button
                                onClick={() => toggleFavoriteImage(msg.id)}
                                className={`p-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ml-auto ${
                                  favoriteImageIds.has(msg.id)
                                    ? "text-red-500 bg-red-50 dark:bg-red-950/50"
                                    : "text-slate-600 dark:text-slate-300 hover:text-red-500 hover:bg-white dark:hover:bg-slate-800"
                                }`}
                                title={favoriteImageIds.has(msg.id) ? "Remove from Favorites" : "Save as Favorite"}
                              >
                                <Heart className={`h-3.5 w-3.5 ${favoriteImageIds.has(msg.id) ? "fill-current text-red-500" : ""}`} />
                              </button>
                            </div>

                            {/* Educational Follow-Up Chips */}
                            <div className="pt-1 space-y-1">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Follow-up Learning Prompts:</p>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  onClick={() => handleSendDirect(`Explain this diagram in simple terms: "${msg.imagePrompt || msg.content}"`)}
                                  className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 border border-indigo-200/60 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-medium rounded-lg transition-all cursor-pointer"
                                >
                                  💡 Explain this diagram
                                </button>
                                <button
                                  onClick={() => handleSendDirect(`Label every component and part shown in the diagram for: "${msg.imagePrompt || msg.content}"`)}
                                  className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 border border-indigo-200/60 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-medium rounded-lg transition-all cursor-pointer"
                                >
                                  🏷️ Label every part
                                </button>
                                <button
                                  onClick={() => handleSendDirect(`Convert the concepts illustrated in "${msg.imagePrompt || msg.content}" into concise revision notes for exams`)}
                                  className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 border border-indigo-200/60 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-medium rounded-lg transition-all cursor-pointer"
                                >
                                  📝 Convert to revision notes
                                </button>
                                <button
                                  onClick={() => handleSendDirect(`Create 3 multiple choice questions (MCQs) with explanations based on: "${msg.imagePrompt || msg.content}"`)}
                                  className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 border border-indigo-200/60 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-medium rounded-lg transition-all cursor-pointer"
                                >
                                  ❓ Create MCQs
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="h-8 w-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center shrink-0">
                      <User className="h-4 w-4 text-slate-500" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Starter Prompts (visible only on single message onboarding) */}
        {messages.length === 1 && (
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-semibold">Suggested Lessons</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STARTER_PROMPTS.map((card, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(card.text)}
                  className="flex items-center justify-between p-3.5 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-xs transition-all text-left text-sm text-slate-700 font-medium cursor-pointer"
                  id={`starter-card-${idx}`}
                >
                  <span>{card.text}</span>
                  <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Spell-Check & Intent Clarification Panel */}
        <AnimatePresence>
          {isCheckingIntent && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="px-6 py-3 border-t border-indigo-100 bg-indigo-50/40 flex items-center gap-3"
              id="intent-check-loading-banner"
            >
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600 shrink-0" />
              <span className="text-xs font-semibold text-slate-600">
                ZenithGPT is analyzing spelling, terminology, and intent for academic accuracy...
              </span>
            </motion.div>
          )}

          {activeCheckResult && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-indigo-100 bg-indigo-50/30 overflow-hidden"
              id="intent-check-interactive-panel"
            >
              <div className="p-4 md:p-5 max-w-2xl mx-auto space-y-4">
                {/* 1. Correction suggestion section */}
                {activeCheckResult.hasMistakes && (
                  <div className="space-y-3 bg-white p-4 rounded-xl border border-indigo-100/80 shadow-2xs" id="intent-mistake-container">
                    <div className="flex gap-2.5 items-start">
                      <Sparkles className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Suggested Correction</h4>
                        <p className="text-sm font-medium text-slate-800 mt-1">
                          {activeCheckResult.suggestionPrompt || `I noticed a possible spelling mistake. Did you mean "${activeCheckResult.correctedText}"?`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1 pl-7">
                      <button
                        onClick={handleAcceptCorrection}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 shadow-xs transition-colors cursor-pointer"
                        id="btn-accept-correction"
                      >
                        <span>✓ Yes, continue with the corrected word</span>
                      </button>
                      <button
                        onClick={handleRejectCorrection}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 hover:text-slate-800 transition-all cursor-pointer"
                        id="btn-reject-correction"
                      >
                        <span>✎ No, I'll keep my original wording</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. Ambiguity/Clarification section */}
                {activeCheckResult.isAmbiguous && (
                  <div className="space-y-3 bg-white p-4 rounded-xl border border-indigo-100/80 shadow-2xs" id="intent-ambiguity-container">
                    <div className="flex gap-2.5 items-start">
                      <HelpCircle className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Academic Clarification Required</h4>
                        <p className="text-sm font-medium text-slate-800 mt-1">
                          {activeCheckResult.clarificationQuestion || "I noticed multiple interpretations for your request. Could you clarify your exact educational focus?"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 pl-7">
                      <input
                        type="text"
                        value={clarificationInput}
                        onChange={(e) => setClarificationInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSubmitClarification();
                        }}
                        placeholder="Type a brief response to clarify (e.g., 'biological cell' or 'battery cell')..."
                        className="flex-1 px-3.5 py-1.5 text-xs border border-slate-200 bg-white rounded-lg focus:outline-hidden focus:border-indigo-500 font-medium text-slate-800"
                        id="intent-clarification-input"
                      />
                      <button
                        onClick={handleSubmitClarification}
                        disabled={!clarificationInput.trim()}
                        className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors cursor-pointer"
                        id="btn-submit-clarification"
                      >
                        Submit
                      </button>
                      <button
                        onClick={() => {
                          if (pendingAction) {
                            if (pendingAction.type === "chat") {
                              handleSendDirect(pendingAction.text);
                            } else {
                              handleGenerateImageDirect(pendingAction.text);
                            }
                            setPendingAction(null);
                            setActiveCheckResult(null);
                          }
                        }}
                        className="px-3 py-1.5 bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition-all cursor-pointer"
                        id="btn-skip-clarification"
                      >
                        Skip
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toast Notification Banner */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="fixed bottom-20 right-6 z-50 px-4 py-2 bg-slate-900/95 border border-red-500/40 text-white text-xs font-bold rounded-2xl shadow-2xl backdrop-blur-xl flex items-center gap-2"
            >
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*,.pdf,.txt,.doc,.docx"
        />

        {/* Expandable Image Studio Panel */}
        <AnimatePresence>
          {isImagePanelOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="p-4 md:p-5 mx-3 sm:mx-4 mb-3 rounded-3xl bg-slate-950/95 border border-red-500/30 backdrop-blur-2xl shadow-2xl space-y-4 text-slate-100 relative overflow-hidden"
              id="image-generation-panel"
            >
              {/* Background Subtle Crimson Glow */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

              {/* Header */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-xl bg-linear-to-br from-red-600 to-rose-600 flex items-center justify-center text-white shadow-md">
                    <Palette className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold font-display text-white flex items-center gap-2">
                      <span>ZenithGPT AI Image & Diagram Studio</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-950/80 border border-red-800/50 text-red-300 font-semibold">
                        Gemini 3.1 Flash Image
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Create NCERT-accurate diagrams, lab setups, scientific models, or graphs
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {imagePrompt && (
                    <button
                      onClick={() => setImagePrompt("")}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-xs font-medium flex items-center gap-1 cursor-pointer"
                      title="Clear Prompt"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Clear</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsImagePanelOpen(false);
                      if (activeMode === "image") setActiveMode("chat");
                    }}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Close Panel"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Progress Indicator when generating */}
              {isGeneratingImage && (
                <div className="p-3 rounded-2xl bg-slate-900/90 border border-red-500/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-red-300">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-spin" />
                      <span>Generating educational illustration...</span>
                    </span>
                    <span>{imageProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-linear-to-r from-red-600 via-rose-500 to-amber-400 transition-all duration-300 rounded-full"
                      style={{ width: `${imageProgress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Applying {imageStyle} style for {imageSubject} (Grade {imageGrade}). Estimated time: ~3-5 seconds.
                  </p>
                </div>
              )}

              {/* Multiline Prompt Box */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Educational Image Prompt</span>
                  <span className="text-[10px] text-slate-400 font-normal">Auto-enhanced with scientific accuracy</span>
                </label>
                <textarea
                  ref={imagePromptTextareaRef}
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="Describe the educational image, diagram, experiment, process, graph, map, chart, or illustration you want to generate..."
                  rows={3}
                  className="w-full px-4 py-3 text-sm bg-slate-900/90 border border-slate-800 focus:border-red-500/80 focus:ring-1 focus:ring-red-500/30 rounded-2xl text-slate-100 placeholder-slate-500 font-medium resize-none focus:outline-hidden transition-all"
                />
              </div>

              {/* Quick Prompt Suggestions Chips */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Educational Suggestions:</p>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {QUICK_PROMPT_SUGGESTIONS.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => setImagePrompt(chip)}
                      className="px-2.5 py-1 text-xs rounded-xl bg-slate-900 border border-slate-800 hover:border-red-500/50 hover:bg-red-950/30 text-slate-300 hover:text-white transition-all shrink-0 cursor-pointer"
                    >
                      ⚡ {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selectors Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
                {/* Style */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Visual Style
                  </label>
                  <select
                    value={imageStyle}
                    onChange={(e) => setImageStyle(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-200 font-semibold focus:border-red-500 focus:outline-hidden cursor-pointer"
                  >
                    {IMAGE_STYLES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* Aspect Ratio */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Aspect Ratio
                  </label>
                  <select
                    value={imageAspectRatio}
                    onChange={(e) => setImageAspectRatio(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-200 font-semibold focus:border-red-500 focus:outline-hidden cursor-pointer"
                  >
                    {ASPECT_RATIOS.map(ar => (
                      <option key={ar.value} value={ar.value}>{ar.label}</option>
                    ))}
                  </select>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Subject
                  </label>
                  <select
                    value={imageSubject}
                    onChange={(e) => setImageSubject(e.target.value as SubjectType)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-200 font-semibold focus:border-red-500 focus:outline-hidden cursor-pointer"
                  >
                    {SUBJECT_OPTIONS.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                {/* Grade */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Grade Level
                  </label>
                  <select
                    value={imageGrade}
                    onChange={(e) => setImageGrade(e.target.value as GradeLevelType)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-200 font-semibold focus:border-red-500 focus:outline-hidden cursor-pointer"
                  >
                    {GRADE_LEVEL_OPTIONS.map(grd => (
                      <option key={grd} value={grd}>{grd}</option>
                    ))}
                  </select>
                </div>

                {/* Quality */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Image Quality
                  </label>
                  <select
                    value={imageQuality}
                    onChange={(e) => setImageQuality(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-xl text-slate-200 font-semibold focus:border-red-500 focus:outline-hidden cursor-pointer"
                  >
                    {QUALITY_OPTIONS.map(q => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Panel Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setImagePrompt("")}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsImagePanelOpen(false)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {imagePrompt.trim() && (
                    <button
                      type="button"
                      onClick={() => handleGenerateImageDirect(imagePrompt)}
                      disabled={isGeneratingImage}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border border-slate-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Regenerate</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!imagePrompt.trim()) return;
                      handleGenerateImageDirect(imagePrompt);
                    }}
                    disabled={isGeneratingImage || !imagePrompt.trim()}
                    className="px-5 py-2 bg-linear-to-r from-red-600 via-rose-600 to-crimson-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-red-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
                  >
                    {isGeneratingImage ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
                        <span>🎨 Generate Image</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Attached Files Bar */}
        {attachedFiles.length > 0 && (
          <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center gap-2 overflow-x-auto">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Attachments:</span>
            {attachedFiles.map((file, idx) => (
              <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200">
                <Paperclip className="h-3 w-3 text-indigo-600" />
                <span className="max-w-[120px] truncate">{file.name}</span>
                <button
                  onClick={() => setAttachedFiles(prev => prev.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-red-500 p-0.5 rounded-full"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Redesigned Sticky Form Control Bar */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky bottom-0 z-10">
          <div className="max-w-4xl lg:max-w-5xl mx-auto w-full flex gap-2 sm:gap-3 items-center relative">
            
            {/* Popover Tools Menu */}
            <AnimatePresence>
              {showMoreTools && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-14 left-0 z-50 w-64 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl space-y-1"
                >
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Zenith Tools</p>
                  <button
                    onClick={() => { setShowMoreTools(false); onMenuTabSelect?.("simplifier"); }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    <span>Textbook Decoder</span>
                  </button>
                  <button
                    onClick={() => { setShowMoreTools(false); onMenuTabSelect?.("translator"); }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                  >
                    <Globe className="h-4 w-4 text-indigo-600" />
                    <span>Multilingual Dictionary</span>
                  </button>
                  <button
                    onClick={() => { setShowMoreTools(false); onMenuTabSelect?.("quiz"); }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                  >
                    <Award className="h-4 w-4 text-indigo-600" />
                    <span>Interactive Quizzes</span>
                  </button>
                  <button
                    onClick={() => { setShowMoreTools(false); onMenuTabSelect?.("revision"); }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                  >
                    <BookMarked className="h-4 w-4 text-indigo-600" />
                    <span>Revision Hub</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Starters Popover */}
            <AnimatePresence>
              {showEmojiPicker && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-14 left-12 z-50 w-72 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl space-y-2"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick Prompt Starters</p>
                  <div className="space-y-1">
                    {[
                      "Explain this step-by-step with an example",
                      "What are the key NCERT exam questions from this?",
                      "Summarize this in 3 bullet points",
                      "Give me a real-world application of this concept"
                    ].map((st, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setInput(st);
                          setShowEmojiPicker(false);
                          if (inputRef.current) inputRef.current.focus();
                        }}
                        className="w-full px-2.5 py-1.5 text-left hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-200 font-medium transition-colors cursor-pointer"
                      >
                        💬 {st}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input Action Controls Suite */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Attach File Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl transition-all cursor-pointer relative"
                title="Attach Document or Image"
                id="btn-attach-file"
              >
                <Paperclip className="h-4.5 w-4.5" />
              </button>

              {/* Generate Image Button */}
              <button
                type="button"
                onClick={() => {
                  setIsImagePanelOpen(!isImagePanelOpen);
                  if (!isImagePanelOpen) {
                    setActiveMode("image");
                    setTimeout(() => imagePromptTextareaRef.current?.focus(), 100);
                  }
                }}
                className={`p-2.5 rounded-2xl transition-all cursor-pointer relative ${
                  isImagePanelOpen
                    ? "bg-rose-600 text-white shadow-md shadow-rose-600/30"
                    : "hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400"
                }`}
                title="AI Image & Diagram Studio"
                id="btn-toggle-image-studio"
              >
                <Palette className="h-4.5 w-4.5" />
                {isImagePanelOpen && (
                  <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-amber-400 rounded-full animate-ping" />
                )}
              </button>

              {/* Voice Capture Mic Button */}
              <button
                type="button"
                onClick={isRecording ? stopVoiceCapture : startVoiceCapture}
                className={`p-2.5 rounded-2xl transition-all cursor-pointer ${
                  isRecording
                    ? "bg-red-500 text-white animate-pulse"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
                title="Dictate Message (Voice Input)"
                id="btn-voice-dictation"
              >
                {isRecording ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
              </button>

              {/* More Tools Button */}
              <button
                type="button"
                onClick={() => {
                  setShowMoreTools(!showMoreTools);
                  setShowEmojiPicker(false);
                }}
                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl transition-all cursor-pointer hidden sm:block"
                title="More Zenith Tools"
                id="btn-more-tools"
              >
                <Plus className="h-4.5 w-4.5" />
              </button>

              {/* Quick Prompt Starters Button */}
              <button
                type="button"
                onClick={() => {
                  setShowEmojiPicker(!showEmojiPicker);
                  setShowMoreTools(false);
                }}
                className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl transition-all cursor-pointer hidden sm:block"
                title="Quick Prompt Starters"
                id="btn-quick-starters"
              >
                <Smile className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Main Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex-1 flex gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isRecording
                    ? "Listening to your voice..."
                    : activeMode === "image"
                    ? "Type image description..."
                    : "Ask Zenith anything..."
                }
                disabled={isLoading || isRecording || isGeneratingImage}
                className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all text-slate-800 dark:text-slate-100 text-sm font-medium placeholder-slate-400"
                id="chat-input-field"
              />

              <button
                type="submit"
                disabled={isLoading || !input.trim() || isRecording || isGeneratingImage}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-2xl transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed flex items-center gap-2 font-bold shadow-xs cursor-pointer"
                id="send-chat-btn"
              >
                {isRecording && <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>}
                <Send className="h-4 w-4" />
                <span className="hidden md:inline text-sm">Send</span>
              </button>
            </form>
          </div>

          {isRecording && (
            <div className="mt-2 flex items-center gap-2 text-xs text-red-500 animate-pulse justify-center font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500"></span>
              <span>Recording voice... Speak now. (Press Mic to stop or convert to text prompt)</span>
            </div>
          )}
        </div>
      </div>

      {/* --- SLIDE-OVER HISTORY DRAWER --- */}
      <AnimatePresence>
        {historyDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs z-40"
              onClick={() => setHistoryDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 bottom-0 w-80 max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl"
            >
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100 text-sm">
                  <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Saved Chat History</span>
                </div>
                <button
                  onClick={() => setHistoryDrawerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Search input inside history drawer */}
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search history..."
                    className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-hidden font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {filteredSessions.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-xs">
                    <History className="h-8 w-8 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                    <p className="font-semibold text-slate-500">No chats found</p>
                  </div>
                ) : (
                  filteredSessions.map(renderSessionItem)
                )}
              </div>

              <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <button
                  onClick={() => {
                    handleNewChat();
                    setHistoryDrawerOpen(false);
                  }}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Start New Chat</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- SLIDE-OVER GALLERY DRAWER --- */}
      <AnimatePresence>
        {galleryDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs z-40"
              onClick={() => setGalleryDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 bottom-0 w-80 max-w-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl"
            >
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100 text-sm">
                  <Image className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Diagram Gallery ({generatedImages.length})</span>
                </div>
                <button
                  onClick={() => setGalleryDrawerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3">
                {generatedImages.length === 0 ? (
                  <div className="text-center py-10 px-4 text-slate-400 text-xs">
                    <Palette className="h-9 w-9 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                    <p className="font-semibold text-slate-500">No images generated yet.</p>
                    <p className="mt-1">Click the 🎨 button in chat to create AI diagrams.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {generatedImages.map((img) => (
                      <div
                        key={img.id}
                        className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xs cursor-pointer hover:shadow-md transition-all"
                        onClick={() => {
                          setZoomedImage(img);
                          setGalleryDrawerOpen(false);
                        }}
                      >
                        <div className="aspect-square w-full bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
                          <img
                            src={img.url}
                            alt={img.prompt}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Maximize2 className="h-4 w-4 text-white" />
                          </div>
                        </div>
                        <div className="p-1.5">
                          <p className="text-[10px] text-slate-700 dark:text-slate-300 font-medium truncate leading-tight" title={img.prompt}>
                            {img.prompt}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- FLOATING DIALOGS & LIGHTBOXES --- */}

      {/* Diagram Generator Prompt Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden"
          >
            <div className="bg-indigo-600 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 animate-pulse-slow" />
                <h3 className="font-bold font-display">AI Diagram Generator</h3>
              </div>
              <button 
                onClick={() => setShowImageModal(false)}
                className="p-1 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleGenerateImage} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Illustrate Educational Concept:
                </label>
                <textarea
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="e.g., Photosynthesis chemical equation flow, animal cell structures, tectonic plate subduction, water cycle..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 text-slate-800 font-medium placeholder-slate-400"
                  required
                  autoFocus
                />
              </div>
              
              <div className="bg-indigo-50/60 p-3.5 rounded-xl border border-indigo-100/50">
                <p className="text-xs text-indigo-800 leading-normal font-medium">
                  💡 <strong>Pro Tip:</strong> State exactly what tags, labels, or flow elements you want. Gemini 3.1 Illustrates clean textbook illustrations directly.
                </p>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowImageModal(false)}
                  className="px-4 py-2 text-sm border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-2 font-bold shadow-xs"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Illustration</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Full Lightbox modal previewer */}
      {zoomedImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-4">
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(zoomedImage.url);
                alert("Image URL copied to clipboard!");
              }}
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              title="Copy Image URL"
            >
              <Copy className="h-4 w-4" />
              <span className="hidden sm:inline">Copy Link</span>
            </button>
            <a
              href={zoomedImage.url}
              download={`zenith-diagram-${zoomedImage.id}.png`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors flex items-center gap-1.5 text-xs font-semibold"
              title="Open or Download Image"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </a>
            <button 
              onClick={() => setZoomedImage(null)}
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <div className="max-w-4xl max-h-[80vh] overflow-hidden rounded-xl border border-white/10 shadow-2xl bg-zinc-900 flex items-center justify-center">
            <img
              src={zoomedImage.url}
              alt={zoomedImage.prompt}
              className="object-contain max-h-[80vh] max-w-full"
              referrerPolicy="no-referrer"
            />
          </div>
          
          <div className="mt-4 max-w-2xl text-center px-4">
            <p className="text-white font-bold text-sm md:text-base leading-relaxed">
              {zoomedImage.prompt}
            </p>
            <p className="text-white/50 text-xs mt-1">
              Generated on {zoomedImage.timestamp}
            </p>
          </div>
        </div>
      )}

      {/* Multilingual Hands-Free AI Voice Assistant Overlay */}
      <VoiceAssistantOverlay
        isOpen={isVoiceAssistantOpen}
        onClose={() => setIsVoiceAssistantOpen(false)}
        subject={subject}
        grade={grade}
        language={language}
        voicePreset={voicePreset}
        forceBrowserTTS={forceBrowserTTS}
        onSendVoiceMessage={handleSendVoiceMessage}
      />

      </div>
    </div>
  );
};
