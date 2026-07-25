import React, { useState, useEffect, useRef } from "react";
import { 
  User, Mail, FileUp, Check, AlertCircle, Loader2, LogOut, BookOpen, 
  Award, Sparkles, Languages, Bell, HelpCircle, Heart, Bookmark, 
  MapPin, Calendar, ChevronRight, Info, Camera, Globe, GraduationCap, 
  Trash2, Search, X, Shield, Star, BookMarked, Gamepad2, ArrowRight, UserCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { UserProfile, SavedItem, AppNotification, LearningStats, SubjectType, GradeLevelType, LanguageType, SUBJECTS, GRADES, LANGUAGES } from "../types";

// Simulated occupied usernames for real-time uniqueness validation
const TAKEN_USERNAMES = new Set([
  "admin", "zenith", "student", "topper", "ai_wizard", "learning_master", 
  "curious_mind", "orion", "teacher", "moderator", "john_doe", "alice", "bob"
]);

// Handcrafted gorgeous 2D illustrated avatars (not real images) for boys and girls
const PRESELECTED_AVATARS = [
  // 1. Smart Student (Girl)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23FDE047'/><circle cx='50' cy='48' r='20' fill='%23FED7AA'/><circle cx='50' cy='22' r='10' fill='%231E293B'/><path d='M 30 40 Q 50 25 70 40 Q 50 35 30 40' fill='%231E293B'/><circle cx='43' cy='46' r='2' fill='%231E293B'/><circle cx='57' cy='46' r='2' fill='%231E293B'/><circle cx='43' cy='46' r='7' stroke='%234F46E5' stroke-width='2' fill='none'/><circle cx='57' cy='46' r='7' stroke='%234F46E5' stroke-width='2' fill='none'/><line x1='50' y1='46' x2='50' y2='46' stroke='%234F46E5' stroke-width='2'/><path d='M 46 54 Q 50 58 54 54' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 25 85 C 35 70 65 70 75 85 C 75 95 25 95 25 85 Z' fill='%234F46E5'/><polygon points='50,75 42,70 58,70' fill='%23FED7AA'/></svg>",
  
  // 2. Tech Explorer (Boy)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%2338BDF8'/><circle cx='50' cy='48' r='20' fill='%23FFD8A8'/><circle cx='38' cy='32' r='8' fill='%2378350F'/><circle cx='50' cy='28' r='9' fill='%2378350F'/><circle cx='62' cy='32' r='8' fill='%2378350F'/><circle cx='44' cy='30' r='8' fill='%2378350F'/><circle cx='56' cy='30' r='8' fill='%2378350F'/><circle cx='42' cy='47' r='2.5' fill='%231E293B'/><circle cx='58' cy='47' r='2.5' fill='%231E293B'/><path d='M 45 54 Q 50 59 55 54' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 30 48 A 20 20 0 0 1 70 48' stroke='%23EF4444' stroke-width='4' fill='none'/><rect x='26' y='42' width='6' height='12' rx='3' fill='%23EF4444'/><rect x='68' y='42' width='6' height='12' rx='3' fill='%23EF4444'/><path d='M 25 85 C 35 72 65 72 75 85 Z' fill='%231E293B'/><polygon points='50,76 44,72 56,72' fill='%23FFD8A8'/></svg>",
  
  // 3. Artist Learner (Girl)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23F472B6'/><circle cx='50' cy='48' r='20' fill='%23FDBA74'/><path d='M 30 45 Q 50 25 70 45 L 72 65 L 28 65 Z' fill='%23EA580C'/><circle cx='32' cy='52' r='6' fill='%23EA580C'/><circle cx='68' cy='52' r='6' fill='%23EA580C'/><ellipse cx='50' cy='28' rx='18' ry='7' fill='%23E11D48'/><rect x='49' y='18' width='2' height='4' fill='%23E11D48'/><path d='M 40 46 Q 43 43 46 46' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 54 46 Q 57 43 60 46' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 45 54 Q 50 60 55 54' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 25 85 C 35 70 65 70 75 85 Z' fill='%2310B981'/></svg>",
  
  // 4. Scholar Geek (Boy)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%2334D399'/><circle cx='50' cy='48' r='20' fill='%23FFD8A8'/><path d='M 30 35 L 35 24 L 42 28 L 50 20 L 58 28 L 65 24 L 70 35 L 72 45 L 28 45 Z' fill='%231E293B'/><circle cx='43' cy='46' r='2' fill='%231E293B'/><circle cx='57' cy='46' r='2' fill='%231E293B'/><rect x='36' y='41' width='12' height='10' rx='2' stroke='%23EA580C' stroke-width='2' fill='none'/><rect x='52' y='41' width='12' height='10' rx='2' stroke='%23EA580C' stroke-width='2' fill='none'/><line x1='48' y1='46' x2='52' y2='46' stroke='%23EA580C' stroke-width='2'/><path d='M 47 55 H 53' stroke='%231E293B' stroke-width='2' stroke-linecap='round'/><path d='M 25 85 C 35 70 65 70 75 85 Z' fill='%23D97706'/><polygon points='50,75 42,70 58,70' fill='%23FFD8A8'/></svg>",
  
  // 5. Modest Learner (Girl)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%232DD4BF'/><ellipse cx='50' cy='48' rx='23' ry='25' fill='%23C084FC'/><ellipse cx='50' cy='50' rx='14' ry='17' fill='%23FDBA74'/><path d='M 30 52 C 30 25 70 25 70 52 C 70 72 60 85 50 85 C 40 85 30 72 30 52 Z' fill='%23A855F7' opacity='0.85'/><circle cx='45' cy='50' r='1.5' fill='%231E293B'/><circle cx='55' cy='50' r='1.5' fill='%231E293B'/><path d='M 47 56 Q 50 59 53 56' stroke='%231E293B' stroke-width='1.5' fill='none' stroke-linecap='round'/><path d='M 40 38 Q 50 33 60 38' stroke='%23F43F5E' stroke-width='3' fill='none'/><path d='M 25 85 C 32 75 68 75 75 85 L 75 95 L 25 95 Z' fill='%23A855F7'/></svg>",
  
  // 6. Active Gamer (Boy)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23A78BFA'/><circle cx='50' cy='48' r='20' fill='%23FBCFE8'/><path d='M 28 42 L 32 25 L 40 20 L 50 25 L 60 20 L 68 25 L 72 42 Z' fill='%23451A03'/><path d='M 31 35 L 69 35' stroke='%233B82F6' stroke-width='4' fill='none'/><polygon points='50,32 51,34 54,34 52,36 53,38 50,37 47,38 48,36 46,34 49,34' fill='%23FBBF24'/><circle cx='43' cy='48' r='2' fill='%231E293B'/><circle cx='57' cy='48' r='2' fill='%231E293B'/><path d='M 45 54 Q 50 61 55 54' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 25 85 C 35 70 65 70 75 85 Z' fill='%23EF4444'/><line x1='45' y1='75' x2='45' y2='82' stroke='%23FFFFFF' stroke-width='1.5' stroke-linecap='round'/><line x1='55' y1='75' x2='55' y2='82' stroke='%23FFFFFF' stroke-width='1.5' stroke-linecap='round'/></svg>",
  
  // 7. Creative Dreamer (Girl)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23FBBF24'/><path d='M 25 50 Q 15 65 25 80 Q 30 65 25 50' fill='%23111827'/><path d='M 75 50 Q 85 65 75 80 Q 70 65 75 50' fill='%23111827'/><circle cx='50' cy='48' r='20' fill='%23E9D5FF'/><path d='M 30 40 C 35 20 65 20 70 40 C 72 48 68 55 68 55 C 68 55 65 42 50 42 C 35 42 32 55 32 55 Z' fill='%23111827'/><circle cx='43' cy='47' r='2' fill='%231E293B'/><circle cx='57' cy='47' r='2' fill='%231E293B'/><path d='M 44 54 Q 50 60 56 54' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 25 85 C 35 72 65 72 75 85 Z' fill='%23EC4899'/><polygon points='50,75 51,77 53,77 51,78 52,80 50,79 48,80 49,78 47,77 49,77' fill='%23F59E0B'/></svg>",
  
  // 8. Wilderness Guide (Boy)
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%2334D399'/><circle cx='50' cy='48' r='20' fill='%23FFD8A8'/><circle cx='43' cy='47' r='2' fill='%231E293B'/><circle cx='57' cy='47' r='2' fill='%231E293B'/><path d='M 45 54 Q 50 59 55 54' stroke='%231E293B' stroke-width='2' fill='none' stroke-linecap='round'/><path d='M 30 40 Q 50 20 70 40 Z' fill='%231E3A8A'/><path d='M 35 40 Q 50 35 75 35' stroke='%231E3A8A' stroke-width='4' stroke-linecap='round' fill='none'/><path d='M 25 85 C 35 72 65 72 75 85 Z' fill='%23065F46'/><polygon points='50,75 44,72 56,72' fill='%23FFD8A8'/></svg>"
];

// Helper to load or initialize stats
const getInitialStats = (): LearningStats => {
  const saved = localStorage.getItem("zenith_learning_stats");
  if (saved) return JSON.parse(saved);
  const defaultStats: LearningStats = {
    studyHours: 12.5,
    quizzesTaken: 8,
    averageScore: 88,
    streakDays: 4,
    wordsTranslated: 142,
    level: 2,
    xp: 320
  };
  localStorage.setItem("zenith_learning_stats", JSON.stringify(defaultStats));
  return defaultStats;
};

// Helper to save stats
const saveStats = (stats: LearningStats) => {
  localStorage.setItem("zenith_learning_stats", JSON.stringify(stats));
};

// Interface for Auth & Profile Container
interface AuthAndProfileProps {
  onAuthChange: (user: UserProfile | null) => void;
  currentUser: UserProfile | null;
  activeMenuTab: string | null;
  setActiveMenuTab: (tab: string | null) => void;
  onPreferencesChange?: (grade: GradeLevelType, language: LanguageType) => void;
}

export const AuthAndProfile: React.FC<AuthAndProfileProps> = ({
  onAuthChange,
  currentUser,
  activeMenuTab,
  setActiveMenuTab,
  onPreferencesChange
}) => {
  // Authentication States
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customEmail, setCustomEmail] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Onboarding States
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingForm, setOnboardingForm] = useState<Partial<UserProfile>>({
    username: "",
    displayName: "",
    profilePic: PRESELECTED_AVATARS[0],
    bio: "",
    gender: "Prefer not to say",
    grade: "Grades 6–8",
    preferredLanguage: "Neutral Indian English",
    country: "",
    learningInterests: ["Science", "Mathematics"]
  });

  // Username validation states
  const [usernameStatus, setUsernameStatus] = useState<"empty" | "validating" | "taken" | "available" | "invalid">("empty");
  const validationTimeout = useRef<NodeJS.Timeout | null>(null);

  // Drag and Drop States
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile Menu Pages States
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [searchSaved, setSearchSaved] = useState("");
  const [filterSavedType, setFilterSavedType] = useState<string>("all");
  
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [learningStats, setLearningStats] = useState<LearningStats>(getInitialStats());
  
  // Settings profile editing
  const [settingsForm, setSettingsForm] = useState<Partial<UserProfile>>({});
  const [settingsUsernameStatus, setSettingsUsernameStatus] = useState<"empty" | "validating" | "taken" | "available" | "invalid">("empty");
  const [settingsSavedSuccess, setSettingsSavedSuccess] = useState(false);

  // Help Search & Contact Support Simulator
  const [helpSearch, setHelpSearch] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportChat, setSupportChat] = useState<Array<{ sender: "user" | "bot"; text: string; time: string }>>([
    { sender: "bot", text: "Hello! I am Zenith's Support Assistant. How can I help you today?", time: "10:00 AM" }
  ]);
  const [supportLoading, setSupportLoading] = useState(false);

  // Restore session on mount
  useEffect(() => {
    const session = localStorage.getItem("zenith_auth_session");
    const profile = localStorage.getItem("zenith_user_profile");
    if (session && profile) {
      const parsedProfile = JSON.parse(profile) as UserProfile;
      onAuthChange(parsedProfile);
    }
    
    // Load notifications
    const storedNotifications = localStorage.getItem("zenith_notifications");
    if (storedNotifications) {
      setNotifications(JSON.parse(storedNotifications));
    } else {
      const defaultNotifications: AppNotification[] = [
        {
          id: "notif-1",
          title: "Welcome to ZenithGPT!",
          message: "Explore our AI Tutor Chat, Textbook Decoder, and interactive Revision Hub. We are thrilled to guide your learning!",
          timestamp: new Date().toLocaleDateString(),
          isRead: false,
          type: "system"
        },
        {
          id: "notif-2",
          title: "New Achievement Alert!",
          message: "Congratulations! You started your path to academic mastery.",
          timestamp: new Date().toLocaleDateString(),
          isRead: false,
          type: "academic"
        }
      ];
      localStorage.setItem("zenith_notifications", JSON.stringify(defaultNotifications));
      setNotifications(defaultNotifications);
    }

    // Load saved items
    const storedSaved = localStorage.getItem("zenith_saved_items");
    if (storedSaved) {
      setSavedItems(JSON.parse(storedSaved));
    }
  }, []);

  // Update settings form if currentUser changes
  useEffect(() => {
    if (currentUser) {
      setSettingsForm(currentUser);
      if (onPreferencesChange) {
        onPreferencesChange(currentUser.grade, currentUser.preferredLanguage);
      }
    }
  }, [currentUser]);

  // Handle Saved Items refreshing
  useEffect(() => {
    if (activeMenuTab === "saved") {
      const storedSaved = localStorage.getItem("zenith_saved_items");
      if (storedSaved) {
        setSavedItems(JSON.parse(storedSaved));
      }
    }
  }, [activeMenuTab]);

  // Real-time username validation during Onboarding
  const handleUsernameChange = (val: string) => {
    const cleanVal = val.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 50);
    setOnboardingForm(prev => ({ ...prev, username: cleanVal }));

    if (cleanVal.length === 0) {
      setUsernameStatus("empty");
      return;
    }

    if (cleanVal.length < 3) {
      setUsernameStatus("invalid");
      return;
    }

    setUsernameStatus("validating");
    if (validationTimeout.current) clearTimeout(validationTimeout.current);

    validationTimeout.current = setTimeout(() => {
      if (TAKEN_USERNAMES.has(cleanVal)) {
        setUsernameStatus("taken");
      } else {
        setUsernameStatus("available");
      }
    }, 450);
  };

  // Real-time username validation during Settings Edit
  const handleSettingsUsernameChange = (val: string) => {
    const cleanVal = val.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 50);
    setSettingsForm(prev => ({ ...prev, username: cleanVal }));

    if (cleanVal.length === 0) {
      setSettingsUsernameStatus("empty");
      return;
    }

    if (cleanVal === currentUser?.username) {
      setSettingsUsernameStatus("available");
      return;
    }

    if (cleanVal.length < 3) {
      setSettingsUsernameStatus("invalid");
      return;
    }

    setSettingsUsernameStatus("validating");
    if (validationTimeout.current) clearTimeout(validationTimeout.current);

    validationTimeout.current = setTimeout(() => {
      if (TAKEN_USERNAMES.has(cleanVal)) {
        setSettingsUsernameStatus("taken");
      } else {
        setSettingsUsernameStatus("available");
      }
    }, 450);
  };

  // File drag-and-drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processProfilePicFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processProfilePicFile(e.target.files[0]);
    }
  };

  const processProfilePicFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      if (uploadEvent.target?.result) {
        setOnboardingForm(prev => ({ ...prev, profilePic: uploadEvent.target!.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSettingsFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setSettingsForm(prev => ({ ...prev, profilePic: uploadEvent.target!.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Google Sign-In Simulation
  const handleGoogleSignInClick = () => {
    setAuthError("");
    setShowGoogleModal(true);
  };

  const submitGoogleSignInSimulation = (emailAddress: string, nameFromGoogle: string) => {
    if (!emailAddress.includes("@") || emailAddress.trim().length < 5) {
      setAuthError("Please enter a valid email address.");
      return;
    }

    setGoogleLoading(true);
    setAuthError("");

    setTimeout(() => {
      // Simulate OAuth response
      const preExistingProfile = localStorage.getItem(`zenith_user_${emailAddress}`);
      
      if (preExistingProfile) {
        // Returning user who completed onboarding
        const profileData = JSON.parse(preExistingProfile) as UserProfile;
        localStorage.setItem("zenith_auth_session", emailAddress);
        localStorage.setItem("zenith_user_profile", JSON.stringify(profileData));
        
        onAuthChange(profileData);
        setGoogleLoading(false);
        setShowGoogleModal(false);
        setActiveMenuTab(null); // Direct to dashboard
      } else {
        // New user or returning user who didn't complete onboarding
        const newProfile: Partial<UserProfile> = {
          email: emailAddress,
          displayName: nameFromGoogle || emailAddress.split("@")[0],
          onboardingCompleted: false,
          signUpDate: new Date().toLocaleDateString()
        };
        
        localStorage.setItem("zenith_auth_session", emailAddress);
        localStorage.setItem("zenith_user_profile", JSON.stringify(newProfile));
        
        setOnboardingForm(prev => ({
          ...prev,
          displayName: newProfile.displayName,
          email: emailAddress
        }));

        onAuthChange(newProfile as UserProfile);
        setGoogleLoading(false);
        setShowGoogleModal(false);
        setOnboardingStep(1);
      }
    }, 1200);
  };

  // Onboarding completion
  const handleOnboardingSubmit = () => {
    if (!onboardingForm.username || usernameStatus !== "available") {
      alert("Please choose a valid and unique username.");
      return;
    }
    if (!onboardingForm.displayName) {
      alert("Please choose a display name.");
      return;
    }

    const completedProfile: UserProfile = {
      username: onboardingForm.username,
      displayName: onboardingForm.displayName,
      profilePic: onboardingForm.profilePic || PRESELECTED_AVATARS[0],
      bio: onboardingForm.bio || "Enthusiastic ZenithGPT student on a quest for knowledge.",
      gender: onboardingForm.gender as any,
      grade: onboardingForm.grade as GradeLevelType,
      preferredLanguage: onboardingForm.preferredLanguage as LanguageType,
      country: onboardingForm.country || "India",
      learningInterests: onboardingForm.learningInterests || ["Science"],
      onboardingCompleted: true,
      email: currentUser?.email || "orionbkty@gmail.com",
      signUpDate: currentUser?.signUpDate || new Date().toLocaleDateString()
    };

    // Save profile to database simulation
    localStorage.setItem(`zenith_user_${completedProfile.email}`, JSON.stringify(completedProfile));
    localStorage.setItem("zenith_user_profile", JSON.stringify(completedProfile));
    
    // Add success notification
    const currentNotifs = [...notifications];
    currentNotifs.unshift({
      id: "notif-welcome-complete",
      title: "Onboarding Completed!",
      message: `Welcome, ${completedProfile.displayName}! Your personalized dashboard is ready.`,
      timestamp: new Date().toLocaleDateString(),
      isRead: false,
      type: "system"
    });
    localStorage.setItem("zenith_notifications", JSON.stringify(currentNotifs));
    setNotifications(currentNotifs);

    onAuthChange(completedProfile);
    
    if (onPreferencesChange) {
      onPreferencesChange(completedProfile.grade, completedProfile.preferredLanguage);
    }
  };

  // Profile Save settings
  const handleSaveSettings = () => {
    if (settingsUsernameStatus === "taken" || settingsUsernameStatus === "invalid") {
      alert("Please fix the username issue first.");
      return;
    }

    const updatedProfile: UserProfile = {
      ...currentUser,
      ...settingsForm,
      onboardingCompleted: true
    } as UserProfile;

    localStorage.setItem(`zenith_user_${updatedProfile.email}`, JSON.stringify(updatedProfile));
    localStorage.setItem("zenith_user_profile", JSON.stringify(updatedProfile));
    onAuthChange(updatedProfile);

    if (onPreferencesChange) {
      onPreferencesChange(updatedProfile.grade, updatedProfile.preferredLanguage);
    }

    setSettingsSavedSuccess(true);
    setTimeout(() => setSettingsSavedSuccess(false), 3000);
  };

  // Sign out
  const handleSignOut = () => {
    localStorage.removeItem("zenith_auth_session");
    localStorage.removeItem("zenith_user_profile");
    onAuthChange(null);
    setActiveMenuTab(null);
  };

  // Toggle Saved Item deletion
  const handleDeleteSavedItem = (id: string) => {
    const updated = savedItems.filter(item => item.id !== id);
    setSavedItems(updated);
    localStorage.setItem("zenith_saved_items", JSON.stringify(updated));
  };

  // Mark all notifications as read
  const handleMarkAllNotifsAsRead = () => {
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    setNotifications(updated);
    localStorage.setItem("zenith_notifications", JSON.stringify(updated));
  };

  // Clear all notifications
  const handleClearAllNotifs = () => {
    setNotifications([]);
    localStorage.setItem("zenith_notifications", JSON.stringify([]));
  };

  // Help FAQ Data
  const FAQS = [
    { q: "What is ZenithGPT?", a: "ZenithGPT is an advanced multilingual companion tailored to support secondary and higher secondary school students in academic subjects like Science, Mathematics, History, and Computer Science." },
    { q: "How does the AI Tutor Voice preset work?", a: "The voice preset determines the characteristics of the speech synthesizer. Under settings, you can switch between several personality profiles (Zephyr, Kore, Puck, Fenrir, and Charon)." },
    { q: "Can I save study items for later review?", a: "Yes! While interacting with the AI Tutor, Textbook Decoder, Multilingual Dictionary, or Revision Hub, click the 'Save to Profile' button to instantly record mnemonics, equations, or translations in your Saved Content section." },
    { q: "How can I change my school grade preferences?", a: "You can modify your academic class grade dynamically at the header panel dropdown list, or permanently inside your user Profile Settings." }
  ];

  const filteredFaqs = FAQS.filter(faq => 
    faq.q.toLowerCase().includes(helpSearch.toLowerCase()) || 
    faq.a.toLowerCase().includes(helpSearch.toLowerCase())
  );

  // Send message to support assistant simulation
  const handleSendSupportMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;

    const userMsg = { sender: "user" as const, text: supportMessage.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setSupportChat(prev => [...prev, userMsg]);
    setSupportMessage("");
    setSupportLoading(true);

    setTimeout(() => {
      let replyText = "Thank you for contacting ZenithGPT Support. Our academic advisors will review your inquiry shortly!";
      if (userMsg.text.toLowerCase().includes("voice") || userMsg.text.toLowerCase().includes("audio")) {
        replyText = "If you are experiencing audio issues, try enabling the 'Browser Speech Synthesis' toggle under Settings. This will run local TTS nodes.";
      } else if (userMsg.text.toLowerCase().includes("username") || userMsg.text.toLowerCase().includes("profile")) {
        replyText = "You can update your display name, username, and learning interests anytime under Profile -> Settings.";
      } else if (userMsg.text.toLowerCase().includes("saved")) {
        replyText = "To access saved revision lists, click the Profile Menu at the top right, and choose 'Saved Content'.";
      }

      setSupportChat(prev => [...prev, { sender: "bot", text: replyText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      setSupportLoading(false);
    }, 1000);
  };

  // Filtered Saved Items
  const filteredSavedItems = savedItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchSaved.toLowerCase()) || 
                          (item.content && item.content.toLowerCase().includes(searchSaved.toLowerCase())) ||
                          (item.subtitle && item.subtitle.toLowerCase().includes(searchSaved.toLowerCase()));
    const matchesType = filterSavedType === "all" || item.type === filterSavedType;
    return matchesSearch && matchesType;
  });

  // Toggle Learning Interests list in onboarding
  const toggleLearningInterest = (interest: SubjectType) => {
    const current = onboardingForm.learningInterests || [];
    if (current.includes(interest)) {
      setOnboardingForm(prev => ({
        ...prev,
        learningInterests: current.filter(i => i !== interest)
      }));
    } else {
      setOnboardingForm(prev => ({
        ...prev,
        learningInterests: [...current, interest]
      }));
    }
  };

  const toggleSettingsLearningInterest = (interest: SubjectType) => {
    const current = settingsForm.learningInterests || [];
    if (current.includes(interest)) {
      setSettingsForm(prev => ({
        ...prev,
        learningInterests: current.filter(i => i !== interest)
      }));
    } else {
      setSettingsForm(prev => ({
        ...prev,
        learningInterests: [...current, interest]
      }));
    }
  };

  // WELCOME SCREEN (When user is not signed in)
  if (!currentUser) {
    return (
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 min-h-[calc(100vh-80px)]">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden min-h-[500px]">
          {/* Left panel: Info & Branding */}
          <div className="p-8 sm:p-12 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 h-40 w-40 bg-purple-500/10 rounded-full blur-3xl" />
            
            <div className="relative space-y-8">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-indigo-500/20 border border-indigo-400/30 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner">
                  Z
                </div>
                <span className="font-bold tracking-wider text-sm uppercase text-indigo-300">ZenithGPT Companion</span>
              </div>

              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-white font-display">
                  Elevate Your Academic Potential
                </h1>
                <p className="text-sm text-indigo-200/80 leading-relaxed font-medium">
                  Welcome to the ultimate inclusive, smart, and multilingual study hub. Engage with our deep AI Tutor Chat, decode confusing textbook chapters, play brain-training games, and revision tools in 13 languages.
                </p>
              </div>

              <div className="space-y-3.5 pt-4">
                <div className="flex items-center gap-3 text-xs font-semibold text-indigo-100">
                  <div className="h-5 w-5 bg-indigo-500/20 border border-indigo-400/25 rounded-md flex items-center justify-center shrink-0">
                    <Sparkles className="h-3 w-3 text-indigo-300" />
                  </div>
                  <span>Expert Chat with Google Gemini Guidance</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-indigo-100">
                  <div className="h-5 w-5 bg-indigo-500/20 border border-indigo-400/25 rounded-md flex items-center justify-center shrink-0">
                    <Languages className="h-3 w-3 text-indigo-300" />
                  </div>
                  <span>Real-time Indian Language Explanations</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-indigo-100">
                  <div className="h-5 w-5 bg-indigo-500/20 border border-indigo-400/25 rounded-md flex items-center justify-center shrink-0">
                    <Award className="h-3 w-3 text-indigo-300" />
                  </div>
                  <span>Smart Interactive Quizzes & Achievements</span>
                </div>
              </div>
            </div>

            <div className="border-t border-indigo-800/40 pt-6 mt-8 flex items-center justify-between text-[11px] text-indigo-300 font-semibold relative">
              <span className="flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-emerald-400" /> Academic Sandbox Privacy
              </span>
              <span>v2.4.0 Live</span>
            </div>
          </div>

          {/* Right panel: Login interaction */}
          <div className="p-8 sm:p-12 flex flex-col justify-center bg-white space-y-8">
            <div className="space-y-2 text-center md:text-left">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight font-display">
                Get Started
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm font-medium">
                Sign in to customize your study profile, track daily streak milestones, and save learning progress.
              </p>
            </div>

            <div className="space-y-4">
              {/* Google Sign In button */}
              <button
                type="button"
                onClick={handleGoogleSignInClick}
                className="w-full flex items-center justify-center gap-3 px-5 py-3.5 bg-white border border-slate-200 hover:border-slate-300 rounded-2xl text-slate-700 hover:bg-slate-50 font-bold text-sm shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
              >
                {/* Simulated Google Logo colored */}
                <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" width="24" height="24">
                  <g transform="matrix(1, 0, 0, 1, 0, 0)">
                    <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.47c0,-0.32 -0.03,-0.64 -0.09,-0.91z" fill="#4285F4" />
                    <path d="M12,20.62c2.43,0 4.47,-0.8 5.96,-2.19l-3.3,-2.58c-0.91,0.61 -2.08,0.97 -3.3,0.97c-2.34,0 -4.32,-1.58 -5.02,-3.7H2.94v2.66c1.49,2.97 4.56,5.1 8.16,5.1z" fill="#34A853" />
                    <path d="M6.98,13.22c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7c0,-0.59 0.1,-1.16 0.28,-1.7V7.16H2.94C2.33,8.37 2,9.75 2,11.2c0,1.45 0.33,2.83 0.94,4.04l4.04,-3.02z" fill="#FBBC05" />
                    <path d="M12,5.92c1.32,0 2.51,0.45 3.44,1.35l2.58,-2.58C16.46,3.22 14.42,2.38 12,2.38C8.4,2.38 5.33,4.5 3.84,7.47l4.12,3.18c0.7,-2.12 2.68,-3.7 5.02,-3.7z" fill="#EA4335" />
                  </g>
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-slate-400 text-[10px] font-black uppercase tracking-wider">or verify account</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              {/* Account simulation custom email directly */}
              <div className="space-y-3">
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="Enter academic gmail address"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-10 pr-4 py-3 text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  />
                </div>
                {authError && (
                  <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" /> {authError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => submitGoogleSignInSimulation(customEmail || "orionbkty@gmail.com", "Orion Kumar")}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-[0.99]"
                >
                  Quick Sign In Simulation
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed font-medium">
              By logging in, you authorize ZenithGPT to generate adaptive learning recommendations. We respect your student safety guidelines completely.
            </p>
          </div>
        </div>

        {/* GOOGLE SIGN IN OAUTH DIALOG SIMULATOR */}
        <AnimatePresence>
          {showGoogleModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden"
              >
                {/* Google Title Bar */}
                <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <g>
                        <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.47c0,-0.32 -0.03,-0.64 -0.09,-0.91z" fill="#4285F4" />
                        <path d="M12,20.62c2.43,0 4.47,-0.8 5.96,-2.19l-3.3,-2.58c-0.91,0.61 -2.08,0.97 -3.3,0.97c-2.34,0 -4.32,-1.58 -5.02,-3.7H2.94v2.66c1.49,2.97 4.56,5.1 8.16,5.1z" fill="#34A853" />
                        <path d="M6.98,13.22c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7c0,-0.59 0.1,-1.16 0.28,-1.7V7.16H2.94C2.33,8.37 2,9.75 2,11.2c0,1.45 0.33,2.83 0.94,4.04l4.04,-3.02z" fill="#FBBC05" />
                        <path d="M12,5.92c1.32,0 2.51,0.45 3.44,1.35l2.58,-2.58C16.46,3.22 14.42,2.38 12,2.38C8.4,2.38 5.33,4.5 3.84,7.47l4.12,3.18c0.7,-2.12 2.68,-3.7 5.02,-3.7z" fill="#EA4335" />
                      </g>
                    </svg>
                    <span className="text-sm font-bold text-slate-800">Sign in with Google</span>
                  </div>
                  <button 
                    onClick={() => setShowGoogleModal(false)}
                    className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-all"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {googleLoading ? (
                  <div className="p-10 text-center space-y-4">
                    <Loader2 className="h-10 w-10 text-indigo-600 animate-spin mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800">Authenticating account...</p>
                      <p className="text-xs text-slate-400 font-semibold">Establishing encrypted workspace credentials</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 space-y-6">
                    <div className="space-y-1 text-center">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Google Account</p>
                      <p className="text-xs text-slate-500 font-medium">To continue to <strong className="text-indigo-600 font-semibold">zenithgpt.study</strong></p>
                    </div>

                    <div className="space-y-2.5">
                      {/* Interactive Simulated Google accounts */}
                      {[
                        { email: "orionbkty@gmail.com", name: "Orion Kumar", avatar: PRESELECTED_AVATARS[1] }, // Tech Explorer Boy 2D avatar
                        { email: "student.zenith@gmail.com", name: "Ananya Sharma", avatar: PRESELECTED_AVATARS[0] } // Smart Student Girl 2D avatar
                      ].map((acc) => (
                        <button
                          key={acc.email}
                          onClick={() => submitGoogleSignInSimulation(acc.email, acc.name)}
                          className="w-full flex items-center justify-between p-3 border border-slate-100 hover:border-indigo-100 rounded-2xl hover:bg-indigo-50/20 text-left transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <img src={acc.avatar} alt={acc.name} className="h-9 w-9 rounded-full object-cover border border-slate-100" />
                            <div>
                              <p className="text-xs font-black text-slate-800">{acc.name}</p>
                              <p className="text-[10px] text-slate-400 font-semibold">{acc.email}</p>
                            </div>
                          </div>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">Signed out</span>
                        </button>
                      ))}

                      {/* Custom Simulated Account */}
                      <div className="border-t border-slate-100 pt-4 mt-2">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 text-center">Or Use another account</p>
                        <div className="space-y-2">
                          <input
                            type="email"
                            placeholder="you@gmail.com"
                            onChange={(e) => setCustomEmail(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
                          />
                          <button
                            onClick={() => submitGoogleSignInSimulation(customEmail || "orionbkty@gmail.com", "Orion Kumar")}
                            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all"
                          >
                            Use Custom Google Identity
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-400 text-center font-medium leading-relaxed">
                      By selecting an account, Google agrees to share your public name, email address, profile picture, and preferred language with ZenithGPT.
                    </p>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ONBOARDING WIZARD (When user is signed in but onboarding is not completed)
  if (!currentUser.onboardingCompleted) {
    return (
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 min-h-[calc(100vh-80px)]">
        <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200/80 shadow-2xl overflow-hidden p-6 sm:p-10 space-y-8 relative">
          
          {/* Header Progress bar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                <span className="text-xs font-black uppercase tracking-wider text-indigo-600">Complete Academic Profile</span>
              </div>
              <span className="text-xs font-black text-slate-400 uppercase">Step {onboardingStep} of 3</span>
            </div>
            
            {/* Progress indicators */}
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-600 transition-all duration-500 rounded-full" 
                style={{ width: `${(onboardingStep / 3) * 100}%` }}
              />
            </div>
          </div>

          {/* STEP 1: Academic Identity */}
          {onboardingStep === 1 && (
            <div className="space-y-6" id="onboarding-step-1">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight font-display">
                  Create Your Student Identity
                </h2>
                <p className="text-slate-500 text-xs">
                  Pick a unique handle and tell us how you want to be called in class.
                </p>
              </div>

              {/* Username Input & Uniqueness Feedback */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">Choose a Unique Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-400 font-mono text-xs">@</span>
                  <input
                    type="text"
                    value={onboardingForm.username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    placeholder="student_hero"
                    maxLength={50}
                    className={`w-full bg-slate-50 border rounded-2xl pl-7 pr-10 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:bg-white transition-all ${
                      usernameStatus === "available" ? "border-emerald-500 focus:border-emerald-500" :
                      usernameStatus === "taken" || usernameStatus === "invalid" ? "border-rose-500 focus:border-rose-500" :
                      "border-slate-200 focus:border-indigo-500"
                    }`}
                  />
                  {/* Validation Icon feedback */}
                  <div className="absolute right-3 top-3">
                    {usernameStatus === "validating" && <Loader2 className="h-4.5 w-4.5 text-slate-400 animate-spin" />}
                    {usernameStatus === "available" && <Check className="h-4.5 w-4.5 text-emerald-500" />}
                    {(usernameStatus === "taken" || usernameStatus === "invalid") && <AlertCircle className="h-4.5 w-4.5 text-rose-500" />}
                  </div>
                </div>

                {/* Validation Texts */}
                {usernameStatus === "validating" && <p className="text-[10px] text-slate-400 font-semibold">Validating uniqueness on secure academic registers...</p>}
                {usernameStatus === "available" && <p className="text-[10px] text-emerald-600 font-bold">✓ Username is available!</p>}
                {usernameStatus === "taken" && <p className="text-[10px] text-rose-600 font-bold">✗ Username is already registered by another student.</p>}
                {usernameStatus === "invalid" && <p className="text-[10px] text-rose-600 font-bold">✗ Username must be between 3 and 50 characters (letters, numbers, underscores).</p>}
                {usernameStatus === "empty" && <p className="text-[10px] text-slate-400 font-medium">Use alphanumeric characters or underscores (up to 50 characters).</p>}
              </div>

              {/* Display Name Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">Display Name</label>
                <input
                  type="text"
                  value={onboardingForm.displayName}
                  onChange={(e) => setOnboardingForm(prev => ({ ...prev, displayName: e.target.value }))}
                  placeholder="e.g. Orion Kumar"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                />
              </div>

              {/* Profile Picture (Drag and Drop / Preselected) */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 uppercase">Profile Picture</label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Drag and Drop Area */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col justify-center items-center gap-2 ${
                      isDragging 
                        ? "border-indigo-500 bg-indigo-50/40" 
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <FileUp className="h-6 w-6 text-slate-400" />
                    <div>
                      <p className="text-xs font-black text-slate-700">Drag & Drop Image Here</p>
                      <p className="text-[10px] text-slate-400 font-medium">or click to browse local files</p>
                    </div>
                  </div>

                  {/* Preselected Avatars */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Or Select Academic Avatar</p>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESELECTED_AVATARS.map((avatar, idx) => (
                        <button
                          type="button"
                          key={idx}
                          onClick={() => setOnboardingForm(prev => ({ ...prev, profilePic: avatar }))}
                          className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all ${
                            onboardingForm.profilePic === avatar 
                              ? "border-indigo-600 scale-95 shadow-md" 
                              : "border-slate-100 hover:border-slate-200"
                          }`}
                        >
                          <img src={avatar} alt={`Avatar ${idx}`} className="h-full w-full object-cover" />
                          {onboardingForm.profilePic === avatar && (
                            <div className="absolute inset-0 bg-indigo-600/10 flex items-center justify-center">
                              <div className="bg-indigo-600 text-white rounded-full p-0.5">
                                <Check className="h-3 w-3" />
                              </div>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Active selection preview */}
                <div className="flex items-center gap-3.5 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <img 
                    src={onboardingForm.profilePic || PRESELECTED_AVATARS[0]} 
                    alt="Active Preview" 
                    className="h-11 w-11 rounded-full object-cover border border-slate-200" 
                  />
                  <div>
                    <p className="text-xs font-black text-slate-800">Active Avatar Selected</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Will represent you across community posts and leaderboards</p>
                  </div>
                </div>
              </div>

              {/* Step Navigation */}
              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  disabled={!onboardingForm.username || !onboardingForm.displayName || usernameStatus !== "available"}
                  onClick={() => setOnboardingStep(2)}
                  className="flex items-center gap-1.5 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: About Yourself */}
          {onboardingStep === 2 && (
            <div className="space-y-6" id="onboarding-step-2">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight font-display">
                  Tell Us About Yourself
                </h2>
                <p className="text-slate-500 text-xs">
                  Provide descriptive parameters so we can adapt tutoring contexts gracefully.
                </p>
              </div>

              {/* Bio area */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">Brief Bio / Interests</label>
                <textarea
                  value={onboardingForm.bio}
                  onChange={(e) => setOnboardingForm(prev => ({ ...prev, bio: e.target.value.slice(0, 160) }))}
                  placeholder="Share your academic interests or what you hope to master with ZenithGPT..."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none"
                />
                <div className="flex justify-end">
                  <span className="text-[10px] text-slate-400 font-semibold">{onboardingForm.bio?.length || 0}/160 characters</span>
                </div>
              </div>

              {/* Gender selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">Gender Identity</label>
                <div className="grid grid-cols-3 gap-3">
                  {["Male", "Female", "Prefer not to say"].map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setOnboardingForm(prev => ({ ...prev, gender: g as any }))}
                      className={`py-3 px-2 border rounded-xl text-xs font-bold transition-all text-center ${
                        onboardingForm.gender === g
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/60 text-slate-500"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Country/Region */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">Country / Region (Optional)</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={onboardingForm.country}
                    onChange={(e) => setOnboardingForm(prev => ({ ...prev, country: e.target.value }))}
                    placeholder="e.g. India, United Kingdom"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Step Navigation */}
              <div className="flex justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(1)}
                  className="px-5 py-3 border border-slate-200 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-600 uppercase tracking-wider transition-all"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setOnboardingStep(3)}
                  className="flex items-center gap-1.5 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Educational Preferences */}
          {onboardingStep === 3 && (
            <div className="space-y-6" id="onboarding-step-3">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight font-display">
                  Set Your Class Preferences
                </h2>
                <p className="text-slate-500 text-xs">
                  We will dynamically customize questions, vocabulary complexity, and language dialects.
                </p>
              </div>

              {/* Grade select */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">School Grade / Class</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <select
                    value={onboardingForm.grade}
                    onChange={(e) => setOnboardingForm(prev => ({ ...prev, grade: e.target.value as GradeLevelType }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Preferred language select */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">Primary Learning Language</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <select
                    value={onboardingForm.preferredLanguage}
                    onChange={(e) => setOnboardingForm(prev => ({ ...prev, preferredLanguage: e.target.value as LanguageType }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Learning Interests - tags collection */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">Select Learning Subjects of Interest</label>
                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                  {SUBJECTS.map((sub) => {
                    const isSelected = onboardingForm.learningInterests?.includes(sub);
                    return (
                      <button
                        type="button"
                        key={sub}
                        onClick={() => toggleLearningInterest(sub)}
                        className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                          isSelected 
                            ? "bg-indigo-600 text-white border-indigo-600" 
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step Navigation */}
              <div className="flex justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(2)}
                  className="px-5 py-3 border border-slate-200 hover:bg-slate-50 rounded-2xl text-xs font-bold text-slate-600 uppercase tracking-wider transition-all"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleOnboardingSubmit}
                  className="flex items-center gap-1.5 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md active:scale-[0.99]"
                >
                  Complete Onboarding <Check className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // DIALOG MENUS OVERLAYS (When user is authenticated and clicks on navbar options)
  return (
    <AnimatePresence>
      {activeMenuTab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden"
          >
            {/* Header Dialog */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                {activeMenuTab === "profile" && <User className="h-5.5 w-5.5 text-indigo-600" />}
                {activeMenuTab === "community" && <Globe className="h-5.5 w-5.5 text-purple-600" />}
                {activeMenuTab === "saved" && <Bookmark className="h-5.5 w-5.5 text-amber-500" />}
                {activeMenuTab === "progress" && <Award className="h-5.5 w-5.5 text-emerald-500" />}
                {activeMenuTab === "settings" && <Camera className="h-5.5 w-5.5 text-slate-600" />}
                {activeMenuTab === "notifications" && <Bell className="h-5.5 w-5.5 text-indigo-500" />}
                {activeMenuTab === "support" && <HelpCircle className="h-5.5 w-5.5 text-sky-500" />}

                <h3 className="text-base sm:text-lg font-bold text-slate-800 font-display uppercase tracking-wider">
                  {activeMenuTab === "profile" && "My Student Profile"}
                  {activeMenuTab === "community" && "Community Student Portal"}
                  {activeMenuTab === "saved" && "Saved Revision Notebook"}
                  {activeMenuTab === "progress" && "Academic Learning Progress"}
                  {activeMenuTab === "settings" && "Manage Profile Settings"}
                  {activeMenuTab === "notifications" && "Announcements & Alerts"}
                  {activeMenuTab === "support" && "Help, FAQs & Academic Support"}
                </h3>
              </div>

              <button 
                onClick={() => setActiveMenuTab(null)}
                className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Container (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">

              {/* TAB 1: MY PROFILE */}
              {activeMenuTab === "profile" && (
                <div className="space-y-6" id="profile-panel">
                  {/* Avatar & Bio Bento Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <div className="flex flex-col items-center justify-center text-center space-y-3 md:border-r md:border-slate-200/60 md:pr-6">
                      <img 
                        src={currentUser.profilePic} 
                        alt={currentUser.displayName} 
                        className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-md"
                      />
                      <div>
                        <h4 className="font-black text-slate-900 text-lg leading-tight">{currentUser.displayName}</h4>
                        <p className="text-xs text-indigo-600 font-mono">@{currentUser.username}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Student since {currentUser.signUpDate}</p>
                      </div>
                    </div>

                    <div className="col-span-2 space-y-4 text-left">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Bio</span>
                        <p className="text-xs text-slate-600 leading-relaxed font-semibold bg-white p-3.5 rounded-xl border border-slate-100">
                          {currentUser.bio}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2.5">
                          <GraduationCap className="h-4.5 w-4.5 text-indigo-600" />
                          <div>
                            <span className="block text-[9px] font-black text-slate-400 uppercase leading-none">Grade/Class</span>
                            <span className="text-xs font-extrabold text-slate-800">{currentUser.grade}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <Globe className="h-4.5 w-4.5 text-indigo-600" />
                          <div>
                            <span className="block text-[9px] font-black text-slate-400 uppercase leading-none">Preferred Language</span>
                            <span className="text-xs font-extrabold text-slate-800">{currentUser.preferredLanguage}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Level Progress */}
                  <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] bg-indigo-500/25 border border-indigo-400/30 px-2 py-0.5 rounded text-indigo-300 font-bold uppercase tracking-wider">Academic Standing</span>
                        <h4 className="text-lg font-black tracking-tight font-display">Level {learningStats.level} Academic Explorer</h4>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black text-indigo-400 font-mono">{learningStats.xp} / 500 XP</span>
                      </div>
                    </div>

                    <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${(learningStats.xp / 500) * 100}%` }} />
                    </div>
                  </div>

                  {/* Learning Interests */}
                  <div className="space-y-2.5 text-left">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Subscribed Learning Focuses</span>
                    <div className="flex flex-wrap gap-2">
                      {currentUser.learningInterests.map((interest) => (
                        <span 
                          key={interest} 
                          className="px-3.5 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold rounded-xl flex items-center gap-1.5"
                        >
                          <BookMarked className="h-3.5 w-3.5 shrink-0" /> {interest}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-3.5 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setActiveMenuTab("settings")}
                      className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                    >
                      Edit Profile Settings
                    </button>
                    <button
                      onClick={handleSignOut}
                      className="px-5 py-2.5 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: COMMUNITY PORTAL */}
              {activeMenuTab === "community" && (
                <div className="space-y-6 text-left" id="community-portal-panel">
                  {/* Top Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-center">
                      <span className="block text-2xl font-black text-indigo-600">412</span>
                      <span className="text-[9px] font-black uppercase text-slate-400">Total Scholars</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-center">
                      <span className="block text-2xl font-black text-purple-600">8.4k</span>
                      <span className="text-[9px] font-black uppercase text-slate-400">Questions Solved</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-center">
                      <span className="block text-2xl font-black text-emerald-600">98%</span>
                      <span className="text-[9px] font-black uppercase text-slate-400">Mastery Rate</span>
                    </div>
                  </div>

                  {/* Trending discussions */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Active Group Forums</h4>
                    <div className="space-y-2.5">
                      {[
                        { title: "Quadratic Equation Roots Mastery", replies: 14, author: "math_genius", icon: Star },
                        { title: "Methane Structure Bond angles Chemistry", replies: 8, author: "organic_wizard", icon: Sparkles },
                        { title: "Colonial India Revolt timeline references", replies: 21, author: "history_buff", icon: BookOpen }
                      ].map((topic, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white border border-slate-100 hover:border-slate-200 rounded-2xl transition-all">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center shrink-0">
                              <topic.icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 hover:text-indigo-600 cursor-pointer">{topic.title}</p>
                              <p className="text-[10px] text-slate-400 font-semibold">Initiated by @{topic.author}</p>
                            </div>
                          </div>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md font-extrabold uppercase shrink-0">{topic.replies} responses</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SAVED CONTENT NOTEBOOK */}
              {activeMenuTab === "saved" && (
                <div className="space-y-6 text-left" id="saved-notebook-panel">
                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                    {/* Search & filtering */}
                    <div className="relative w-full sm:max-w-xs">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={searchSaved}
                        onChange={(e) => setSearchSaved(e.target.value)}
                        placeholder="Search saved revision content..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-9 pr-4 py-2 text-xs font-semibold text-slate-700"
                      />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
                      {["all", "flashcard", "mnemonic", "formula", "translation"].map((t) => (
                        <button
                          key={t}
                          onClick={() => setFilterSavedType(t)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap shrink-0 ${
                            filterSavedType === t 
                              ? "bg-slate-900 text-white" 
                              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Grid of Saved Items */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredSavedItems.map((item) => (
                      <div 
                        key={item.id} 
                        className="bg-white border border-slate-150 p-5 rounded-2xl hover:border-slate-300 transition-all flex flex-col justify-between gap-3 relative overflow-hidden"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2.5 py-0.5 bg-indigo-50 border border-indigo-100/50 rounded-md text-[9px] font-black uppercase text-indigo-600 inline-block">
                              {item.type}
                            </span>
                            <span className="text-[9px] text-slate-400 font-bold">{item.savedAt}</span>
                          </div>
                          
                          <h4 className="text-sm font-extrabold text-slate-800 leading-tight">{item.title}</h4>
                          {item.subtitle && <p className="text-[10px] text-indigo-500 font-extrabold">{item.subtitle}</p>}
                          <p className="text-xs text-slate-600 leading-relaxed font-semibold whitespace-pre-line">{item.content}</p>
                        </div>

                        <div className="flex justify-end pt-2 border-t border-slate-100">
                          <button
                            onClick={() => handleDeleteSavedItem(item.id)}
                            className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                            title="Delete Item"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}

                    {filteredSavedItems.length === 0 && (
                      <div className="col-span-2 text-center py-12 space-y-3">
                        <Bookmark className="h-10 w-10 text-slate-300 mx-auto animate-pulse" />
                        <div className="space-y-1">
                          <p className="text-sm font-extrabold text-slate-700">Your Study Notebook is Empty</p>
                          <p className="text-xs text-slate-400 font-medium max-w-sm mx-auto">
                            While chatting with the AI Companion or reading simplified textbooks, click the <strong>Save to Profile</strong> button to build your study collection here!
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: ACADEMIC LEARNING PROGRESS */}
              {activeMenuTab === "progress" && (
                <div className="space-y-6 text-left" id="progress-dashboard-panel">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl flex items-center gap-3">
                      <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
                        <Star className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-slate-400 uppercase leading-none">Streak</span>
                        <span className="text-base font-extrabold text-slate-800">{learningStats.streakDays} Days Flame 🔥</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl flex items-center gap-3">
                      <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-slate-400 uppercase leading-none">Quizzes</span>
                        <span className="text-base font-extrabold text-slate-800">{learningStats.quizzesTaken} Attempted</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl flex items-center gap-3">
                      <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-slate-400 uppercase leading-none">Class Score</span>
                        <span className="text-base font-extrabold text-slate-800">{learningStats.averageScore}% Avg</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl flex items-center gap-3">
                      <div className="h-10 w-10 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="block text-xs font-black text-slate-400 uppercase leading-none">Study Hours</span>
                        <span className="text-base font-extrabold text-slate-800">{learningStats.studyHours} Hours</span>
                      </div>
                    </div>
                  </div>

                  {/* Level Progression */}
                  <div className="bg-slate-950 text-white p-6 rounded-2xl border border-slate-800 relative overflow-hidden space-y-4">
                    <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/10 rounded-full blur-2xl" />
                    
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase text-indigo-300">Gamified Progression</p>
                        <h4 className="text-lg font-black font-display tracking-tight">Level {learningStats.level} Student Scholar</h4>
                      </div>
                      <div className="text-sm font-black text-slate-400 font-mono">
                        {learningStats.xp} / 500 XP to next standing
                      </div>
                    </div>

                    <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${(learningStats.xp / 500) * 100}%` }} />
                    </div>

                    <div className="flex items-center gap-2 text-xs text-indigo-200 bg-indigo-950/40 border border-indigo-800/35 p-3 rounded-xl font-semibold">
                      <Info className="h-4.5 w-4.5 shrink-0 text-indigo-400" />
                      <span>Earn 10 XP for every quiz attempted, and 5 XP for every translation generated. Let's aim higher!</span>
                    </div>
                  </div>

                  {/* Study Progress Mock Chart via CSS elements */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Weekly Learning Hours Distribution</h4>
                    <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4">
                      <div className="h-32 flex items-end justify-between gap-2.5 pt-4">
                        {[
                          { day: "Mon", hrs: 1.5 },
                          { day: "Tue", hrs: 2.2 },
                          { day: "Wed", hrs: 0.8 },
                          { day: "Thu", hrs: 3.1 },
                          { day: "Fri", hrs: 1.8 },
                          { day: "Sat", hrs: 2.5 },
                          { day: "Sun", hrs: 1.2 }
                        ].map((d, idx) => {
                          const maxHr = 3.5;
                          const pct = (d.hrs / maxHr) * 100;
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                              <span className="text-[9px] font-mono font-black text-slate-400">{d.hrs}h</span>
                              <div 
                                style={{ height: `${pct}%` }} 
                                className="w-full bg-indigo-500 rounded-lg hover:bg-indigo-600 transition-all shadow-sm"
                              />
                              <span className="text-[10px] font-bold text-slate-500">{d.day}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: SETTINGS */}
              {activeMenuTab === "settings" && (
                <div className="space-y-6 text-left" id="settings-panel">
                  {/* Identity Edit */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase">Username Handle</label>
                        <div className="relative">
                          <span className="absolute left-3 top-3 text-slate-400 font-mono text-xs">@</span>
                          <input
                            type="text"
                            value={settingsForm.username || ""}
                            onChange={(e) => handleSettingsUsernameChange(e.target.value)}
                            maxLength={50}
                            className={`w-full bg-white border rounded-2xl pl-7 pr-10 py-2.5 text-xs font-semibold text-slate-700 ${
                              settingsUsernameStatus === "available" ? "border-emerald-500" :
                              settingsUsernameStatus === "taken" || settingsUsernameStatus === "invalid" ? "border-rose-500" :
                              "border-slate-200"
                            }`}
                          />
                          <div className="absolute right-3 top-3">
                            {settingsUsernameStatus === "validating" && <Loader2 className="h-4.5 w-4.5 text-slate-400 animate-spin" />}
                            {settingsUsernameStatus === "available" && <Check className="h-4.5 w-4.5 text-emerald-500" />}
                            {(settingsUsernameStatus === "taken" || settingsUsernameStatus === "invalid") && <AlertCircle className="h-4.5 w-4.5 text-rose-500" />}
                          </div>
                        </div>
                        {settingsUsernameStatus === "taken" && <p className="text-[10px] text-rose-600 font-bold">This username handle is already taken.</p>}
                        {settingsUsernameStatus === "invalid" && <p className="text-[10px] text-rose-600 font-bold">Username must be between 3 and 50 characters (alphanumeric & underscores).</p>}
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase">Display Name</label>
                        <input
                          type="text"
                          value={settingsForm.displayName || ""}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, displayName: e.target.value }))}
                          className="w-full bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Profile pic edit */}
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="relative">
                        <img 
                          src={settingsForm.profilePic || PRESELECTED_AVATARS[0]} 
                          alt="Settings Preview" 
                          className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg"
                        />
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="absolute bottom-0 right-0 bg-indigo-600 text-white rounded-full p-2 hover:bg-indigo-700 transition-all shadow"
                        >
                          <Camera className="h-4 w-4" />
                        </button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleSettingsFileSelect}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold">Click camera icon to upload custom avatar image</span>
                    </div>
                  </div>

                  {/* Bio & preferences edit */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase">Personal Bio</label>
                      <textarea
                        value={settingsForm.bio || ""}
                        onChange={(e) => setSettingsForm(prev => ({ ...prev, bio: e.target.value.slice(0, 160) }))}
                        rows={3}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 resize-none focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase">Academic Class</label>
                        <select
                          value={settingsForm.grade || "Grades 6–8"}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, grade: e.target.value as GradeLevelType }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          {GRADES.map((g) => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase">Syllabus Language</label>
                        <select
                          value={settingsForm.preferredLanguage || "Neutral Indian English"}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, preferredLanguage: e.target.value as LanguageType }))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          {LANGUAGES.map((lang) => (
                            <option key={lang} value={lang}>{lang}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Learning Interests edit */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase">Update Preferred Academic Interests</label>
                      <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                        {SUBJECTS.map((sub) => {
                          const isSelected = settingsForm.learningInterests?.includes(sub);
                          return (
                            <button
                              type="button"
                              key={sub}
                              onClick={() => toggleSettingsLearningInterest(sub)}
                              className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                                isSelected 
                                  ? "bg-indigo-600 text-white border-indigo-600" 
                                  : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Actions Settings */}
                  <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                    <div>
                      {settingsSavedSuccess && (
                        <span className="text-emerald-600 text-xs font-bold flex items-center gap-1">
                          <Check className="h-4 w-4" /> Profile saved successfully!
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveSettings}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all"
                    >
                      Save Profile Updates
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 6: NOTIFICATIONS */}
              {activeMenuTab === "notifications" && (
                <div className="space-y-6 text-left" id="notifications-panel">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="text-xs font-black uppercase text-slate-400">Manage Announcements</span>
                    <div className="flex gap-2.5">
                      <button
                        onClick={handleMarkAllNotifsAsRead}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                      >
                        Mark all read
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        onClick={handleClearAllNotifs}
                        className="text-xs font-bold text-rose-600 hover:text-rose-700"
                      >
                        Clear notifications
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`p-4 rounded-2xl border transition-all flex gap-3 relative overflow-hidden ${
                          notif.isRead 
                            ? "bg-white border-slate-100 text-slate-500 opacity-75" 
                            : "bg-indigo-50/20 border-indigo-100 text-slate-800"
                        }`}
                      >
                        {!notif.isRead && (
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600" />
                        )}
                        <div className="h-8 w-8 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg flex items-center justify-center shrink-0">
                          {notif.type === "academic" ? <Award className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-extrabold">{notif.title}</h4>
                            <span className="text-[9px] text-slate-400 font-bold">{notif.timestamp}</span>
                          </div>
                          <p className="text-xs leading-relaxed font-semibold">{notif.message}</p>
                        </div>
                      </div>
                    ))}

                    {notifications.length === 0 && (
                      <div className="text-center py-12 space-y-2">
                        <Bell className="h-10 w-10 text-slate-200 mx-auto" />
                        <p className="text-xs font-extrabold text-slate-400 uppercase">No active notifications</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 7: HELP & SUPPORT */}
              {activeMenuTab === "support" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left" id="help-support-panel">
                  {/* FAQs list */}
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Search FAQ Database</h4>
                      <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          value={helpSearch}
                          onChange={(e) => setHelpSearch(e.target.value)}
                          placeholder="e.g. Save, voice, level..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-9 pr-4 py-2 text-xs font-semibold text-slate-700"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                      {filteredFaqs.map((faq, idx) => (
                        <div key={idx} className="bg-slate-50 p-4 border border-slate-100 rounded-xl space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                            <Info className="h-3.5 w-3.5 text-indigo-600" /> {faq.q}
                          </p>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">{faq.a}</p>
                        </div>
                      ))}
                      {filteredFaqs.length === 0 && (
                        <p className="text-xs text-slate-400 font-bold uppercase text-center">No FAQ matches found.</p>
                      )}
                    </div>
                  </div>

                  {/* Support assistant chat simulator */}
                  <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-between gap-4 h-[420px]">
                    <div className="space-y-1">
                      <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                        <UserCheck className="h-4 w-4 text-emerald-600" /> Contact Support Desk
                      </h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Online Support Agent Simulation</p>
                    </div>

                    {/* Chat messages */}
                    <div className="flex-1 overflow-y-auto space-y-3 p-2 bg-white rounded-xl border border-slate-100/60 flex flex-col">
                      {supportChat.map((msg, i) => (
                        <div 
                          key={i} 
                          className={`max-w-[85%] p-3 rounded-2xl text-xs space-y-0.5 ${
                            msg.sender === "user" 
                              ? "bg-indigo-600 text-white self-end rounded-tr-none" 
                              : "bg-slate-100 text-slate-700 self-start rounded-tl-none"
                          }`}
                        >
                          <p className="font-semibold">{msg.text}</p>
                          <span className="block text-[8px] text-right opacity-60 font-mono">{msg.time}</span>
                        </div>
                      ))}
                      {supportLoading && (
                        <div className="self-start bg-slate-100 text-slate-400 p-3 rounded-2xl text-xs flex items-center gap-1.5">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> <span>Agent typing response...</span>
                        </div>
                      )}
                    </div>

                    {/* Message input */}
                    <form onSubmit={handleSendSupportMessage} className="flex gap-2">
                      <input
                        type="text"
                        value={supportMessage}
                        onChange={(e) => setSupportMessage(e.target.value)}
                        placeholder="Type support inquiry..."
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                      >
                        Send
                      </button>
                    </form>
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
