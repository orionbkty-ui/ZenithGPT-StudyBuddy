import React, { useState, useEffect } from "react";
import { 
  Sparkles, BookOpen, Award, BookMarked, Globe, Gamepad2, Play, CheckCircle2, 
  ChevronRight, Calendar, Clock, TrendingUp, Compass, Search, Send, ArrowRight,
  Flame, Zap, Book, MessageSquare, Plus, Activity, Heart, Star, ChevronLeft, ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SubjectType, GradeLevelType, LanguageType, UserProfile } from "../types";

interface LearningDashboardProps {
  currentUser: UserProfile;
  subject: SubjectType;
  onSubjectChange: (s: SubjectType) => void;
  grade: GradeLevelType;
  language: LanguageType;
  onTabSelect: (tab: any) => void;
  onQuickChatSend?: (msg: string) => void;
}

export const LearningDashboard: React.FC<LearningDashboardProps> = ({
  currentUser,
  subject,
  onSubjectChange,
  grade,
  language,
  onTabSelect,
  onQuickChatSend
}) => {
  const [quickMsg, setQuickMsg] = useState("");
  const [streakDays, setStreakDays] = useState(5);
  const [xpPoints, setXpPoints] = useState(1250);
  const [level, setLevel] = useState(4);
  const [weeklyProgress, setWeeklyProgress] = useState([
    { day: "Mon", hrs: 1.5, completed: true },
    { day: "Tue", hrs: 2.1, completed: true },
    { day: "Wed", hrs: 0.8, completed: true },
    { day: "Thu", hrs: 1.8, completed: true },
    { day: "Fri", hrs: 2.5, completed: true },
    { day: "Sat", hrs: 0, completed: false },
    { day: "Sun", hrs: 0, completed: false },
  ]);

  // Interactive Daily Goals
  const [goals, setGoals] = useState([
    { id: 1, text: "Try a 5-question Chemistry Quiz", completed: false, xp: 150 },
    { id: 2, text: "Translate 3 terms in Multilingual Dictionary", completed: true, xp: 100 },
    { id: 3, text: "Generate a concept visualizer for Newton's laws", completed: false, xp: 200 },
  ]);

  // Simple simulated notifications
  const [currentExamCountdown, setCurrentExamCountdown] = useState({
    subject: "Science Midterms",
    days: 3,
    hours: 14
  });

  const handleToggleGoal = (id: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        const nextState = !g.completed;
        if (nextState) {
          setXpPoints(x => x + g.xp);
          // show nice little streak boost
        } else {
          setXpPoints(x => Math.max(0, x - g.xp));
        }
        return { ...g, completed: nextState };
      }
      return g;
    }));
  };

  const handleQuickChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickMsg.trim()) return;
    if (onQuickChatSend) {
      onQuickChatSend(quickMsg);
    }
    setQuickMsg("");
  };

  // Fun encouragement messages based on subject
  const getMotivationalTip = () => {
    switch (subject) {
      case "Science":
        return "The cosmos is within us. Let's decode Chemistry Fundamentals next!";
      case "Mathematics":
        return "Calculus opens the language of continuous change. Resume your learning session.";
      case "Computer Science":
        return "Code is like humor. When you have to explain it, it’s bad. Keep practicing AI principles!";
      default:
        return `Ready to level up in ${subject}? Check out your personalized resources below.`;
    }
  };

  return (
    <div className="space-y-6" id="zenith-unified-dashboard">
      
      {/* Top Banner Dashboard Card - Premium Glassmorphism with Gradient */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-linear-to-r from-indigo-900 via-indigo-950 to-slate-900 p-6 md:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-emerald-500/5 blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold text-indigo-200 border border-white/10">
              <Sparkles className="h-3.5 w-3.5 text-indigo-300 animate-pulse" />
              <span>Personalized Syllabus Active • {grade}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-white">
              Welcome back, <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-300 to-indigo-200">{currentUser.displayName}!</span>
            </h2>
            <p className="text-sm md:text-base text-slate-300 max-w-xl font-medium leading-relaxed">
              {getMotivationalTip()}
            </p>
            
            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onTabSelect("chat")}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md hover:scale-[1.02]"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Resume AI Tutor Chat</span>
              </button>
              <button
                onClick={() => onTabSelect("quiz")}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer hover:scale-[1.02]"
              >
                <Award className="h-4 w-4 text-emerald-400" />
                <span>Quick Quiz</span>
              </button>
            </div>
          </div>

          {/* Gamified Profile & Streak Widget - Sleek glass design */}
          <div className="w-full md:w-auto min-w-[240px] bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-4 space-y-4 shadow-inner">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img 
                  src={currentUser.profilePic} 
                  alt={currentUser.displayName} 
                  className="h-10 w-10 rounded-full border-2 border-indigo-400 object-cover" 
                />
                <div>
                  <p className="text-xs font-bold text-slate-300">Level {level} Learner</p>
                  <p className="text-sm font-black text-white">{currentUser.username}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-lg font-bold text-xs">
                <Flame className="h-4 w-4 text-amber-400 fill-amber-400 animate-bounce" />
                <span>{streakDays} Days</span>
              </div>
            </div>

            {/* XP progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold text-slate-400">
                <span>XP Progress</span>
                <span className="text-indigo-300">{xpPoints} / 2000 XP</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-linear-to-r from-indigo-500 to-blue-400 transition-all duration-500 rounded-full"
                  style={{ width: `${(xpPoints / 2000) * 100}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-[10px] text-slate-400 pt-1 border-t border-white/5">
              <div>
                <p className="font-extrabold text-white text-sm">92%</p>
                <span>Accuracy</span>
              </div>
              <div>
                <p className="font-extrabold text-emerald-400 text-sm">+250 XP</p>
                <span>Today's Gain</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout for Core Educational Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Learning Widgets & Statuses (occupies 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bento-style Educational Row 1: Continue Learning & Goals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Continue Learning widget (Sleek Glassmorphic Blue Card) */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-slate-300/80 transition-all group">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                    Syllabus Subject: {subject}
                  </span>
                  <BookOpen className="h-5 w-5 text-indigo-500 stroke-[1.5]" />
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {subject === "Science" ? "Newtonian Mechanics & Gravity" : `${subject} Fundamentals`}
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 font-medium leading-relaxed">
                  Understand the basics of force vectors, gravity equations, and motion laws dynamically simplified for your grade.
                </p>

                {/* Progress details */}
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>Course Progress</span>
                    <span>72% Completed</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full" style={{ width: "72%" }} />
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Next topic: Friction
                </span>
                <button
                  onClick={() => onTabSelect("chat")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <span>Resume Lesson</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            {/* Daily Goals Checkbox Tracker */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 font-display flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Daily Goals
                  </h3>
                  <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                    +{goals.filter(g => !g.completed).reduce((a, b) => a + b.xp, 0)} XP Left
                  </span>
                </div>

                <div className="space-y-2.5">
                  {goals.map((goal) => (
                    <div 
                      key={goal.id} 
                      onClick={() => handleToggleGoal(goal.id)}
                      className={`flex items-start gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                        goal.completed 
                          ? "bg-slate-50/80 border-slate-150 line-through text-slate-400" 
                          : "bg-white border-slate-100 hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <button className={`h-4 w-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        goal.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {goal.completed && <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 20 20"><path d="M0 11l2-2 5 5L18 3l2 2L7 18z"/></svg>}
                      </button>
                      <div className="flex-1">
                        <p className="text-xs font-semibold leading-tight">{goal.text}</p>
                        <span className={`text-[9px] font-bold mt-0.5 block ${goal.completed ? "text-slate-400" : "text-amber-600"}`}>
                          +{goal.xp} XP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[10px] text-slate-400 font-medium text-center mt-3">
                Complete daily goals to preserve your {streakDays}-day streak!
              </p>
            </div>
          </div>

          {/* Interactive Progress Charts Widget */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 font-display flex items-center gap-1.5">
                  <TrendingUp className="h-4.5 w-4.5 text-indigo-500" /> Study Hours & Analytics
                </h3>
                <p className="text-xs text-slate-400 font-semibold">Track your active educational statistics</p>
              </div>
              <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                <button className="px-2.5 py-1 bg-white text-slate-800 rounded-md shadow-2xs">Weekly</button>
                <button className="px-2.5 py-1 text-slate-500 hover:text-slate-800">Monthly</button>
              </div>
            </div>

            {/* Custom SVG/CSS Weekly Bar Chart */}
            <div className="grid grid-cols-7 gap-3 pt-6 items-end h-40">
              {weeklyProgress.map((w, index) => {
                const heightPct = Math.min(100, (w.hrs / 3.0) * 100);
                return (
                  <div key={index} className="flex flex-col items-center gap-2 group h-full justify-end">
                    <div className="relative w-full flex justify-center">
                      {/* Tooltip on hover */}
                      <span className="absolute -top-7 scale-0 group-hover:scale-100 bg-slate-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm transition-transform shadow-sm whitespace-nowrap z-10">
                        {w.hrs} hrs
                      </span>
                      {/* Active bar */}
                      <div 
                        className={`w-full max-w-[32px] rounded-t-lg transition-all duration-500 ${
                          w.completed 
                            ? "bg-linear-to-t from-indigo-600 to-indigo-400 group-hover:from-indigo-500 group-hover:to-indigo-300" 
                            : "bg-slate-100 group-hover:bg-slate-200"
                        }`}
                        style={{ height: `${Math.max(12, heightPct)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">{w.day}</span>
                  </div>
                );
              })}
            </div>

            {/* Visual indicators */}
            <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 mt-4 text-center">
              <div>
                <p className="text-[10px] text-slate-400 font-bold">WEEKLY AVERAGE</p>
                <p className="text-sm font-black text-slate-800">1.74 hrs / day</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold">QUIZZES ATTEMPTED</p>
                <p className="text-sm font-black text-emerald-600">8 Quizzes</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold">TOTAL XP GAINED</p>
                <p className="text-sm font-black text-amber-500">+4,850 XP</p>
              </div>
            </div>
          </div>

          {/* Quick study material recommendations */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
            <h3 className="text-base font-bold text-slate-800 font-display mb-3 flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-indigo-500" /> Curated Syllabus Resources
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div 
                onClick={() => onTabSelect("simplifier")}
                className="p-3.5 bg-amber-50/50 hover:bg-amber-50 border border-amber-100 hover:border-amber-200 rounded-2xl cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="h-8 w-8 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center mb-3">
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Textbook Decoder</h4>
                  <p className="text-[10px] text-slate-500 mt-1 font-medium">Deconstruct and simplify heavy academic texts instantly.</p>
                </div>
              </div>

              <div 
                onClick={() => onTabSelect("translator")}
                className="p-3.5 bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100 hover:border-emerald-200 rounded-2xl cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="h-8 w-8 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-3">
                  <Globe className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Multilingual Dictionary</h4>
                  <p className="text-[10px] text-slate-500 mt-1 font-medium">Verify definitions and meanings across 12 Indian languages.</p>
                </div>
              </div>

              <div 
                onClick={() => onTabSelect("revision")}
                className="p-3.5 bg-blue-50/50 hover:bg-blue-50 border border-blue-100 hover:border-blue-200 rounded-2xl cursor-pointer transition-all flex flex-col justify-between"
              >
                <div className="h-8 w-8 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mb-3">
                  <BookMarked className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Revision Hub</h4>
                  <p className="text-[10px] text-slate-500 mt-1 font-medium font-sans">Build flashcards, review study sheets, and formulas.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Mini AI Chat Widget & Gamified modules */}
        <div className="space-y-6">
          
          {/* Upcoming Exam Countdown Card (Glassmorphic Warning Red/Pink Accent) */}
          <div className="bg-linear-to-br from-rose-50 to-pink-50 border border-rose-100 rounded-3xl p-5 shadow-xs flex items-center gap-4">
            <div className="h-12 w-12 bg-rose-500/10 text-rose-600 rounded-full flex items-center justify-center shrink-0">
              <Calendar className="h-6 w-6 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                <span className="text-[10px] font-black uppercase text-rose-500 tracking-wider">Exam Alert</span>
              </div>
              <h4 className="text-sm font-bold text-slate-800 mt-0.5 leading-tight">{currentExamCountdown.subject} Prep</h4>
              <p className="text-xs text-slate-500 font-medium">
                Starts in <span className="font-extrabold text-rose-600">{currentExamCountdown.days} days, {currentExamCountdown.hours} hours</span>. Practice flashcards!
              </p>
            </div>
          </div>

          {/* Veds AI Consierge Dashboard Widget (AI Chat box) */}
          <div className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between min-h-[300px]">
            
            {/* Header */}
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm animate-pulse">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Veds (AI Concierge)</p>
                  <p className="text-[9px] text-indigo-600 font-bold">Ask anything instantly</p>
                </div>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-500" title="Veds is Online" />
            </div>

            {/* Bubble placeholder */}
            <div className="p-4 flex-1 space-y-3.5 max-h-48 overflow-y-auto">
              <div className="flex gap-2.5">
                <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">🤖</div>
                <div className="bg-slate-100 text-slate-700 p-2.5 rounded-2xl rounded-tl-xs text-xs font-medium leading-relaxed max-w-[85%]">
                  Hello! I'm your AI Concierge. What topic are you struggling with today? I can teach, quiz, or translate instantly.
                </div>
              </div>

              {quickMsg && (
                <div className="flex gap-2.5 justify-end">
                  <div className="bg-indigo-600 text-white p-2.5 rounded-2xl rounded-tr-xs text-xs font-medium leading-relaxed max-w-[85%]">
                    {quickMsg}
                  </div>
                </div>
              )}
            </div>

            {/* Typing input */}
            <form onSubmit={handleQuickChatSubmit} className="p-3 border-t border-slate-150/80 bg-slate-50/50">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type a query to open tutor chat..."
                  value={quickMsg}
                  onChange={(e) => setQuickMsg(e.target.value)}
                  className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-hidden focus:border-indigo-500 font-medium text-slate-800 placeholder-slate-400"
                />
                <button
                  type="submit"
                  disabled={!quickMsg.trim()}
                  className="absolute right-1 top-1 h-7 w-7 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-lg flex items-center justify-center transition-all cursor-pointer"
                >
                  <Send className="h-3 w-3" />
                </button>
              </div>
            </form>
          </div>

          {/* Mini Games Highscores & Quizzes */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mini-Games High Scores</h3>
              <Gamepad2 className="h-4 w-4 text-slate-400" />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer" onClick={() => onTabSelect("learningHub")}>
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">⚔️</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Confrontation Combat</h4>
                    <p className="text-[9px] text-slate-400 font-semibold">Subject battle challenge</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">8,500 High</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer" onClick={() => onTabSelect("learningHub")}>
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🧩</span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Concept Matcher</h4>
                    <p className="text-[9px] text-slate-400 font-semibold">Match definitions & terms</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">2,400 High</span>
                </div>
              </div>
            </div>
          </div>

          {/* Community Buzz Feed Preview */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
            <div className="flex justify-between items-center mb-3.5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Zenith Community Feed</h3>
              <Globe className="h-4 w-4 text-slate-400" />
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 hover:bg-slate-100/70 rounded-2xl border border-slate-100 cursor-pointer transition-all" onClick={() => onTabSelect("community")}>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-indigo-600">#Science</span>
                  <span className="h-1 w-1 bg-slate-300 rounded-full" />
                  <span className="text-[9px] text-slate-400 font-bold">10 mins ago</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 mt-1 leading-tight line-clamp-2">
                  Anyone have a clean diagram explaining Rutherford's gold foil experiment?
                </p>
                <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400 font-bold">
                  <span>👍 24 Likes</span>
                  <span>💬 12 Comments</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
