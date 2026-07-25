import { useState, useEffect } from "react";
import { 
  Sparkles, BookOpen, Languages, Award, BookMarked, Globe, GraduationCap, 
  Volume2, Shield, Gamepad2, Eye, Laptop, Smartphone, Tablet, Monitor,
  Moon, Sun, HelpCircle, Bell, User, Settings, LogOut, CheckCircle2, Zap,
  Compass, ArrowRight, LayoutDashboard, RefreshCw, Send, ChevronRight, Bookmark,
  PanelLeftClose, PanelLeft, Search, Plus, Trash2, Pin, History, MessageSquare, Menu
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SubjectType, GradeLevelType, LanguageType, UserProfile } from "./types";
import { ZenithHeader } from "./components/ZenithHeader";
import { TutorChat } from "./components/TutorChat";
import { TextbookSimplifier } from "./components/TextbookSimplifier";
import { Translator } from "./components/Translator";
import { QuizStation } from "./components/QuizStation";
import { RevisionHub } from "./components/RevisionHub";
import { CommunityPage } from "./components/CommunityPage";
import { LearningHub } from "./components/LearningHub";
import { AuthAndProfile } from "./components/AuthAndProfile";
import { LearningDashboard } from "./components/LearningDashboard";
import { ZenithLogo } from "./components/ZenithLogo";

type ActiveTabType = "dashboard" | "chat" | "simplifier" | "translator" | "quiz" | "revision" | "community" | "learningHub";
type SimulatorDeviceType = "desktop" | "iphone" | "android" | "ipad";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeMenuTab, setActiveMenuTab] = useState<string | null>(null);

  // Global Educational Preferences
  const [subject, setSubject] = useState<SubjectType>("Science");
  const [grade, setGrade] = useState<GradeLevelType>("Grades 6–8");
  const [language, setLanguage] = useState<LanguageType>("Neutral Indian English");

  // Voice Accessibility Preferences
  const [voicePreset, setVoicePreset] = useState<"Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon">("Zephyr");
  const [forceBrowserTTS, setForceBrowserTTS] = useState<boolean>(false);

  // Active Educational Engine
  const [activeTab, setActiveTab] = useState<ActiveTabType>("dashboard");
  
  // Dashboard Quick Chat Query (forwarded to TutorChat)
  const [dashboardQuery, setDashboardQuery] = useState<string>("");

  // Platform Simulator State
  const [selectedDevice, setSelectedDevice] = useState<SimulatorDeviceType>("desktop");
  const [simulatorTab, setSimulatorTab] = useState<"home" | "chat" | "community" | "resources" | "profile">("home");
  const [resourceSubTab, setResourceSubTab] = useState<"simplifier" | "translator" | "quiz" | "revision">("simplifier");

  // Dark Mode Support
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Dynamic Island States for iOS Preview
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [islandAlert, setIslandAlert] = useState<string | null>(
    "🔥 5-Day Study Streak Active! Click to expand."
  );

  // Collapsible ChatGPT/Gemini-Style Left Sidebar states for Desktop/Laptop
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  // Auto collapse sidebar on small laptops (< 1366px) for optimal chat-first layout
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        if (window.innerWidth < 1366) {
          setSidebarCollapsed(true);
        }
      };
      handleResize(); // run on mount
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);
  const [recentChats, setRecentChats] = useState([
    { id: "rc-1", title: "Newton's Laws of Motion 🪐", query: "Can you explain Newton's three laws of motion with daily life examples?" },
    { id: "rc-2", title: "Mitochondria Powerhouse 🔋", query: "Explain why Mitochondria is called the powerhouse of the cell and ATP synthesis." },
    { id: "rc-3", title: "Linear Equations Help 📐", query: "Give me 5 practice problems on linear equations in two variables." },
    { id: "rc-4", title: "Photosynthesis Diagram 🌿", query: "Help me draw or visualize a photosynthesis carbon cycle diagram." },
  ]);
  const [pinnedChats, setPinnedChats] = useState([
    { id: "pc-1", title: "JEE Physics Roadmap 🚀", query: "Create a 60-day study strategy plan for JEE Physics." },
    { id: "pc-2", title: "Organic Conversions 🧪", query: "Summarize the major organic conversions for Class 12 Chemistry." },
  ]);
  const [chatSearchQuery, setChatSearchQuery] = useState("");

  // Auto detect dark mode on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setDarkMode(isDark);
    }
  }, []);

  // Sync simulator tab changes with global activeTab (for seamless interaction inside device mockups)
  useEffect(() => {
    if (selectedDevice !== "desktop") {
      if (simulatorTab === "home") {
        setActiveTab("dashboard");
      } else if (simulatorTab === "chat") {
        setActiveTab("chat");
      } else if (simulatorTab === "community") {
        setActiveTab("community");
      } else if (simulatorTab === "resources") {
        // map resources sub-tab
        if (resourceSubTab === "simplifier") setActiveTab("simplifier");
        else if (resourceSubTab === "translator") setActiveTab("translator");
        else if (resourceSubTab === "quiz") setActiveTab("quiz");
        else if (resourceSubTab === "revision") setActiveTab("revision");
      }
    }
  }, [simulatorTab, resourceSubTab, selectedDevice]);

  const navigationItems = [
    { id: "dashboard", label: "Learning Dashboard", icon: LayoutDashboard, color: "text-indigo-600 bg-indigo-50 border-indigo-100" },
    { id: "chat", label: "AI Tutor Chat", icon: Sparkles, color: "text-indigo-600 bg-indigo-50 border-indigo-100" },
    { id: "simplifier", label: "Textbook Decoder", icon: BookOpen, color: "text-amber-600 bg-amber-50 border-amber-100" },
    { id: "translator", label: "Multilingual Dictionary", icon: Languages, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { id: "quiz", label: "Interactive Quizzes", icon: Award, color: "text-rose-600 bg-rose-50 border-rose-100" },
    { id: "revision", label: "Revision Hub", icon: BookMarked, color: "text-blue-600 bg-blue-50 border-blue-100" },
    { id: "learningHub", label: "Mini Games & Hub", icon: Gamepad2, color: "text-indigo-600 bg-indigo-50 border-indigo-100" },
    { id: "community", label: "Zenith Community", icon: Globe, color: "text-purple-600 bg-purple-50 border-purple-100" },
  ];

  const handleMenuTabSelect = (tab: string | null) => {
    if (!tab) return;
    if (tab === "community") {
      setActiveTab("community");
      setSimulatorTab("community");
    } else if (tab === "simplifier") {
      setActiveTab("simplifier");
      setSimulatorTab("resources");
      setResourceSubTab("simplifier");
    } else if (tab === "translator") {
      setActiveTab("translator");
      setSimulatorTab("resources");
      setResourceSubTab("translator");
    } else if (tab === "quiz") {
      setActiveTab("quiz");
      setSimulatorTab("resources");
      setResourceSubTab("quiz");
    } else if (tab === "revision") {
      setActiveTab("revision");
      setSimulatorTab("resources");
      setResourceSubTab("revision");
    } else if (tab === "learningHub") {
      setActiveTab("learningHub");
    } else if (tab === "signout") {
      localStorage.removeItem("zenith_auth_session");
      localStorage.removeItem("zenith_user_profile");
      setCurrentUser(null);
      setActiveMenuTab(null);
    } else {
      setActiveMenuTab(tab);
    }
  };

  const handleQuickChatSend = (query: string) => {
    setDashboardQuery(query);
    setActiveTab("chat");
    setSimulatorTab("chat");
    // Pulse dynamic island with notice
    setIslandAlert("🤖 AI Chat query received! Thinking...");
    setTimeout(() => {
      setIslandAlert("🔥 5-Day Study Streak Active! Click to expand.");
    }, 4000);
  };

  if (!currentUser || !currentUser.onboardingCompleted) {
    return (
      <div className={`min-h-screen flex flex-col antialiased ${darkMode ? "dark bg-slate-950 text-white" : "bg-slate-50"}`}>
        <AuthAndProfile
          currentUser={currentUser}
          onAuthChange={(user) => {
            setCurrentUser(user);
            if (user && user.onboardingCompleted) {
              setGrade(user.grade);
              setLanguage(user.preferredLanguage);
            }
          }}
          activeMenuTab={activeMenuTab}
          setActiveMenuTab={setActiveMenuTab}
        />
      </div>
    );
  }

  // Render sub-sections within the iPhone or Android mockups
  const renderSimulatedContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="p-3.5 space-y-4">
            {/* Short condensed mobile dashboard banner */}
            <div className="rounded-2xl bg-linear-to-r from-indigo-900 to-slate-900 p-4 text-white space-y-2 relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-indigo-500/10 rounded-full blur-xl" />
              <div className="inline-block px-2 py-0.5 bg-white/10 rounded-full text-[9px] font-bold text-indigo-200">
                Syllabus • {grade}
              </div>
              <h3 className="text-base font-bold">Hello, {currentUser.displayName.split(" ")[0]}!</h3>
              <p className="text-[10px] text-slate-300">Ready to level up in {subject} today?</p>
              
              <div className="flex gap-2 pt-1.5">
                <button 
                  onClick={() => setSimulatorTab("chat")}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-[9px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="h-2.5 w-2.5" />
                  <span>Ask AI</span>
                </button>
                <div className="px-2.5 py-1.5 bg-amber-500/20 text-amber-300 rounded-lg text-[9px] font-bold flex items-center gap-1">
                  <Zap className="h-2.5 w-2.5 fill-amber-300" />
                  <span>{currentUser.learningInterests.length || 2} Goals</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div 
                onClick={() => { setSimulatorTab("resources"); setResourceSubTab("simplifier"); }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-amber-500 mb-1" />
                <h4 className="text-[10px] font-bold">Textbook Decoder</h4>
                <p className="text-[8px] text-slate-400 mt-0.5 font-sans">Simplify text instantly</p>
              </div>

              <div 
                onClick={() => { setSimulatorTab("resources"); setResourceSubTab("translator"); }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl cursor-pointer"
              >
                <Languages className="h-4 w-4 text-emerald-500 mb-1" />
                <h4 className="text-[10px] font-bold">Translator</h4>
                <p className="text-[8px] text-slate-400 mt-0.5 font-sans">12 Indian languages</p>
              </div>

              <div 
                onClick={() => { setSimulatorTab("resources"); setResourceSubTab("quiz"); }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl cursor-pointer"
              >
                <Award className="h-4 w-4 text-rose-500 mb-1" />
                <h4 className="text-[10px] font-bold">Interactive Quizzes</h4>
                <p className="text-[8px] text-slate-400 mt-0.5 font-sans">Earn badges & rewards</p>
              </div>

              <div 
                onClick={() => { setSimulatorTab("resources"); setResourceSubTab("revision"); }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl cursor-pointer"
              >
                <BookMarked className="h-4 w-4 text-blue-500 mb-1" />
                <h4 className="text-[10px] font-bold">Revision Hub</h4>
                <p className="text-[8px] text-slate-400 mt-0.5 font-sans">Flashcards & cheatsheets</p>
              </div>
            </div>

            {/* Streak card for mobile */}
            <div className="bg-amber-50 dark:bg-slate-900/40 border border-amber-100 dark:border-slate-800 p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-600">
                  <Zap className="h-4 w-4 fill-amber-500" />
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-800 dark:text-slate-200">5-Day Learning Streak!</h4>
                  <p className="text-[8px] text-slate-400 font-sans">Keep it up to earn the Streak Master Badge!</p>
                </div>
              </div>
              <span className="text-[9px] font-black text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded">🔥 5d</span>
            </div>

            {/* Upcoming exam reminder */}
            <div className="bg-rose-50 dark:bg-slate-900/40 border border-rose-100 dark:border-slate-800 p-3 rounded-xl flex items-center gap-2.5">
              <span className="text-base shrink-0">📅</span>
              <div className="flex-1">
                <h4 className="text-[10px] font-bold text-slate-800 dark:text-slate-200">Science Midterms in 3 days</h4>
                <p className="text-[8px] text-slate-400 font-sans">Recommended action: Try the Revision Hub flashcards!</p>
              </div>
            </div>
          </div>
        );

      case "chat":
        return (
          <div className="h-full flex flex-col bg-white dark:bg-slate-950 overflow-hidden">
            <TutorChat
              subject={subject}
              grade={grade}
              language={language}
              voicePreset={voicePreset}
              forceBrowserTTS={forceBrowserTTS}
              currentUser={currentUser}
              onMenuTabSelect={handleMenuTabSelect}
              initialQuery={dashboardQuery}
              onClearInitialQuery={() => setDashboardQuery("")}
            />
          </div>
        );

      case "simplifier":
        return (
          <div className="p-3.5 space-y-4">
            <TextbookSimplifier grade={grade} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
          </div>
        );

      case "translator":
        return (
          <div className="p-3.5 space-y-4">
            <Translator currentLanguage={language} onLanguageChange={setLanguage} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
          </div>
        );

      case "quiz":
        return (
          <div className="p-3.5 space-y-4">
            <QuizStation subject={subject} grade={grade} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
          </div>
        );

      case "revision":
        return (
          <div className="p-3.5 space-y-4">
            <RevisionHub subject={subject} grade={grade} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
          </div>
        );

      case "community":
        return (
          <div className="h-full bg-slate-50 dark:bg-slate-950 overflow-y-auto">
            <CommunityPage />
          </div>
        );

      case "learningHub":
        return (
          <div className="p-3.5 space-y-4">
            <LearningHub />
          </div>
        );

      default:
        return <div className="p-4 text-center">Section active inside mockup frame.</div>;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col antialiased transition-colors duration-300 ${darkMode ? "dark bg-[#090D16] text-slate-100" : "bg-[#F8FAFC] text-slate-900"}`}>
      
      {/* Dynamic Global Configuration Header (Custom styled top action panel) */}
      <ZenithHeader
        subject={subject}
        onSubjectChange={setSubject}
        grade={grade}
        onGradeChange={setGrade}
        language={language}
        onLanguageChange={setLanguage}
        voicePreset={voicePreset}
        onVoicePresetChange={setVoicePreset}
        forceBrowserTTS={forceBrowserTTS}
        onForceBrowserTTSChange={setForceBrowserTTS}
        currentUser={currentUser}
        onMenuTabSelect={handleMenuTabSelect}
        onToggleMobileSidebar={() => setMobileDrawerOpen(!mobileDrawerOpen)}
        onSignOut={() => {
          localStorage.removeItem("zenith_auth_session");
          localStorage.removeItem("zenith_user_profile");
          setCurrentUser(null);
          setActiveMenuTab(null);
        }}
      />

      {/* --- PLATFORM / DEVICE EXPERIENCE SWITCHER HUB --- */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md sticky top-[72px] z-30 py-2.5 px-3 sm:px-4 shadow-2xs w-full overflow-x-hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">Platform Experience Center</span>
            <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
          </div>

          <div className="flex flex-wrap items-center gap-2 max-w-full">
            {/* Laptop Default view */}
            <button
              onClick={() => { setSelectedDevice("desktop"); setActiveTab("dashboard"); }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedDevice === "desktop"
                  ? "bg-indigo-600 text-white shadow-xs scale-[1.01]"
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              <Laptop className="h-3.5 w-3.5" />
              <span>💻 Web App (Default)</span>
            </button>

            {/* iOS frame view */}
            <button
              onClick={() => { setSelectedDevice("iphone"); setSimulatorTab("home"); }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedDevice === "iphone"
                  ? "bg-indigo-600 text-white shadow-xs scale-[1.01]"
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5 text-blue-500" />
              <span>📱 iPhone</span>
            </button>

            {/* Android frame view */}
            <button
              onClick={() => { setSelectedDevice("android"); setSimulatorTab("home"); }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedDevice === "android"
                  ? "bg-indigo-600 text-white shadow-xs scale-[1.01]"
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5 text-emerald-500" />
              <span>🤖 Pixel</span>
            </button>

            {/* iPad view */}
            <button
              onClick={() => { setSelectedDevice("ipad"); setSimulatorTab("chat"); }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedDevice === "ipad"
                  ? "bg-indigo-600 text-white shadow-xs scale-[1.01]"
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
              <span>iPad</span>
            </button>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

            {/* Dark mode switcher */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Educational Application Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col gap-6 overflow-x-hidden">
        
        {/* Active view switcher based on device layout mode selection */}
        {selectedDevice === "desktop" ? (
          /* --- NATIVE FULL RESPONSIVE DESKTOP WEBSITE LAYOUT WITH COLLAPSIBLE SIDEBAR & MOBILE DRAWER --- */
          <div className="flex gap-6 items-stretch animate-fadeIn w-full relative" id="desktop-web-view-mode">
            
            {/* Collapsible left sidebar (Gemini/ChatGPT style) - Visible on large screens (lg:) */}
            <motion.div 
              animate={{ width: sidebarCollapsed ? "64px" : "280px" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="hidden lg:flex bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs p-3.5 flex-col shrink-0 overflow-hidden h-[calc(100vh-140px)] min-h-[680px] sticky top-6 self-start select-none"
            >
              {/* Sidebar Header */}
              <div className="flex items-center justify-between gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                {!sidebarCollapsed ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2"
                  >
                    <ZenithLogo className="h-8 w-8 shrink-0" />
                    <span className="font-bold text-slate-800 dark:text-slate-100 tracking-tight font-display text-base">
                      ZenithGPT
                    </span>
                  </motion.div>
                ) : (
                  <ZenithLogo className="h-8 w-8 mx-auto shrink-0" />
                )}

                <button 
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                  {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                </button>
              </div>

              {/* New Chat Button */}
              <button
                onClick={() => {
                  setDashboardQuery("");
                  setActiveTab("chat");
                  if (sidebarCollapsed) setSidebarCollapsed(false);
                }}
                className={`flex items-center justify-center gap-2 border border-dashed border-indigo-200 dark:border-indigo-800/60 p-2.5 rounded-xl hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold transition-all mb-4 cursor-pointer w-full ${
                  sidebarCollapsed ? "px-0 justify-center" : ""
                }`}
                title="Start New Chat"
              >
                <Plus className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span>New Chat session</span>}
              </button>

              {/* Search chats */}
              {!sidebarCollapsed && (
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search recent chats..."
                    value={chatSearchQuery}
                    onChange={(e) => setChatSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 pl-9 pr-3 py-1.5 rounded-xl text-xs text-slate-700 dark:text-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans"
                  />
                </div>
              )}

              {/* Scrollable navigation and chat history area */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                {/* Navigation Tab Links (Integrated inside sidebar) */}
                <div className="space-y-1">
                  {!sidebarCollapsed && (
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-2 mb-1.5">
                      Menu
                    </p>
                  )}
                  {navigationItems.map((item) => {
                    const isActive = activeTab === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id as ActiveTabType)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                        title={item.label}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                        {!sidebarCollapsed && (
                          <span className="truncate text-left">{item.label}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Pinned Chats */}
                {!sidebarCollapsed && pinnedChats.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-2 flex items-center gap-1 mb-1">
                      <Pin className="h-2.5 w-2.5 rotate-45" />
                      <span>Pinned</span>
                    </p>
                    {pinnedChats
                      .filter(chat => chat.title.toLowerCase().includes(chatSearchQuery.toLowerCase()))
                      .map((chat) => (
                        <div
                          key={chat.id}
                          onClick={() => {
                            setDashboardQuery(chat.query);
                            setActiveTab("chat");
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 truncate transition-colors group cursor-pointer"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <MessageSquare className="h-3.5 w-3.5 text-indigo-500/80 shrink-0" />
                            <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{chat.title}</span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setPinnedChats(pinnedChats.filter(p => p.id !== chat.id));
                            }}
                            className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-rose-500 shrink-0 cursor-pointer"
                            title="Unpin"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                {/* Recent Chats */}
                {!sidebarCollapsed && recentChats.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-2 flex items-center gap-1 mb-1">
                      <History className="h-2.5 w-2.5" />
                      <span>Recent</span>
                    </p>
                    {recentChats
                      .filter(chat => chat.title.toLowerCase().includes(chatSearchQuery.toLowerCase()))
                      .map((chat) => (
                        <div
                          key={chat.id}
                          onClick={() => {
                            setDashboardQuery(chat.query);
                            setActiveTab("chat");
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 truncate transition-colors group cursor-pointer"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <MessageSquare className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{chat.title}</span>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const exists = pinnedChats.find(p => p.title === chat.title);
                                if (!exists) {
                                  setPinnedChats([...pinnedChats, { id: `pc-${Date.now()}`, title: chat.title, query: chat.query }]);
                                }
                              }}
                              className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-indigo-600 cursor-pointer"
                              title="Pin Session"
                            >
                              <Pin className="h-3 w-3 rotate-45" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setRecentChats(recentChats.filter(r => r.id !== chat.id));
                              }}
                              className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                              title="Delete Session"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Sidebar Footer */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-auto space-y-2 shrink-0">
                <div className={`flex items-center gap-3 ${sidebarCollapsed ? "justify-center" : "px-1"}`}>
                  <div className="h-8 w-8 rounded-full bg-linear-to-r from-indigo-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-xs shrink-0">
                    {currentUser.displayName.charAt(0)}
                  </div>
                  {!sidebarCollapsed && (
                    <div className="truncate flex-1">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight truncate">
                        {currentUser.displayName}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {currentUser.preferredLanguage}
                      </p>
                    </div>
                  )}
                </div>

                {!sidebarCollapsed && (
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2 rounded-xl text-[10px]">
                    <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                      <Zap className="h-3 w-3 fill-amber-500" />
                      <span>Level 5 Guru</span>
                    </div>
                    <span className="text-slate-400">1,240 XP</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* MOBILE / TABLET OFF-SCREEN DRAWER OVERLAY (< lg screens) */}
            <AnimatePresence>
              {mobileDrawerOpen && (
                <>
                  {/* Backdrop Overlay */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileDrawerOpen(false)}
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 lg:hidden cursor-pointer"
                  />
                  
                  {/* Drawer Content */}
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="fixed inset-y-0 left-0 w-[85vw] max-w-xs bg-white dark:bg-slate-900 z-50 shadow-2xl p-4 flex flex-col h-full lg:hidden overflow-y-auto select-none"
                  >
                    {/* Drawer Header */}
                    <div className="flex items-center justify-between gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <ZenithLogo className="h-8 w-8 shrink-0" />
                        <span className="font-bold text-slate-800 dark:text-slate-100 tracking-tight font-display text-base">
                          ZenithGPT Menu
                        </span>
                      </div>
                      <button
                        onClick={() => setMobileDrawerOpen(false)}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        title="Close Navigation Drawer"
                      >
                        <PanelLeftClose className="h-5 w-5" />
                      </button>
                    </div>

                    {/* New Chat Button */}
                    <button
                      onClick={() => {
                        setDashboardQuery("");
                        setActiveTab("chat");
                        setMobileDrawerOpen(false);
                      }}
                      className="flex items-center justify-center gap-2 border border-dashed border-indigo-200 dark:border-indigo-800/60 p-2.5 rounded-xl hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold transition-all mb-4 cursor-pointer w-full"
                    >
                      <Plus className="h-4 w-4 shrink-0" />
                      <span>New Chat session</span>
                    </button>

                    {/* Search chats */}
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search recent chats..."
                        value={chatSearchQuery}
                        onChange={(e) => setChatSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 pl-9 pr-3 py-1.5 rounded-xl text-xs text-slate-700 dark:text-slate-200 focus:outline-hidden focus:border-indigo-500 font-sans"
                      />
                    </div>

                    {/* Navigation Links */}
                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-2 mb-1.5">
                          Menu Navigation
                        </p>
                        {navigationItems.map((item) => {
                          const isActive = activeTab === item.id;
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveTab(item.id as ActiveTabType);
                                setMobileDrawerOpen(false);
                              }}
                              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                isActive
                                  ? "bg-indigo-600 text-white shadow-xs"
                                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                              }`}
                            >
                              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                              <span className="truncate text-left">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Pinned Chats */}
                      {pinnedChats.length > 0 && (
                        <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-2 flex items-center gap-1 mb-1">
                            <Pin className="h-2.5 w-2.5 rotate-45" />
                            <span>Pinned</span>
                          </p>
                          {pinnedChats
                            .filter(chat => chat.title.toLowerCase().includes(chatSearchQuery.toLowerCase()))
                            .map((chat) => (
                              <div
                                key={chat.id}
                                onClick={() => {
                                  setDashboardQuery(chat.query);
                                  setActiveTab("chat");
                                  setMobileDrawerOpen(false);
                                }}
                                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 truncate transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <MessageSquare className="h-3.5 w-3.5 text-indigo-500/80 shrink-0" />
                                  <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{chat.title}</span>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}

                      {/* Recent Chats */}
                      {recentChats.length > 0 && (
                        <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-2 flex items-center gap-1 mb-1">
                            <History className="h-2.5 w-2.5" />
                            <span>Recent Sessions</span>
                          </p>
                          {recentChats
                            .filter(chat => chat.title.toLowerCase().includes(chatSearchQuery.toLowerCase()))
                            .map((chat) => (
                              <div
                                key={chat.id}
                                onClick={() => {
                                  setDashboardQuery(chat.query);
                                  setActiveTab("chat");
                                  setMobileDrawerOpen(false);
                                }}
                                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 truncate transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-2 truncate">
                                  <MessageSquare className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{chat.title}</span>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>

                    {/* Drawer Footer */}
                    {currentUser && (
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-auto space-y-2 shrink-0">
                        <div className="flex items-center gap-3 px-1">
                          <div className="h-8 w-8 rounded-full bg-linear-to-r from-indigo-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-xs shrink-0">
                            {currentUser.displayName.charAt(0)}
                          </div>
                          <div className="truncate flex-1">
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight truncate">
                              {currentUser.displayName}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                              {currentUser.preferredLanguage}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Main content pane */}
            <div className="flex-1 flex flex-col gap-6 min-w-0 w-full overflow-hidden">
              {/* Dynamic Status / Syllabus Indicator */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex gap-3 items-center">
                  <div className="h-9 w-9 bg-indigo-50 dark:bg-slate-800 border border-indigo-100/60 dark:border-slate-700 rounded-xl flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 font-display leading-tight">
                      Personalized Syllabus Engine Active
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                      ZenithGPT is configured for <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{grade}</strong> studying <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{subject}</strong>.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs bg-emerald-50 dark:bg-slate-800/40 text-emerald-800 dark:text-emerald-400 border border-emerald-100/60 dark:border-slate-800 px-3.5 py-1.5 rounded-xl font-bold font-sans">
                  <Shield className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Inclusive Learning Mode Active</span>
                </div>
              </div>

              {/* PREMIUM BRAND REDESIGN NAVIGATION HUB (MATCHING THE UPLOADED REFERENCE DESIGN) */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-xs space-y-3.5" id="zenith-top-navigation-hub">
                {/* 6 core blocks row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                  {/* AI Tutor Chat */}
                  <button
                    onClick={() => setActiveTab("chat")}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 min-h-[135px] transition-all duration-250 hover:scale-[1.02] hover:shadow-xs cursor-pointer ${
                      activeTab === "chat"
                        ? "bg-indigo-600 text-white shadow-md border-transparent"
                        : "bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <Sparkles className={`h-6 w-6 shrink-0 ${activeTab === "chat" ? "text-white animate-pulse" : "text-indigo-600 dark:text-indigo-400"}`} />
                    <span className="text-xs font-bold leading-tight tracking-tight font-sans">
                      AI Tutor<br />Chat
                    </span>
                  </button>

                  {/* Textbook Decoder */}
                  <button
                    onClick={() => setActiveTab("simplifier")}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 min-h-[135px] transition-all duration-250 hover:scale-[1.02] hover:shadow-xs cursor-pointer ${
                      activeTab === "simplifier"
                        ? "bg-indigo-600 text-white shadow-md border-transparent"
                        : "bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <BookOpen className={`h-6 w-6 shrink-0 ${activeTab === "simplifier" ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
                    <span className="text-xs font-bold leading-tight tracking-tight font-sans">
                      Textbook<br />Decoder
                    </span>
                  </button>

                  {/* Multilingual Dictionary */}
                  <button
                    onClick={() => setActiveTab("translator")}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 min-h-[135px] transition-all duration-250 hover:scale-[1.02] hover:shadow-xs cursor-pointer ${
                      activeTab === "translator"
                        ? "bg-indigo-600 text-white shadow-md border-transparent"
                        : "bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <Languages className={`h-6 w-6 shrink-0 ${activeTab === "translator" ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
                    <span className="text-xs font-bold leading-tight tracking-tight font-sans">
                      Multilingual<br />Dictionary
                    </span>
                  </button>

                  {/* Interactive Quizzes */}
                  <button
                    onClick={() => setActiveTab("quiz")}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 min-h-[135px] transition-all duration-250 hover:scale-[1.02] hover:shadow-xs cursor-pointer ${
                      activeTab === "quiz"
                        ? "bg-indigo-600 text-white shadow-md border-transparent"
                        : "bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <Award className={`h-6 w-6 shrink-0 ${activeTab === "quiz" ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
                    <span className="text-xs font-bold leading-tight tracking-tight font-sans">
                      Interactive<br />Quizzes
                    </span>
                  </button>

                  {/* Revision Hub */}
                  <button
                    onClick={() => setActiveTab("revision")}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 min-h-[135px] transition-all duration-250 hover:scale-[1.02] hover:shadow-xs cursor-pointer ${
                      activeTab === "revision"
                        ? "bg-indigo-600 text-white shadow-md border-transparent"
                        : "bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <BookMarked className={`h-6 w-6 shrink-0 ${activeTab === "revision" ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
                    <span className="text-xs font-bold leading-tight tracking-tight font-sans">
                      Revision<br />Hub
                    </span>
                  </button>

                  {/* Mini Games & Learning Hub */}
                  <button
                    onClick={() => setActiveTab("learningHub")}
                    className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 min-h-[135px] transition-all duration-250 hover:scale-[1.02] hover:shadow-xs cursor-pointer ${
                      activeTab === "learningHub"
                        ? "bg-indigo-600 text-white shadow-md border-transparent"
                        : "bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <Gamepad2 className={`h-6 w-6 shrink-0 ${activeTab === "learningHub" ? "text-white" : "text-slate-400 dark:text-slate-500"}`} />
                    <span className="text-xs font-bold leading-tight tracking-tight font-sans font-medium">
                      Mini Games &amp;<br />Learning Hub
                    </span>
                  </button>
                </div>

                {/* Zenith Community (Row 2, full width) */}
                <button
                  onClick={() => setActiveTab("community")}
                  className={`w-full p-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold transition-all duration-250 hover:scale-[1.005] hover:shadow-xs cursor-pointer ${
                    activeTab === "community"
                      ? "bg-indigo-600 text-white shadow-md border-transparent"
                      : "bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <Globe className={`h-4.5 w-4.5 shrink-0 ${activeTab === "community" ? "text-white" : "text-indigo-600 dark:text-indigo-400"}`} />
                  <span className="font-display">Zenith Community</span>
                </button>
              </div>

              {/* Active Tab rendering */}
              <div className="flex-1 min-h-[680px] min-w-0 w-full flex flex-col">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2 }}
                    className="w-full min-w-0 flex-1 flex flex-col h-full"
                  >
                    {activeTab === "dashboard" && (
                      <LearningDashboard
                        currentUser={currentUser}
                        subject={subject}
                        onSubjectChange={setSubject}
                        grade={grade}
                        language={language}
                        onTabSelect={(t) => setActiveTab(t)}
                        onQuickChatSend={handleQuickChatSend}
                      />
                    )}
                    {activeTab === "chat" && (
                      <TutorChat
                        subject={subject}
                        grade={grade}
                        language={language}
                        voicePreset={voicePreset}
                        forceBrowserTTS={forceBrowserTTS}
                        currentUser={currentUser}
                        onMenuTabSelect={handleMenuTabSelect}
                        initialQuery={dashboardQuery}
                        onClearInitialQuery={() => setDashboardQuery("")}
                      />
                    )}
                    {activeTab === "simplifier" && (
                      <TextbookSimplifier grade={grade} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
                    )}
                    {activeTab === "translator" && (
                      <Translator currentLanguage={language} onLanguageChange={setLanguage} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
                    )}
                    {activeTab === "quiz" && (
                      <QuizStation subject={subject} grade={grade} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
                    )}
                    {activeTab === "revision" && (
                      <RevisionHub subject={subject} grade={grade} voicePreset={voicePreset} forceBrowserTTS={forceBrowserTTS} />
                    )}
                    {activeTab === "learningHub" && <LearningHub />}
                    {activeTab === "community" && <CommunityPage />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        ) : selectedDevice === "iphone" ? (
          /* --- HIGH FIDELITY IPHONE 15 PRO (iOS HIG) PREVIEW CONTAINER --- */
          <div className="flex justify-center items-center py-4 animate-fadeIn" id="iphone-simulator-view">
            <div className="relative w-[395px] h-[812px] bg-slate-900 rounded-[55px] border-[11px] border-zinc-900 shadow-2xl overflow-hidden flex flex-col justify-between">
              
              {/* iOS Status Bar (Clock, Cellular, Wifi, Battery) */}
              <div className="px-6 pt-3 pb-1.5 bg-white/10 dark:bg-black/20 backdrop-blur-md flex justify-between items-center text-[11px] font-black tracking-tight text-slate-800 dark:text-slate-100 select-none z-50">
                <span>9:41</span>
                
                {/* INTERACTIVE DYNAMIC ISLAND */}
                <div 
                  onClick={() => setIslandExpanded(!islandExpanded)}
                  className={`absolute left-1/2 -translate-x-1/2 bg-black rounded-full flex items-center justify-center transition-all duration-300 z-50 cursor-pointer overflow-hidden shadow-md ${
                    islandExpanded 
                      ? "top-1.5 w-[290px] h-[58px] px-3.5 py-2.5 text-[10px] text-left text-white" 
                      : "top-2 w-[105px] h-[22px] px-1 text-[8px] text-center"
                  }`}
                >
                  {islandExpanded ? (
                    <div className="flex justify-between items-center w-full">
                      <div className="flex items-center gap-2.5">
                        <div className="h-7.5 w-7.5 bg-indigo-600 rounded-lg flex items-center justify-center font-black text-xs text-white shadow-sm">Z</div>
                        <div>
                          <p className="font-extrabold text-indigo-200 text-[10px] tracking-wide leading-tight">Streak active 🔥 5d</p>
                          <p className="text-[9px] text-slate-300 font-semibold truncate max-w-[170px] leading-tight">Level 4 Learner: +250 XP earned today</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-bold bg-white/20 px-2 py-1 rounded-lg">Close</span>
                    </div>
                  ) : (
                    <span className="text-[7.5px] font-bold text-indigo-300 truncate tracking-tight">
                      {islandAlert ? "🔥 ZenithGPT" : "••••"}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                  <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c3.9 3.89 10.21 3.89 14.1 0l1.72-1.72c1.23-1.54 1.97-3.49 1.97-5.61 0-4.97-4.03-9-9-9z"/></svg>
                  <div className="w-5 h-2.5 border border-slate-800 dark:border-white rounded-xs p-0.5 flex items-center"><div className="bg-slate-800 dark:bg-white h-full w-[85%] rounded-2xs" /></div>
                </div>
              </div>

              {/* iOS Translucent Header */}
              <div className="px-4 py-2.5 bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md flex justify-between items-center z-30 shrink-0">
                <span className="text-xs font-black text-indigo-900 dark:text-indigo-400 font-display">ZenithGPT Mobile</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-lg">
                    {grade}
                  </span>
                </div>
              </div>

              {/* iOS Active Simulated Content Screen Area */}
              <div className="flex-1 bg-slate-50 dark:bg-[#0c0f17] overflow-y-auto overflow-x-hidden relative flex flex-col">
                {renderSimulatedContent()}
              </div>

              {/* iOS Mobile Tab Navigation Bar */}
              <div className="bg-white/80 dark:bg-slate-900/80 border-t border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md p-2.5 flex justify-around items-center select-none z-40 shrink-0">
                <button 
                  onClick={() => setSimulatorTab("home")}
                  className={`flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${simulatorTab === "home" ? "text-indigo-600" : "text-slate-400"}`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="text-[8px] font-bold">Home</span>
                </button>

                <button 
                  onClick={() => setSimulatorTab("chat")}
                  className={`flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${simulatorTab === "chat" ? "text-indigo-600" : "text-slate-400"}`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span className="text-[8px] font-bold">AI Tutor</span>
                </button>

                <button 
                  onClick={() => setSimulatorTab("community")}
                  className={`flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${simulatorTab === "community" ? "text-indigo-600" : "text-slate-400"}`}
                >
                  <Globe className="h-4 w-4" />
                  <span className="text-[8px] font-bold">Feed</span>
                </button>

                <button 
                  onClick={() => setSimulatorTab("resources")}
                  className={`flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${simulatorTab === "resources" ? "text-indigo-600" : "text-slate-400"}`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span className="text-[8px] font-bold">Resources</span>
                </button>

                <button 
                  onClick={() => { setSimulatorTab("home"); handleMenuTabSelect("profile"); }}
                  className={`flex flex-col items-center gap-0.5 transition-colors cursor-pointer text-slate-400`}
                >
                  <User className="h-4 w-4" />
                  <span className="text-[8px] font-bold">Profile</span>
                </button>
              </div>

              {/* iOS Home Indicator Bar */}
              <div className="bg-white/85 dark:bg-slate-900/85 pb-1 flex justify-center shrink-0">
                <div 
                  onClick={() => setSimulatorTab("home")}
                  className="w-28 h-1 bg-slate-300 dark:bg-slate-700 rounded-full cursor-pointer hover:bg-slate-400" 
                  title="Return to Mobile Home"
                />
              </div>

            </div>
          </div>
        ) : selectedDevice === "android" ? (
          /* --- NATIVE GOOGLE PIXEL 8 (MATERIAL DESIGN 3) PREVIEW --- */
          <div className="flex justify-center items-center py-4 animate-fadeIn" id="android-simulator-view">
            <div className="relative w-[398px] h-[816px] bg-slate-950 rounded-[48px] border-[10px] border-zinc-800 shadow-2xl overflow-hidden flex flex-col justify-between">
              
              {/* Android Top Notification Rail */}
              <div className="px-5 pt-3 pb-1 bg-indigo-900 dark:bg-black text-[10px] text-white/90 font-bold flex justify-between items-center tracking-tight select-none z-50">
                <span>9:30 AM</span>
                
                {/* Punch hole camera cutout */}
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-4.5 h-4.5 bg-black rounded-full" />

                <div className="flex items-center gap-1.5">
                  <span>📶 5G</span>
                  <span>🔋 96%</span>
                </div>
              </div>

              {/* Android Material App Bar */}
              <div className="px-4 py-3 bg-indigo-900 dark:bg-[#121318] text-white flex justify-between items-center shadow-xs shrink-0 z-30">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 bg-white/20 rounded-md flex items-center justify-center text-xs">🎓</div>
                  <span className="text-xs font-bold uppercase tracking-wider">ZenithGPT MD3</span>
                </div>
                <span className="text-[9px] font-bold bg-white/10 px-2 py-0.5 rounded-full">{subject}</span>
              </div>

              {/* Simulated Screen Body Area */}
              <div className="flex-1 bg-[#F3F4F9] dark:bg-[#121318] overflow-y-auto overflow-x-hidden relative flex flex-col">
                {renderSimulatedContent()}

                {/* Material 3 Floating Action Button for active AI tutor chat */}
                {simulatorTab !== "chat" && (
                  <button
                    onClick={() => setSimulatorTab("chat")}
                    className="absolute bottom-4 right-4 h-12 w-12 bg-[#D3E3FD] dark:bg-[#3B485F] text-[#041E49] dark:text-[#D3E3FD] rounded-2xl shadow-lg flex items-center justify-center hover:scale-105 transition-all z-50 cursor-pointer border-none"
                    title="Veds AI Concierge Chat"
                  >
                    <Sparkles className="h-5.5 w-5.5 animate-bounce" />
                  </button>
                )}
              </div>

              {/* Android Material 3 Bottom Navigation bar */}
              <div className="bg-[#EDF0F7] dark:bg-[#1E2025] py-2 px-3 flex justify-around items-center select-none z-40 shrink-0 border-t border-slate-200 dark:border-slate-800">
                <button 
                  onClick={() => setSimulatorTab("home")}
                  className="flex flex-col items-center gap-0.5 transition-all cursor-pointer group"
                >
                  <div className={`px-4 py-1 rounded-full transition-all flex items-center justify-center ${simulatorTab === "home" ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#3B485F] dark:text-[#D3E3FD]" : "text-slate-500 hover:bg-slate-200/50"}`}>
                    <LayoutDashboard className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-[9px] font-bold mt-0.5 text-slate-700 dark:text-slate-300">Home</span>
                </button>

                <button 
                  onClick={() => setSimulatorTab("chat")}
                  className="flex flex-col items-center gap-0.5 transition-all cursor-pointer group"
                >
                  <div className={`px-4 py-1 rounded-full transition-all flex items-center justify-center ${simulatorTab === "chat" ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#3B485F] dark:text-[#D3E3FD]" : "text-slate-500 hover:bg-slate-200/50"}`}>
                    <Sparkles className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-[9px] font-bold mt-0.5 text-slate-700 dark:text-slate-300">AI Tutor</span>
                </button>

                <button 
                  onClick={() => setSimulatorTab("community")}
                  className="flex flex-col items-center gap-0.5 transition-all cursor-pointer group"
                >
                  <div className={`px-4 py-1 rounded-full transition-all flex items-center justify-center ${simulatorTab === "community" ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#3B485F] dark:text-[#D3E3FD]" : "text-slate-500 hover:bg-slate-200/50"}`}>
                    <Globe className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-[9px] font-bold mt-0.5 text-slate-700 dark:text-slate-300">Feed</span>
                </button>

                <button 
                  onClick={() => setSimulatorTab("resources")}
                  className="flex flex-col items-center gap-0.5 transition-all cursor-pointer group"
                >
                  <div className={`px-4 py-1 rounded-full transition-all flex items-center justify-center ${simulatorTab === "resources" ? "bg-[#D3E3FD] text-[#041E49] dark:bg-[#3B485F] dark:text-[#D3E3FD]" : "text-slate-500 hover:bg-slate-200/50"}`}>
                    <BookOpen className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-[9px] font-bold mt-0.5 text-slate-700 dark:text-slate-300">Resources</span>
                </button>
              </div>

              {/* Android Soft Button keys */}
              <div className="bg-[#EDF0F7] dark:bg-[#1E2025] pb-1.5 flex justify-center items-center shrink-0">
                <div className="w-16 h-1 bg-slate-400 dark:bg-slate-600 rounded-full" />
              </div>

            </div>
          </div>
        ) : (
          /* --- HIGH FIDELITY IPAD PRO LANDSCAPE (SPLIT VIEW) PREVIEW --- */
          <div className="flex justify-center items-center py-4 animate-fadeIn" id="ipad-simulator-view">
            <div className="relative w-[950px] h-[650px] bg-slate-900 rounded-[36px] border-[14px] border-slate-900 shadow-2xl overflow-hidden flex flex-col justify-between">
              
              {/* iPad Top status bar */}
              <div className="px-6 py-2 bg-[#F8FAFC] dark:bg-slate-950 border-b border-slate-200/50 dark:border-slate-800/50 flex justify-between items-center text-xs font-extrabold text-slate-700 dark:text-slate-300 select-none shrink-0 z-30">
                <span>9:41 AM • Tue Jul 21</span>
                
                <div className="h-3.5 w-3.5 bg-black rounded-full absolute top-1.5 left-1/2 -translate-x-1/2" />

                <div className="flex items-center gap-2">
                  <span>Syllabus Engine Active • {grade}</span>
                  <div className="w-6 h-3 bg-emerald-500 rounded-full animate-pulse" />
                </div>
              </div>

              {/* iPad Landscape Split Screen Body */}
              <div className="flex-1 bg-slate-50 dark:bg-slate-900 flex overflow-hidden">
                
                {/* Left Panel: Course Syllabus/Notebook or widgets (width 35%) */}
                <div className="w-[35%] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 p-4 space-y-4 overflow-y-auto">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-2 flex justify-between items-center">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 font-display">Study Hub Notebook</h3>
                    <span className="text-[10px] font-bold bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 px-2.5 py-0.5 rounded-lg">{subject}</span>
                  </div>

                  {/* Continuing syllabus units */}
                  <div className="space-y-2.5">
                    <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-150/80 dark:border-slate-800">
                      <p className="text-[9px] font-black uppercase tracking-wide text-indigo-600">Active Unit</p>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">Calculus Fundamentals: Derivatives</h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-1">Reviewing limits, slope formulas, tangents, and rate of continuous change.</p>
                      <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mt-2.5 overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: "65%" }} />
                      </div>
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">📚</span>
                        <div>
                          <h5 className="text-[10px] font-extrabold text-slate-700 dark:text-slate-300">Chemistry Unit I</h5>
                          <p className="text-[8px] text-slate-400 font-sans">Formula sheet & revision flashcards</p>
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">📝</span>
                        <div>
                          <h5 className="text-[10px] font-extrabold text-slate-700 dark:text-slate-300">Physics Motion Laws</h5>
                          <p className="text-[8px] text-slate-400 font-sans">Newtonian mechanics and equations</p>
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                  </div>

                  {/* Daily streak status */}
                  <div className="bg-amber-50 dark:bg-slate-900/60 border border-amber-100 dark:border-slate-800 p-3 rounded-xl">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4.5 w-4.5 text-amber-500 fill-amber-500" />
                      <div>
                        <h4 className="text-[11px] font-bold text-slate-800 dark:text-slate-200">5 Days Streak Mastered!</h4>
                        <p className="text-[8px] text-slate-400 font-sans">Complete a quiz today to extend streak to 6 days.</p>
                      </div>
                    </div>
                  </div>

                  {/* Curated Resources shortcuts */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Quick App Shortcuts</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => { setSelectedDevice("desktop"); setActiveTab("simplifier"); }} className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-left text-[9px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                        📖 Textbook Decoder
                      </button>
                      <button onClick={() => { setSelectedDevice("desktop"); setActiveTab("translator"); }} className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-left text-[9px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                        🌐 Multilingual Dict
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Panel: Large Workspace Chat (width 65%) */}
                <div className="w-[65%] h-full flex flex-col bg-white dark:bg-slate-950">
                  <TutorChat
                    subject={subject}
                    grade={grade}
                    language={language}
                    voicePreset={voicePreset}
                    forceBrowserTTS={forceBrowserTTS}
                    currentUser={currentUser}
                    onMenuTabSelect={handleMenuTabSelect}
                    initialQuery={dashboardQuery}
                    onClearInitialQuery={() => setDashboardQuery("")}
                  />
                </div>

              </div>

              {/* iPad Pro Home Indicator Bar */}
              <div className="bg-slate-50 dark:bg-slate-950 pb-2 flex justify-center shrink-0">
                <div 
                  onClick={() => { setSelectedDevice("desktop"); setActiveTab("dashboard"); }}
                  className="w-36 h-1.5 bg-slate-400 dark:bg-slate-700 rounded-full cursor-pointer hover:bg-slate-500" 
                  title="Return to Desktop View"
                />
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Profile Details Dialog Settings */}
      <AuthAndProfile
        currentUser={currentUser}
        onAuthChange={(user) => {
          setCurrentUser(user);
          if (user && user.onboardingCompleted) {
            setGrade(user.grade);
            setLanguage(user.preferredLanguage);
          }
        }}
        activeMenuTab={activeMenuTab}
        setActiveMenuTab={setActiveMenuTab}
        onPreferencesChange={(g, l) => {
          setGrade(g);
          setLanguage(l);
        }}
      />
    </div>
  );
}
