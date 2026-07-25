import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Filter, Heart, MessageCircle, Share2, Bookmark, UserPlus, UserCheck, 
  Shield, ShieldAlert, Bell, Edit3, Settings, Play, Pause, ChevronRight, 
  ChevronLeft, AlertCircle, Sparkles, Newspaper, Calendar, BookOpen, 
  GraduationCap, Award, Check, Trash, Plus, ThumbsUp, Flame, X, Send, Flag, 
  Compass, Info, Users, BellOff, User
} from "lucide-react";

// Import modular sections
import { ReelsSection } from "./community/ReelsSection";
import { RevisionSection } from "./community/RevisionSection";
import { ProfileSection, UserProfile } from "./community/ProfileSection";

// --- Custom Interfaces ---
interface CommentItem {
  id: string;
  author: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
  likes: number;
  replies?: { id: string; author: string; authorAvatar: string; text: string; timestamp: string }[];
}

interface CommunityPost {
  id: string;
  author: string;
  authorAvatar: string;
  authorRole: string; // e.g., "Educator", "Class 12 Aspirant", "Zenith Admin"
  isVerified: boolean;
  category: "Official Announcements" | "Education News" | "Rapid Revision" | "Study Notes" | "Infographics" | "Exam Updates" | "Daily Quiz" | "Concept of the Day" | "Motivation";
  examTag?: "NEET" | "JEE" | "CUET" | "CBSE Class 12" | "CBSE Class 10" | "State Boards" | "UGC" | "NEP" | "Scholarships";
  title: string;
  content: string;
  likes: number;
  comments: CommentItem[];
  savedCount: number;
  timestamp: string;
  isPinned?: boolean;
  quizData?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

// --- Initial Mock Database ---
const INITIAL_POSTS: CommunityPost[] = [
  {
    id: "post-1",
    author: "Zenith NTA Admin",
    authorAvatar: "🤖",
    authorRole: "ZenithGPT Official Admin",
    isVerified: true,
    category: "Official Announcements",
    examTag: "NEET",
    title: "NTA Update: Simulated Lab Experiments Added to NEET Syllabus",
    content: "Official update from NTA: In a historic move to counteract simple rote learning, NEET UG will now dedicate 15% marks weightage to simulated lab titration and botanical experimental setups. Make sure you revise your standard lab manuals and practical appendices closely! Ask ZenithGPT's AI Tutor for simulated titration walkthroughs.",
    likes: 384,
    savedCount: 195,
    timestamp: "3 hours ago",
    isPinned: true,
    comments: [
      {
        id: "c1",
        author: "Aman_NEET_2026",
        authorAvatar: "🔬",
        text: "This is brilliant! Finally, we don't just have to memorize textbook reactions.",
        timestamp: "2 hours ago",
        likes: 12,
        replies: [
          { id: "r1", author: "Dr. Sharma", authorAvatar: "👨‍🏫", text: "Indeed. Focus on the chemical indicators like Phenolphthalein!", timestamp: "1 hour ago" }
        ]
      }
    ]
  },
  {
    id: "post-2",
    author: "Prof. Sharma (Physics)",
    authorAvatar: "👨‍🏫",
    authorRole: "Verified Educator",
    isVerified: true,
    category: "Concept of the Day",
    examTag: "JEE",
    title: "Concept of the Day: Quantum Tunneling Wave Function Decay",
    content: "Why do alpha particles escape the atomic nucleus? Quantum mechanics! A particle hitting a barrier has a wave function that doesn't drop to 0 instantly inside a thin barrier. It decays exponentially. If the barrier is thin enough, part of the wave function continues on the outside! Check out our vertical reels tab for a cool visual animation of this! 🌌",
    likes: 245,
    savedCount: 92,
    timestamp: "5 hours ago",
    comments: [
      {
        id: "c2",
        author: "TechStudent_42",
        authorAvatar: "💻",
        text: "Incredibly clear. Does this also apply to flash memories in computing?",
        timestamp: "4 hours ago",
        likes: 5
      }
    ]
  },
  {
    id: "post-3",
    author: "Nikita (Class 12 CBSE)",
    authorAvatar: "👩‍🎓",
    authorRole: "Student Creator",
    isVerified: false,
    category: "Study Notes",
    examTag: "CBSE Class 12",
    title: "Organic Chemistry: Conversion Roadmap PDF summary",
    content: "Hey guys! Compiled my hand-written roadmap for organic conversions (Alcohols to Aldehydes to Carboxylic Acids). Remember, using PCC avoids over-oxidation to carboxylic acid, keeping it at the aldehyde level. Comment below if you want the link to the full high-res Infographic! 🧪📚 #ChemistryRoadmaps #CBSEClass12",
    likes: 512,
    savedCount: 402,
    timestamp: "1 day ago",
    comments: [
      {
        id: "c3",
        author: "Rohan_Boards",
        authorAvatar: "🎒",
        text: "Yes please, Nikita! PCC vs KMnO4 is always confusing. Need this badly!",
        timestamp: "12 hours ago",
        likes: 8
      }
    ]
  },
  {
    id: "post-4",
    author: "Zenith Daily Challenge",
    authorAvatar: "🏆",
    authorRole: "ZenithGPT Official Admin",
    isVerified: true,
    category: "Daily Quiz",
    examTag: "UGC",
    title: "Daily UGC Paper-1 Challenge: Credit Portability & ABC",
    content: "Under the NEP 2020 and University Grants Commission guidelines, what does the 'ABC' stand for in credit portabilities?",
    likes: 182,
    savedCount: 22,
    timestamp: "18 hours ago",
    quizData: {
      question: "What does 'ABC' stand for under NEP credit portability?",
      options: [
        "Academic Bank of Credits",
        "Active Business College",
        "Association of Board Councils",
        "Applied Bureau of Curriculum"
      ],
      correctIndex: 0,
      explanation: "ABC stands for Academic Bank of Credits. It is a digital repository where university students can store, accumulate, and transfer vocational or practical credits toward their final degree."
    },
    comments: []
  },
  {
    id: "post-5",
    author: "Dr. Verma (Math)",
    authorAvatar: "👨‍💻",
    authorRole: "Verified Educator",
    isVerified: true,
    category: "Motivation",
    examTag: "Scholarships",
    title: "The power of compound learning: 1% rule",
    content: "Studying 10 hours on Sunday and 0 hours the rest of the week leads to burnout and 0 retention. Doing 45 minutes of active retrieval practice every single day compounding over 6 months will get you into the top 1% of CBSE, JEE, or NEET candidates. Consistency is a superpower. Track your streak on your profile! 🚀 #StudyStreak #CompoundLearning",
    likes: 310,
    savedCount: 88,
    timestamp: "2 days ago",
    comments: []
  }
];

const TRENDING_HASHTAGS = [
  { tag: "#NEET2026", count: "12.4k posts" },
  { tag: "#CBSEBoards", count: "8.9k posts" },
  { tag: "#ChemistryRoadmaps", count: "4.2k posts" },
  { tag: "#PhysicsTricks", count: "3.5k posts" },
  { tag: "#StudyStreak", count: "2.1k posts" }
];

const POPULAR_COMMUNITIES = [
  { name: "NEET Warriors 🧬", members: "14.5k members" },
  { name: "JEE Advanced Prep 📐", members: "19.2k members" },
  { name: "Class 10 CBSE Board Hub 🎒", members: "8.4k members" },
  { name: "Coding & AI Olympiads 💻", members: "6.7k members" }
];

const RECOMENDED_CREATORS = [
  { name: "Dr. Sharma (Bio)", role: "Educator", avatar: "🧬", posts: 142 },
  { name: "Rohan (IIT-D)", role: "Mentor", avatar: "🎓", posts: 64 },
  { name: "Srinivasan_Math", role: "Educator", avatar: "📐", posts: 190 }
];

// --- Educational Awareness Hub Mock Data ---
interface HubQuote {
  quote: string;
  author: string;
  role: string;
  tags: string[];
}

interface ChallengeItem {
  id: string;
  icon: string;
  title: string;
  challengeText: string;
  evidence: string;
  solutionText: string;
  zenithFeature: string;
  zenithTab: "chat" | "simplifier" | "translator" | "quiz" | "revision" | "learningHub";
}

interface NewsUpdate {
  id: string;
  category: "NEET" | "CUET" | "JEE" | "CBSE" | "State Boards" | "UGC" | "NTA" | "NEP";
  title: string;
  summary: string;
  content: string;
  date: string;
  isImportant: boolean;
  takeaway: string;
  zenithTip: string;
}

const HUB_QUOTES: HubQuote[] = [
  {
    quote: "Live as if you were to die tomorrow. Learn as if you were to live forever.",
    author: "Mahatma Gandhi",
    role: "Father of the Nation, Philosopher & Leader",
    tags: ["Lifelong Learning", "Wisdom"]
  },
  {
    quote: "Education is the manifestation of the perfection already in man.",
    author: "Swami Vivekananda",
    role: "Spiritual Leader & Youth Icon",
    tags: ["Self-Realization", "Potential"]
  },
  {
    quote: "Learning gives creativity, creativity leads to thinking, thinking provides knowledge, and knowledge makes you great.",
    author: "Dr. A.P.J. Abdul Kalam",
    role: "Missile Man & Former President of India",
    tags: ["Creativity", "Knowledge", "Growth"]
  },
  {
    quote: "The highest education is that which does not merely give us information but makes our life in harmony with all existence.",
    author: "Rabindranath Tagore",
    role: "Nobel Laureate & Visionary Educator",
    tags: ["Harmony", "Holistic Education"]
  },
  {
    quote: "Education is that which makes a man fearless, teaches him the lesson of unity, makes him aware of his rights and inspires him to struggle.",
    author: "Dr. B.R. Ambedkar",
    role: "Architect of the Indian Constitution & Reformer",
    tags: ["Empowerment", "Equality"]
  },
  {
    quote: "Education is the most powerful weapon which you can use to change the world.",
    author: "Nelson Mandela",
    role: "Anti-Apartheid Revolutionary & Nobel Peace Laureate",
    tags: ["Global Impact", "Transformation"]
  }
];

const EDUCATION_CHALLENGES: ChallengeItem[] = [
  {
    id: "pressure",
    icon: "🧠",
    title: "Hyper-Competitive Exam Pressure",
    challengeText: "The high-stakes nature of entrance exams like JEE and NEET fosters severe anxiety, fear of failure, and mental health crises among millions of young aspirants every year.",
    evidence: "Studies indicate over 65% of Indian students feel extreme academic stress, compounded by rigorous coaching routines.",
    solutionText: "Low-stress continuous assessment, bite-sized gamified revision, and conversational tutoring that adapts to the student's psychological pace.",
    zenithFeature: "low-pressure interactive gaming and micro-practice sessions that reward consistent effort rather than rank pressure.",
    zenithTab: "learningHub"
  },
  {
    id: "rote",
    icon: "📖",
    title: "The Rote Learning Epidemic",
    challengeText: "Conventional teaching prioritizes memorizing direct formulas and text passages rather than fostering deep intuitive understanding or practical, lateral analytical thinking.",
    evidence: "Over 80% of board questions traditionally check recall capacity rather than logical application, causing a major cognitive barrier.",
    solutionText: "Dynamic multi-modal query resolution, customized real-world analogies, and systematic root-cause tracing for tough academic theories.",
    zenithFeature: "Textbook Decoder and conceptual analogies that explain the underlying 'why' in simple, conversational language.",
    zenithTab: "simplifier"
  },
  {
    id: "access",
    icon: "🗺️",
    title: "Unequal Access & High Cost",
    challengeText: "High-quality exam guidance is hyper-concentrated in expensive commercial coaching capitals. Remote, low-income, and rural students face severe resource deficits.",
    evidence: "Average coaching institute expenses exceed the annual income of over 70% of Indian households, causing a critical socio-economic divide.",
    solutionText: "Completely open-source, democratized digital education modules equipped with regional Indian linguistic adapters and expert pedagogy.",
    zenithFeature: "Multilingual Dictionary and instant 24/7 vernacular AI instruction at absolutely zero cost to the student.",
    zenithTab: "translator"
  },
  {
    id: "mental",
    icon: "❤️",
    title: "Neglected Student Well-being",
    challengeText: "A high student-to-teacher ratio (often 60:1) leaves students feeling isolated, unheard, and unable to resolve minor doubts, directly harming confidence.",
    evidence: "According to school counseling registries, over half of students state they feel hesitant to ask questions in regular classrooms due to peer-judgment.",
    solutionText: "A completely judgment-free, infinite-patience private AI mentor that actively validates learning curves and provides positive reinforcement.",
    zenithFeature: "AI Tutor Chat which holds unlimited sessions with supportive feedback, personalized explanations, and zero judgment.",
    zenithTab: "chat"
  },
  {
    id: "skills",
    icon: "⚡",
    title: "Academic-to-Industry Skill Gaps",
    challengeText: "Standard curriculum guidelines focus heavily on historic abstract knowledge, failing to connect topics with software logic, creative communication, and career execution.",
    evidence: "Industry research shows only 45% of Indian college graduates meet immediate workplace skill requirements due to outdated textbook curricula.",
    solutionText: "Interdisciplinary curricula that bridge physics, biology, and chemistry with computer science, technology, and real-world application.",
    zenithFeature: "Dynamic simulated MCQs and interactive gamified logic that prompt students to explore active real-world scenarios.",
    zenithTab: "quiz"
  }
];

const NEWS_UPDATES: NewsUpdate[] = [
  {
    id: "news-1",
    category: "NEP",
    title: "Bi-Annual Board Exams Proposed Under New Curriculum Framework (NCF)",
    summary: "In line with the NEP 2020 objectives, the Ministry of Education has announced plans to offer board exams twice a year to reduce stress and allow students to retain their best scores.",
    content: "The National Curriculum Framework (NCF) has introduced bi-annual board exams starting next academic term. This structural change aims to shift CBSE and State Board exams away from year-end 'make-or-break' testing. Students can appear for subjects they feel fully prepared for, promoting progressive, continuous modular evaluation.",
    date: "July 18, 2026",
    isImportant: true,
    takeaway: "Students no longer have to suffer from single-day performance anxiety. Focus is shifting from rote syllabus completion to continuous progress.",
    zenithTip: "Use Zenith's Revision Hub to save key notes and mock-test weekly, staying prepared for both test cycles with zero stress!"
  },
  {
    id: "news-2",
    category: "NTA",
    title: "NTA Introduces Practical-Based Conceptual Questions for NEET UG",
    summary: "The National Testing Agency updates NEET biology and chemistry questions to incorporate direct practical laboratory observations, penalizing pure rote memorization.",
    content: "Following suggestions from academic experts, NTA is increasing the ratio of practical-based conceptual application queries. About 15% of biological anatomy and inorganic chemistry questions will now examine real laboratory setups, experimental observations, and titrations.",
    date: "July 15, 2026",
    isImportant: true,
    takeaway: "Pure memorization of textbooks won't suffice. You must understand laboratory procedures and chemical indications.",
    zenithTip: "Use our 'Cyberpunk Confrontation' or experimental simulations in the Learning Hub to master practical science questions!"
  },
  {
    id: "news-3",
    category: "JEE",
    title: "JEE Main Registration Updates & Numerical Section Negative Marking",
    summary: "NTA releases updated guidelines for JEE Main entrance exam, reintroducing negative marking parameters in Section B numerical value questions.",
    content: "The Joint Entrance Examination (JEE) Board has finalized that Section B (numerical fill-in questions) will continue to carry negative marking (-1) for incorrect attempts. This adjustment demands higher calculation accuracy and rigorous mock-testing before guessing answers.",
    date: "July 12, 2026",
    isImportant: false,
    takeaway: "Accuracy is now more critical than speed. Double-check your decimals and mathematical constants.",
    zenithTip: "Take custom conceptual quizzes inside our Interactive Quiz Station to master step-by-step problem-solving."
  },
  {
    id: "news-4",
    category: "CUET",
    title: "CUET UG Transitioning to Hybrid OMR-Computer Based Test Format",
    summary: "NTA updates CUET exam administration to a hybrid format (OMR sheets for high-volume subjects, CBT for others) to streamline schedules.",
    content: "The Common University Entrance Test (CUET) will employ a hybrid system to improve access and reduce scheduling delays across rural locations. Core subjects with over 100,000 applicants will feature traditional pen-and-paper OMR sheets, while specialized electives remain on the Computer Based Test framework.",
    date: "July 08, 2026",
    isImportant: false,
    takeaway: "Be prepared for both physical bubble-marking speed and screen-reading comprehension.",
    zenithTip: "Ask ZenithGPT AI Tutor for active reading comprehension drills and CUET format question sheets."
  },
  {
    id: "news-5",
    category: "CBSE",
    title: "CBSE Class 10 & 12 Skill-Based Questions Weightage Rises to 50%",
    summary: "CBSE curriculum board accelerates transition towards competency-focused assessment, dedicating 50% marks to case-based and analytical questions.",
    content: "In a powerful attempt to reform rote culture, CBSE has modified the exam pattern for board classes. Traditional direct questions are being replaced by case studies, passage-based comprehensions, assertion-reason, and multi-disciplinary real-world application problems.",
    date: "June 28, 2026",
    isImportant: true,
    takeaway: "Class 10 & 12 boards will assess your ability to apply science and math concepts to real-world scenarios.",
    zenithTip: "Convert hard NCERT chapters into real-world stories and cases using the 'Textbook Decoder' tool!"
  },
  {
    id: "news-6",
    category: "UGC",
    title: "Academic Bank of Credits (ABC) Integration Made Mandatory",
    summary: "UGC mandates all higher education institutions to register student accounts in the national Academic Bank of Credits (ABC) system.",
    content: "The University Grants Commission (UGC) is accelerating NEP-2020's flexible credit portability. Every higher education student in India will now hold a unique ABC ID. Credits scored in offline or digital skill modules (like SWAYAM or certified university projects) accumulate in this centralized repository, allowing easy multi-entry and multi-exit college degrees.",
    date: "June 20, 2026",
    isImportant: false,
    takeaway: "Your college education is becoming modular. You can pause or switch programs without losing your earned credits.",
    zenithTip: "Gain confidence by compiling your revision records and test badges to build your learning profile today."
  }
];

export function CommunityPage() {
  const [activeTab, setActiveTab] = useState<"hub" | "feed" | "revision" | "reels" | "profile">("hub");

  // --- Educational Awareness & Engagement Hub States ---
  const [currentQuoteIdx, setCurrentQuoteIdx] = useState(0);
  const [selectedNews, setSelectedNews] = useState<NewsUpdate | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>("pressure");
  
  // --- Profile state synced from child or localStorage ---
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // --- Feed database with LocalStorage persistence ---
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [followedCreators, setFollowedCreators] = useState<string[]>([]);
  const [joinedCommunities, setJoinedCommunities] = useState<string[]>([]);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [savedPosts, setSavedPosts] = useState<string[]>([]);
  const [reportedPosts, setReportedPosts] = useState<string[]>([]);
  const [notifiedCreators, setNotifiedCreators] = useState<string[]>([]);

  // --- Interactive Quiz states ---
  const [quizAttempts, setQuizAttempts] = useState<Record<string, number>>({}); // postId -> selectedOptionIndex
  const [showQuizExplanation, setShowQuizExplanation] = useState<Record<string, boolean>>({});

  // --- Create Post States ---
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState<any>("Study Notes");
  const [newPostExamTag, setNewPostExamTag] = useState<any>("CBSE Class 12");
  const [showCreatePost, setShowCreatePost] = useState(false);

  // --- Comments Modal States ---
  const [selectedPostForComments, setSelectedPostForComments] = useState<CommunityPost | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [newReplyText, setNewReplyText] = useState("");
  const [activeReplyCommentId, setActiveReplyCommentId] = useState<string | null>(null);

  // --- Notification Center States ---
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<{ id: string; text: string; time: string; read: boolean }[]>([
    { id: "n1", text: "Welcome to ZenithGPT Community! Follow educators to receive real-time updates.", time: "10 mins ago", read: false },
    { id: "n2", text: "Dr. Verma posted a new Math trick: det(kA) shortcut.", time: "2 hours ago", read: false },
    { id: "n3", text: "Zenith NTA Admin pinned: NTA Practical-Based MCQ Syllabus Changes.", time: "4 hours ago", read: true }
  ]);

  // --- Moderation Panel State ---
  const [showModerationPanel, setShowModerationPanel] = useState(false);

  // --- Init posts and profile ---
  useEffect(() => {
    // Load posts from local storage or set initial
    const savedPostsData = localStorage.getItem("zenith_community_posts");
    if (savedPostsData) {
      try {
        setPosts(JSON.parse(savedPostsData));
      } catch (e) {
        setPosts(INITIAL_POSTS);
      }
    } else {
      setPosts(INITIAL_POSTS);
    }

    // Load active profile
    const savedProfile = localStorage.getItem("zenith_user_profile");
    if (savedProfile) {
      try {
        setUserProfile(JSON.parse(savedProfile));
      } catch (e) {}
    }
  }, []);

  // Auto-rotate quotes banner
  useEffect(() => {
    if (activeTab !== "hub") return;
    const interval = setInterval(() => {
      setCurrentQuoteIdx((prev) => (prev + 1) % HUB_QUOTES.length);
    }, 6000); // rotate every 6 seconds
    return () => clearInterval(interval);
  }, [activeTab]);

  // Save posts to storage whenever updated
  const updatePostsState = (updated: CommunityPost[]) => {
    setPosts(updated);
    localStorage.setItem("zenith_community_posts", JSON.stringify(updated));
  };

  const handleProfileSync = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
  };

  // --- Interactions ---
  const handleLike = (postId: string) => {
    const alreadyLiked = likedPosts.includes(postId);
    const updatedLiked = alreadyLiked 
      ? likedPosts.filter(id => id !== postId) 
      : [...likedPosts, postId];
    setLikedPosts(updatedLiked);

    const updatedPosts = posts.map(p => {
      if (p.id === postId) {
        return { ...p, likes: p.likes + (alreadyLiked ? -1 : 1) };
      }
      return p;
    });
    updatePostsState(updatedPosts);

    // Live trigger notification if liked
    if (!alreadyLiked) {
      const targetPost = posts.find(p => p.id === postId);
      addNotification(`You liked ${targetPost?.author || "a creator"}'s post: "${targetPost?.title.substring(0, 20)}..."`);
    }
  };

  const handleSave = (postId: string) => {
    const alreadySaved = savedPosts.includes(postId);
    const updatedSaved = alreadySaved 
      ? savedPosts.filter(id => id !== postId) 
      : [...savedPosts, postId];
    setSavedPosts(updatedSaved);

    const updatedPosts = posts.map(p => {
      if (p.id === postId) {
        return { ...p, savedCount: p.savedCount + (alreadySaved ? -1 : 1) };
      }
      return p;
    });
    updatePostsState(updatedPosts);
    addNotification(alreadySaved ? "Removed post from your Saved items" : "Post successfully Bookmarked & Saved");
  };

  const handleFollow = (creatorName: string) => {
    const isFollowing = followedCreators.includes(creatorName);
    const updated = isFollowing 
      ? followedCreators.filter(c => c !== creatorName) 
      : [...followedCreators, creatorName];
    setFollowedCreators(updated);

    // Sync following count in local storage profile
    if (userProfile) {
      const updatedProfile = { 
        ...userProfile, 
        following: userProfile.following + (isFollowing ? -1 : 1) 
      };
      setUserProfile(updatedProfile);
      localStorage.setItem("zenith_user_profile", JSON.stringify(updatedProfile));
    }

    addNotification(isFollowing ? `Unfollowed ${creatorName}` : `You are now following ${creatorName}`);
  };

  const handleJoinCommunity = (commName: string) => {
    const isJoined = joinedCommunities.includes(commName);
    const updated = isJoined 
      ? joinedCommunities.filter(c => c !== commName) 
      : [...joinedCommunities, commName];
    setJoinedCommunities(updated);
    addNotification(isJoined ? `Left ${commName} group` : `Joined ${commName} study group!`);
  };

  const handleReport = (postId: string) => {
    if (!reportedPosts.includes(postId)) {
      setReportedPosts([...reportedPosts, postId]);
      addNotification("Thank you for keeping Zenith safe. Post reported and placed under administrator review.");
    }
  };

  const toggleNotifications = (creatorName: string) => {
    const isNotified = notifiedCreators.includes(creatorName);
    if (isNotified) {
      setNotifiedCreators(notifiedCreators.filter(c => c !== creatorName));
      addNotification(`Turned off post alerts for ${creatorName}`);
    } else {
      setNotifiedCreators([...notifiedCreators, creatorName]);
      addNotification(`Turned on high-priority alerts for ${creatorName}`);
    }
  };

  const handleShare = (post: CommunityPost) => {
    navigator.clipboard.writeText(`${window.location.origin}/community/post/${post.id}`);
    addNotification(`Copied shareable post link to clipboard!`);
  };

  // --- Post Creation ---
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const authorName = userProfile?.displayName || "Zenith Scholar";
    const authorAvatar = userProfile?.avatar || "🎓";
    const authorRole = userProfile?.grade ? `Verified ${userProfile.grade}` : "Student Creator";

    const newPost: CommunityPost = {
      id: `custom-post-${Date.now()}`,
      author: authorName,
      authorAvatar: authorAvatar,
      authorRole: authorRole,
      isVerified: false,
      category: newPostCategory,
      examTag: newPostExamTag,
      title: newPostTitle.trim(),
      content: newPostContent.trim(),
      likes: 0,
      savedCount: 0,
      timestamp: "Just now",
      comments: []
    };

    const updatedPosts = [newPost, ...posts];
    updatePostsState(updatedPosts);

    // Increment profile's post count
    if (userProfile) {
      const updatedProfile = { ...userProfile, postsCount: userProfile.postsCount + 1 };
      setUserProfile(updatedProfile);
      localStorage.setItem("zenith_user_profile", JSON.stringify(updatedProfile));
    }

    setNewPostTitle("");
    setNewPostContent("");
    setShowCreatePost(false);
    addNotification("Post published successfully to the searchable Zenith feed!");
  };

  // --- Comments management ---
  const handleAddComment = () => {
    if (!selectedPostForComments || !newCommentText.trim()) return;

    const commentAuthor = userProfile?.displayName || "You (Learner)";
    const commentAvatar = userProfile?.avatar || "🎓";

    const newComment: CommentItem = {
      id: `comment-${Date.now()}`,
      author: commentAuthor,
      authorAvatar: commentAvatar,
      text: newCommentText.trim(),
      timestamp: "Just now",
      likes: 0,
      replies: []
    };

    const updatedPosts = posts.map(p => {
      if (p.id === selectedPostForComments.id) {
        const updatedPost = { ...p, comments: [...p.comments, newComment] };
        setSelectedPostForComments(updatedPost); // update modal preview
        return updatedPost;
      }
      return p;
    });

    updatePostsState(updatedPosts);
    setNewCommentText("");
    addNotification("Comment posted to discussion thread.");
  };

  const handleAddReply = (commentId: string) => {
    if (!selectedPostForComments || !newReplyText.trim()) return;

    const replyAuthor = userProfile?.displayName || "You (Learner)";
    const replyAvatar = userProfile?.avatar || "🎓";

    const updatedPosts = posts.map(p => {
      if (p.id === selectedPostForComments.id) {
        const updatedComments = p.comments.map(c => {
          if (c.id === commentId) {
            const currentReplies = c.replies || [];
            return {
              ...c,
              replies: [...currentReplies, {
                id: `reply-${Date.now()}`,
                author: replyAuthor,
                authorAvatar: replyAvatar,
                text: newReplyText.trim(),
                timestamp: "Just now"
              }]
            };
          }
          return c;
        });

        const updatedPost = { ...p, comments: updatedComments };
        setSelectedPostForComments(updatedPost); // update modal
        return updatedPost;
      }
      return p;
    });

    updatePostsState(updatedPosts);
    setNewReplyText("");
    setActiveReplyCommentId(null);
  };

  // --- Helper Notifications ---
  const addNotification = (text: string) => {
    const newNotif = {
      id: `notif-${Date.now()}`,
      text,
      time: "Just now",
      read: false
    };
    setNotifications([newNotif, ...notifications]);
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  // --- Filtering Posts ---
  const filteredPosts = posts.filter(post => {
    // Search query matching
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.examTag && post.examTag.toLowerCase().includes(searchQuery.toLowerCase()));

    // Category matching
    const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;

    // Report / hide filter
    const isReported = reportedPosts.includes(post.id);

    return matchesSearch && matchesCategory && !isReported;
  });

  // Reported posts for the administration moderation center
  const adminReportedPosts = posts.filter(p => reportedPosts.includes(p.id));

  return (
    <div className="space-y-6 pb-12" id="community-hub-root">
      
      {/* 1. MAIN COMMUNITY SUB-HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Compass className="h-5 w-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display" style={{ fontSize: "20px" }}>
              ZenithGPT Community Hub
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium" style={{ fontSize: "10px" }}>
            Join thousands of active learners, follow verified educators, and share custom revision summaries in a safe, education-focused space.
          </p>
        </div>

        {/* Global Tab Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex bg-slate-50 border border-slate-100 p-1 rounded-xl w-full sm:w-auto justify-between gap-1">
            <button
              onClick={() => setActiveTab("hub")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${activeTab === "hub" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
              style={{ fontSize: "8px" }}
              id="tab-btn-hub"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Awareness & Updates</span>
            </button>
            <button
              onClick={() => setActiveTab("feed")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${activeTab === "feed" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
              id="tab-btn-feed"
            >
              <Newspaper className="h-3.5 w-3.5" />
              <span style={{ fontSize: "8px" }}>Discussion Feed</span>
            </button>
            <button
              onClick={() => setActiveTab("revision")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${activeTab === "revision" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
              style={{ fontSize: "8px" }}
              id="tab-btn-revision"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Rapid Revision</span>
            </button>
            <button
              onClick={() => setActiveTab("reels")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${activeTab === "reels" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
              id="tab-btn-reels"
            >
              <Play className="h-3.5 w-3.5" />
              <span style={{ fontSize: "8px" }}>Educational Reels</span>
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${activeTab === "profile" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
              id="tab-btn-profile"
            >
              <User className="h-3.5 w-3.5" />
              <span style={{ fontSize: "8px" }}>My Profile</span>
            </button>
          </div>

          {/* Quick Notification Bell */}
          <div className="relative shrink-0 ml-auto md:ml-0">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600 relative flex items-center justify-center"
              style={{ height: "30px", width: "30px" }}
              id="community-notif-bell-btn"
            >
              <Bell className="h-4.5 w-4.5" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-red-500 rounded-full border border-white" />
              )}
            </button>

            {/* Notification Dropdown Drawer */}
            <AnimatePresence>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-3xl shadow-2xl z-40 p-4 space-y-3" id="notif-dropdown">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold text-slate-800">Alert Center</span>
                    <button 
                      onClick={markAllNotificationsRead}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-extrabold"
                    >
                      Mark all read
                    </button>
                  </div>
                  
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {notifications.map(notif => (
                      <div 
                        key={notif.id} 
                        className={`p-2.5 rounded-xl border text-xs leading-snug space-y-1 transition-all ${
                          notif.read ? "bg-slate-50/50 border-slate-100 text-slate-500" : "bg-indigo-50/60 border-indigo-100 text-indigo-950 font-medium"
                        }`}
                      >
                        <p>{notif.text}</p>
                        <span className="text-[9px] text-slate-400 block">{notif.time}</span>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-4">No recent notifications</p>
                    )}
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC VIEW DISPLAY PANEL */}
      <AnimatePresence mode="wait">
        
        {/* --- TAB: EDUCATIONAL AWARENESS & ENGAGEMENT HUB --- */}
        {activeTab === "hub" && (
          <motion.div
            key="hub-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-8 pb-12"
          >
            {/* Component 1: Beautifully Designed, Auto-Rotating Quotation Banner */}
            <div className="relative bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 border border-indigo-800 rounded-3xl p-6 md:p-8 shadow-xl overflow-hidden flex flex-col items-center text-center">
              {/* Background abstract accents */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-15 -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-pink-500 rounded-full blur-3xl opacity-15 translate-x-1/2 translate-y-1/2" />

              {/* Quotes symbol */}
              <span className="text-5xl md:text-6xl text-indigo-500/40 font-serif leading-none select-none">“</span>

              <div className="min-h-[140px] md:min-h-[110px] flex flex-col justify-center max-w-3xl space-y-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuoteIdx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <p className="text-base sm:text-lg md:text-xl font-medium font-serif italic text-indigo-50 leading-relaxed">
                      {HUB_QUOTES[currentQuoteIdx].quote}
                    </p>
                    
                    <div className="space-y-0.5">
                      <p className="text-xs sm:text-sm font-extrabold text-indigo-300 tracking-wide">
                        — {HUB_QUOTES[currentQuoteIdx].author}
                      </p>
                      <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">
                        {HUB_QUOTES[currentQuoteIdx].role}
                      </p>
                    </div>

                    {/* Tag Badges */}
                    <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                      {HUB_QUOTES[currentQuoteIdx].tags.map(tag => (
                        <span key={tag} className="text-[9px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800 text-indigo-300">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Slider Controls */}
              <div className="flex items-center gap-4 mt-6 z-10">
                <button
                  onClick={() => setCurrentQuoteIdx((prev) => (prev - 1 + HUB_QUOTES.length) % HUB_QUOTES.length)}
                  className="p-1.5 rounded-full bg-indigo-900/40 hover:bg-indigo-800/60 border border-indigo-800/40 hover:border-indigo-700/60 text-indigo-300 hover:text-indigo-100 transition-all cursor-pointer"
                  aria-label="Previous quote"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>

                {/* Dot Indicators */}
                <div className="flex items-center gap-1.5">
                  {HUB_QUOTES.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentQuoteIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${currentQuoteIdx === idx ? "w-4 bg-indigo-400" : "w-1.5 bg-indigo-850"}`}
                      aria-label={`Go to quote ${idx + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => setCurrentQuoteIdx((prev) => (prev + 1) % HUB_QUOTES.length)}
                  className="p-1.5 rounded-full bg-indigo-900/40 hover:bg-indigo-800/60 border border-indigo-800/40 hover:border-indigo-700/60 text-indigo-300 hover:text-indigo-100 transition-all cursor-pointer"
                  aria-label="Next quote"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Component 2: "Reality of Today's Education System" Section */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-sm space-y-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 bg-amber-500 rounded-lg flex items-center justify-center text-white">
                    <Info className="h-4 w-4" />
                  </div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900 font-display">
                    Reality of Today&apos;s Education System
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  An evidence-based overview of critical systemic challenges in modern pedagogy, along with constructive remedies and how ZenithGPT bridges the gap.
                </p>
              </div>

              {/* Challenge layout selector & description */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                {/* Challenges Left-hand Selector column */}
                <div className="lg:col-span-5 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-widest block pb-1 border-b border-slate-100">
                    Systemic Bottlenecks
                  </span>
                  
                  <div className="space-y-1.5">
                    {EDUCATION_CHALLENGES.map(item => {
                      const isActive = selectedChallengeId === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSelectedChallengeId(item.id)}
                          className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                            isActive
                              ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                              : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/60"
                          }`}
                        >
                          <span className="text-lg shrink-0">{item.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-bold truncate ${isActive ? "text-white" : "text-slate-800"}`}>
                              {item.title}
                            </p>
                            <p className={`text-[10px] truncate ${isActive ? "text-slate-300" : "text-slate-400 font-medium"}`}>
                              {item.challengeText}
                            </p>
                          </div>
                          <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform ${isActive ? "rotate-90 text-indigo-400" : "text-slate-400"}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Challenge Details Panel */}
                <div className="lg:col-span-7 bg-slate-50 border border-slate-200/60 rounded-3xl p-5 md:p-6 flex flex-col justify-between space-y-6">
                  {(() => {
                    const activeChal = EDUCATION_CHALLENGES.find(c => c.id === selectedChallengeId)!;
                    return (
                      <>
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 pb-2 border-b border-slate-200/60">
                            <span className="text-2xl">{activeChal.icon}</span>
                            <div>
                              <h3 className="text-sm font-extrabold text-slate-900">{activeChal.title}</h3>
                              <span className="text-[9px] text-rose-500 font-extrabold tracking-widest uppercase">Critical Education Challenge</span>
                            </div>
                          </div>

                          {/* Challenge & Evidence */}
                          <div className="space-y-2">
                            <p className="text-xs text-slate-600 font-medium leading-relaxed font-serif">
                              {activeChal.challengeText}
                            </p>
                            <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex gap-2 items-start text-[11px] text-rose-900 font-medium leading-relaxed">
                              <span className="shrink-0 text-sm">📊</span>
                              <div>
                                <strong className="font-bold text-rose-950 block text-[10px] uppercase tracking-wider">Evidence & Data</strong>
                                {activeChal.evidence}
                              </div>
                            </div>
                          </div>

                          {/* Solutions */}
                          <div className="space-y-2 pt-1">
                            <h4 className="text-[10px] font-extrabold text-indigo-950 uppercase tracking-widest">Constructive Reforms</h4>
                            <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                              {activeChal.solutionText}
                            </p>
                          </div>
                        </div>

                        {/* Zenith Solution Integration Card */}
                        <div className="bg-indigo-900/5 hover:bg-indigo-900/10 border border-indigo-100 rounded-2xl p-4 space-y-3 transition-colors mt-auto">
                          <div className="flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" />
                            <span className="text-[11px] font-extrabold text-indigo-900 uppercase tracking-wider">ZenithGPT Actionable Bridge</span>
                          </div>
                          
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            ZenithGPT addresses this issue through our <strong className="text-indigo-900 font-semibold">{activeChal.zenithFeature}</strong>.
                          </p>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] text-indigo-700/80 font-bold">Safe, modern, & student-first environment.</span>
                            
                            <button
                              onClick={() => {
                                const btn = document.getElementById(`nav-tab-btn-${activeChal.zenithTab}`);
                                if (btn) {
                                  btn.click();
                                  addNotification(`Navigated to our specialized ${activeChal.zenithTab === "learningHub" ? "Learning Hub & Games" : activeChal.zenithTab} to support your learning!`);
                                }
                              }}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              <span>Try Feature</span>
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Component 3: "Latest Education News & Exam Updates" Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <Newspaper className="h-4.5 w-4.5 text-indigo-600" />
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900 font-display">
                      Latest Education News & Exam Updates
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Critical alerts regarding NEET, CUET, JEE, CBSE Boards, State Boards, UGC, NTA, and NEP 2020 policies.
                  </p>
                </div>
                
                <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold">
                  Live Stream Active
                </span>
              </div>

              {/* News cards responsive grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {NEWS_UPDATES.map(news => (
                  <div
                    key={news.id}
                    className={`bg-white border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative ${
                      news.isImportant ? "border-l-4 border-l-amber-500 hover:border-slate-300" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {/* Important marker */}
                    {news.isImportant && (
                      <span className="absolute top-3.5 right-3.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                      </span>
                    )}

                    <div className="space-y-3">
                      {/* Meta info */}
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${
                          news.category === "NEP" || news.category === "UGC" ? "bg-purple-50 text-purple-700 border border-purple-100" :
                          news.category === "NEET" || news.category === "JEE" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                          news.category === "CBSE" ? "bg-blue-50 text-blue-700 border border-blue-100" :
                          "bg-slate-50 text-slate-700 border border-slate-200/60"
                        }`}>
                          {news.category} UPDATE
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {news.date}
                        </span>
                      </div>

                      {/* Title & brief */}
                      <div className="space-y-1">
                        <h3 className="text-xs sm:text-sm font-extrabold text-slate-800 leading-snug hover:text-indigo-600 transition-colors">
                          {news.title}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-3">
                          {news.summary}
                        </p>
                      </div>
                    </div>

                    {/* Bottom read trigger */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium font-mono">Education Desk</span>
                      <button
                        onClick={() => setSelectedNews(news)}
                        className="text-xs font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Read More</span>
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 1: DISCUSSION SOCIAL FEED */}
        {activeTab === "feed" && (
          <motion.div
            key="feed-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            
            {/* Left Feed Section: Search, Filters, and Posts */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Search & Global Category Swipers */}
              <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-sm space-y-3">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search people, hashtags, exam categories, topics..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800 font-medium shadow-inner"
                    id="global-community-search"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Horizontal Category Pill Swiper */}
                <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 max-w-full">
                  {["All", "Official Announcements", "Education News", "Study Notes", "Infographics", "Daily Quiz", "Concept of the Day", "Motivation"].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${selectedCategory === cat ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/60"}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Create Post Widget Trigger */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
                {!showCreatePost ? (
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-indigo-50 flex items-center justify-center text-lg shadow-inner">
                      {userProfile?.avatar || "🎓"}
                    </div>
                    <button
                      onClick={() => setShowCreatePost(true)}
                      className="flex-1 text-left px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-400 font-medium hover:bg-slate-100/60 transition-all cursor-pointer"
                    >
                      Share a physics tip, board exam doubt, or formula flashcard...
                    </button>
                    <button
                      onClick={() => setShowCreatePost(true)}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-2xl shadow-sm shrink-0 transition-all"
                    >
                      Post
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCreatePost} className="space-y-4 animate-fade-in">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                      <span className="text-xs font-extrabold text-slate-800">Publish to Zenith Feed</span>
                      <button 
                        type="button" 
                        onClick={() => setShowCreatePost(false)} 
                        className="text-slate-400 hover:text-slate-600 text-xs"
                      >
                        ✕ Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Topic Category</label>
                        <select
                          value={newPostCategory}
                          onChange={(e) => setNewPostCategory(e.target.value as any)}
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-700"
                        >
                          <option value="Study Notes">Study Notes</option>
                          <option value="Infographics">Infographics</option>
                          <option value="Concept of the Day">Concept of the Day</option>
                          <option value="Motivation">Motivation</option>
                          <option value="Education News">Education News</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Associated Exam</label>
                        <select
                          value={newPostExamTag}
                          onChange={(e) => setNewPostExamTag(e.target.value as any)}
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-700"
                        >
                          <option value="CBSE Class 12">CBSE Class 12</option>
                          <option value="CBSE Class 10">CBSE Class 10</option>
                          <option value="NEET">NEET Exam</option>
                          <option value="JEE">JEE Main</option>
                          <option value="CUET">CUET</option>
                          <option value="Scholarships">Scholarships</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder="Add a catchy title..."
                        value={newPostTitle}
                        onChange={(e) => setNewPostTitle(e.target.value)}
                        required
                        className="w-full px-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-extrabold"
                      />
                      <textarea
                        placeholder="Share your equations, tricks, links, or insights here..."
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        required
                        className="w-full px-4 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium h-24 resize-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-150">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                      >
                        Publish Post
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* POSTS LIST FEED */}
              <div className="space-y-6">
                <AnimatePresence mode="popLayout">
                  {filteredPosts.map(post => {
                    const isLiked = likedPosts.includes(post.id);
                    const isSaved = savedPosts.includes(post.id);
                    const isFollowing = followedCreators.includes(post.author);
                    const isNotified = notifiedCreators.includes(post.author);

                    return (
                      <motion.article
                        key={post.id}
                        layout
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className={`bg-white border rounded-3xl p-5 shadow-sm relative space-y-4 transition-all hover:border-slate-300 ${post.isPinned ? "border-l-4 border-l-indigo-600 bg-gradient-to-r from-indigo-50/10 to-transparent" : "border-slate-200"}`}
                        id={`feed-post-${post.id}`}
                      >
                        {/* Pinned Marker */}
                        {post.isPinned && (
                          <div className="flex items-center gap-1 text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full w-max">
                            <Sparkles className="h-3 w-3" />
                            <span>Pinned Announcement</span>
                          </div>
                        )}

                        {/* Card Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-xl shadow-inner border border-slate-200">
                              {post.authorAvatar}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-extrabold text-slate-800">{post.author}</span>
                                {post.isVerified && (
                                  <span className="h-4 w-4 bg-indigo-500 rounded-full flex items-center justify-center text-[8px] text-white font-extrabold" title="Verified Creator">
                                    ✓
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400 font-bold block">{post.authorRole} • {post.timestamp}</span>
                            </div>
                          </div>

                          {/* Quick Follow and Notification Alert Toggles */}
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleFollow(post.author)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${isFollowing ? "bg-slate-100 text-slate-500 border-slate-200" : "bg-indigo-50 text-indigo-700 border-indigo-100 hover:bg-indigo-100"}`}
                            >
                              {isFollowing ? "Following" : "+ Follow"}
                            </button>

                            <button
                              onClick={() => toggleNotifications(post.author)}
                              className={`p-1.5 rounded-lg border transition-all ${isNotified ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-slate-50 hover:bg-slate-100 text-slate-400 border-slate-150"}`}
                              title={isNotified ? "Turn off alerts" : "Alert on new posts"}
                            >
                              {isNotified ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>

                        {/* Title & Body */}
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                              {post.category}
                            </span>
                            {post.examTag && (
                              <span className="text-[9px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100">
                                {post.examTag}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm sm:text-base font-extrabold text-slate-800 leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed font-serif">
                            {post.content}
                          </p>
                        </div>

                        {/* Embed Daily Quizzes if present */}
                        {post.quizData && (
                          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3 shadow-inner">
                            <div className="flex items-center gap-1.5 text-xs text-indigo-950 font-extrabold">
                              <Award className="h-4 w-4 text-indigo-600" />
                              <span>Zenith Daily MCQ Quiz</span>
                            </div>
                            <p className="text-xs font-bold text-slate-700">{post.quizData.question}</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {post.quizData.options.map((option, idx) => {
                                const selectedIdx = quizAttempts[post.id];
                                const hasAttempted = selectedIdx !== undefined;
                                const isCorrect = idx === post.quizData?.correctIndex;
                                const isSelected = selectedIdx === idx;

                                let btnStyle = "bg-white hover:bg-indigo-50/50 text-slate-700 border-slate-200";
                                if (hasAttempted) {
                                  if (isCorrect) btnStyle = "bg-emerald-50 text-emerald-800 border-emerald-300";
                                  else if (isSelected) btnStyle = "bg-rose-50 text-rose-800 border-rose-300";
                                  else btnStyle = "bg-white opacity-50 border-slate-100 cursor-not-allowed";
                                }

                                return (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      if (hasAttempted) return;
                                      setQuizAttempts({ ...quizAttempts, [post.id]: idx });
                                    }}
                                    className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between ${btnStyle}`}
                                  >
                                    <span>{option}</span>
                                    {hasAttempted && isCorrect && <Check className="h-4 w-4 text-emerald-600 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>

                            {quizAttempts[post.id] !== undefined && (
                              <div className="bg-white border border-slate-200 p-3 rounded-xl animate-fade-in space-y-1.5">
                                <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-widest block">EXPLANATION</span>
                                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                                  {post.quizData.explanation}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Interactive Buttons Bar */}
                        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 font-bold shrink-0">
                          
                          {/* Like */}
                          <button
                            onClick={() => handleLike(post.id)}
                            className={`flex items-center gap-1.5 transition-all hover:text-rose-600 ${isLiked ? "text-rose-600" : ""}`}
                          >
                            <Heart className={`h-4.5 w-4.5 ${isLiked ? "fill-rose-500 text-rose-500 animate-bounce" : ""}`} />
                            <span>{post.likes}</span>
                          </button>

                          {/* Comment trigger */}
                          <button
                            onClick={() => setSelectedPostForComments(post)}
                            className="flex items-center gap-1.5 hover:text-indigo-600 transition-all"
                          >
                            <MessageCircle className="h-4.5 w-4.5" />
                            <span>{post.comments.length} Comments</span>
                          </button>

                          {/* Save / Bookmark */}
                          <button
                            onClick={() => handleSave(post.id)}
                            className={`flex items-center gap-1.5 transition-all hover:text-amber-500 ${isSaved ? "text-amber-500" : ""}`}
                          >
                            <Bookmark className={`h-4.5 w-4.5 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
                            <span>{isSaved ? "Saved" : "Save"}</span>
                          </button>

                          {/* Share link */}
                          <button
                            onClick={() => handleShare(post)}
                            className="flex items-center gap-1.5 hover:text-teal-600 transition-all"
                          >
                            <Share2 className="h-4.5 w-4.5" />
                            <span>Share</span>
                          </button>

                          {/* Report Safety */}
                          <button
                            onClick={() => handleReport(post.id)}
                            className="p-1 text-slate-300 hover:text-red-500 transition-all"
                            title="Report post content"
                          >
                            <Flag className="h-4 w-4" />
                          </button>

                        </div>

                      </motion.article>
                    );
                  })}
                </AnimatePresence>

                {filteredPosts.length === 0 && (
                  <div className="py-12 bg-white border border-slate-100 rounded-3xl text-center p-6 space-y-3">
                    <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mx-auto">
                      <Search className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">No community discussions matches your query</p>
                      <p className="text-xs text-slate-400">Try checking a different category or looking up a different hashtag.</p>
                    </div>
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("All");
                      }}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                    >
                      Reset Feed View
                    </button>
                  </div>
                )}
              </div>

            </div>

            {/* Right Feed Column: Sidebar with widgets */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Widget: Trending Hashtags */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
                <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">
                  Trending Study Tags
                </h3>
                <div className="space-y-2">
                  {TRENDING_HASHTAGS.map(hash => (
                    <button
                      key={hash.tag}
                      onClick={() => setSearchQuery(hash.tag)}
                      className="w-full text-left p-2 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all block group"
                    >
                      <p className="text-xs font-extrabold text-indigo-600 group-hover:underline">{hash.tag}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{hash.count}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Widget: Popular Study Groups */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
                <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">
                  Popular Study Groups
                </h3>
                <div className="space-y-2.5">
                  {POPULAR_COMMUNITIES.map(comm => {
                    const isJoined = joinedCommunities.includes(comm.name);
                    return (
                      <div key={comm.name} className="flex items-center justify-between text-xs font-medium">
                        <div>
                          <h4 className="font-extrabold text-slate-800">{comm.name}</h4>
                          <p className="text-[10px] text-slate-400 font-bold">{comm.members}</p>
                        </div>
                        <button
                          onClick={() => handleJoinCommunity(comm.name)}
                          className={`px-2.5 py-1 text-[10px] font-extrabold border rounded-lg transition-all ${isJoined ? "bg-slate-100 text-slate-500 border-slate-200" : "bg-indigo-600 text-white border-indigo-600"}`}
                        >
                          {isJoined ? "Joined" : "Join"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Widget: Recommended Creators */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
                <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">
                  Recommended Creators
                </h3>
                <div className="space-y-3">
                  {RECOMENDED_CREATORS.map(creator => {
                    const isFollowing = followedCreators.includes(creator.name);
                    return (
                      <div key={creator.name} className="flex items-center justify-between text-xs font-medium">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 bg-slate-50 rounded-full flex items-center justify-center text-sm border border-slate-100">
                            {creator.avatar}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-slate-800">{creator.name}</h4>
                            <p className="text-[10px] text-slate-400 font-bold">{creator.role} • {creator.posts} posts</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleFollow(creator.name)}
                          className={`px-2.5 py-1 text-[10px] font-extrabold border rounded-lg transition-all ${isFollowing ? "bg-slate-100 text-slate-500 border-slate-200" : "bg-indigo-50 text-indigo-700 border-indigo-100"}`}
                        >
                          {isFollowing ? "Following" : "Follow"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Moderation Panel Toggle Button */}
              {reportedPosts.length > 0 && (
                <button
                  onClick={() => setShowModerationPanel(true)}
                  className="w-full p-3 bg-red-50 hover:bg-red-100 border border-red-200 rounded-2xl flex items-center justify-between text-xs font-bold text-red-700 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4.5 w-4.5 animate-bounce" />
                    <span>Open Community Moderation Hub ({reportedPosts.length})</span>
                  </div>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}

            </div>

          </motion.div>
        )}

        {/* TAB 2: RAPID REVISION STATION */}
        {activeTab === "revision" && (
          <motion.div
            key="revision-tab"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <RevisionSection />
          </motion.div>
        )}

        {/* TAB 3: EDUCATIONAL REELS */}
        {activeTab === "reels" && (
          <motion.div
            key="reels-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <ReelsSection />
          </motion.div>
        )}

        {/* TAB 4: MY PROFILE */}
        {activeTab === "profile" && (
          <motion.div
            key="profile-tab"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <ProfileSection onProfileUpdate={handleProfileSync} />
          </motion.div>
        )}

      </AnimatePresence>

      {/* --- DISCUSSION COMMENTS PANEL MODAL --- */}
      <AnimatePresence>
        {selectedPostForComments && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="comment-modal-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col my-8 max-h-[85vh]"
              id="comment-modal-body"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-indigo-600 block">Post Discussion</span>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-800 leading-tight">
                    {selectedPostForComments.title}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedPostForComments(null)}
                  className="p-1 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-all"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Contents */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-white">
                {/* Original Post Recap */}
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-bold">{selectedPostForComments.author}</span>
                    <span className="text-[8px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded uppercase font-bold">Creator</span>
                  </div>
                  <p className="text-xs text-slate-600 font-serif leading-relaxed">
                    {selectedPostForComments.content}
                  </p>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                  <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">Comments ({selectedPostForComments.comments.length})</h4>
                  
                  <div className="space-y-3">
                    {selectedPostForComments.comments.map(comment => (
                      <div key={comment.id} className="bg-white border border-slate-150 p-3.5 rounded-2xl space-y-2 shadow-sm">
                        
                        {/* Comment Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-lg">{comment.authorAvatar}</span>
                            <span className="font-extrabold text-slate-800">{comment.author}</span>
                            <span className="text-[9px] text-slate-400 font-bold">{comment.timestamp}</span>
                          </div>
                          
                          {/* Reply Trigger */}
                          <button
                            onClick={() => setActiveReplyCommentId(comment.id)}
                            className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold"
                          >
                            Reply
                          </button>
                        </div>

                        <p className="text-xs text-slate-600 font-medium leading-relaxed">{comment.text}</p>

                        {/* Nested Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="border-l-2 border-indigo-100 pl-3 mt-2.5 space-y-2 bg-slate-50/50 p-2.5 rounded-xl">
                            {comment.replies.map(rep => (
                              <div key={rep.id} className="text-xs space-y-1">
                                <div className="flex items-center gap-1.5 text-[10px] font-bold">
                                  <span>{rep.authorAvatar}</span>
                                  <span className="text-indigo-950 font-extrabold">{rep.author}</span>
                                  <span className="text-slate-400 font-medium">{rep.timestamp}</span>
                                </div>
                                <p className="text-slate-600 leading-snug">{rep.text}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Interactive Reply Input Form */}
                        {activeReplyCommentId === comment.id && (
                          <div className="flex gap-2 pt-2 animate-fade-in">
                            <input
                              type="text"
                              placeholder="Write a constructive response..."
                              value={newReplyText}
                              onChange={(e) => setNewReplyText(e.target.value)}
                              className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                              onKeyDown={(e) => e.key === "Enter" && handleAddReply(comment.id)}
                            />
                            <button
                              onClick={() => handleAddReply(comment.id)}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-xl shrink-0"
                            >
                              Reply
                            </button>
                          </div>
                        )}

                      </div>
                    ))}

                    {selectedPostForComments.comments.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-6">No discussions yet. Be the first to start the academic conversation!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Reply/Post Footer Bar */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Share a helpful thought or constructive critique..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="flex-1 px-4 py-2.5 text-xs bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 font-medium"
                  onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                />
                <button
                  onClick={handleAddComment}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-2xl shadow-sm transition-all flex items-center gap-1 shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- CONTENT MODERATION HUB MODAL --- */}
      <AnimatePresence>
        {showModerationPanel && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="moderation-modal-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col my-8 max-h-[85vh]"
              id="moderation-modal-body"
            >
              {/* Header */}
              <div className="p-5 border-b border-red-100 bg-red-50/50 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-red-600" />
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-red-600 block">Administration Queue</span>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-800">Community Safety Moderation Center</h3>
                  </div>
                </div>
                <button
                  onClick={() => setShowModerationPanel(false)}
                  className="p-1 rounded-lg hover:bg-red-100/50 text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Reported Content List */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                <p className="text-xs text-slate-500 font-medium">
                  Review flagged posts from peer learners. You have simulated administrator access. Choose to either restore the post if it complies with education guidelines, or permanently delete/hide it from the community.
                </p>

                {adminReportedPosts.map(p => (
                  <div key={p.id} className="bg-red-50/20 border border-red-100 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-red-700">
                      <span>Flagged content ID: {p.id}</span>
                      <span className="bg-red-50 border border-red-100 px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wide">Status: Flagged</span>
                    </div>

                    <div className="bg-white border border-slate-150 p-3.5 rounded-xl space-y-2">
                      <p className="text-xs font-extrabold text-slate-800">{p.title}</p>
                      <p className="text-xs text-slate-600 leading-relaxed font-serif">{p.content}</p>
                      <span className="text-[10px] text-slate-400 font-bold block">Author: {p.author} • {p.authorRole}</span>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                      <button
                        onClick={() => {
                          setReportedPosts(reportedPosts.filter(id => id !== p.id));
                          addNotification(`Post "${p.title.substring(0, 15)}..." approved and restored to feed.`);
                          if (reportedPosts.length <= 1) setShowModerationPanel(false);
                        }}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-[11px] font-bold text-slate-700"
                      >
                        Approve & Restore
                      </button>
                      <button
                        onClick={() => {
                          const updatedPosts = posts.filter(item => item.id !== p.id);
                          updatePostsState(updatedPosts);
                          setReportedPosts(reportedPosts.filter(id => id !== p.id));
                          addNotification(`Post "${p.title.substring(0, 15)}..." deleted permanently from database.`);
                          if (reportedPosts.length <= 1) setShowModerationPanel(false);
                        }}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 rounded-xl text-[11px] font-bold text-white shadow-sm flex items-center gap-1"
                      >
                        <Trash className="h-3.5 w-3.5" />
                        <span>Delete Permanently</span>
                      </button>
                    </div>
                  </div>
                ))}

                {adminReportedPosts.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-8">Safety queue clear. No pending reports at this time.</p>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
                <button
                  onClick={() => setShowModerationPanel(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl"
                >
                  Close Moderation Queue
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- LATEST NEWS DETAIL POPUP MODAL --- */}
      <AnimatePresence>
        {selectedNews && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="news-modal-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col my-8 max-h-[85vh]"
              id="news-modal-body"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center justify-center">
                    <Newspaper className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-indigo-600 block">{selectedNews.category} News Announcement</span>
                    <span className="text-[10px] text-slate-400 font-bold block">{selectedNews.date} • Education Policy Desk</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedNews(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-all cursor-pointer text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Contents */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-white">
                <div className="space-y-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-850 leading-snug">
                    {selectedNews.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 font-serif leading-relaxed">
                    {selectedNews.content}
                  </p>
                </div>

                {/* Key Takeaways Card */}
                <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">💡</span>
                    <h4 className="text-[11px] font-extrabold text-amber-900 uppercase tracking-wider">What it Means for Students</h4>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {selectedNews.takeaway}
                  </p>
                </div>

                {/* Preparation Guide Card with ZenithGPT links */}
                <div className="bg-indigo-900/5 border border-indigo-100 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" />
                    <h4 className="text-[11px] font-extrabold text-indigo-900 uppercase tracking-wider">ZenithGPT Adaptive Strategy</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {selectedNews.zenithTip}
                  </p>

                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedNews(null);
                        const btn = document.getElementById("nav-tab-btn-chat");
                        if (btn) {
                          btn.click();
                          addNotification(`Our AI Tutor Chat is customized for these latest board and entrance syllabus specifications!`);
                        }
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                    >
                      <span>Prepare with AI Tutor</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
                <button
                  onClick={() => setSelectedNews(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Close Article
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
