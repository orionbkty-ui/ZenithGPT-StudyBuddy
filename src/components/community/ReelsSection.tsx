import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, MessageCircle, Share2, Bookmark, Play, Pause, Volume2, VolumeX, Flame, ChevronUp, ChevronDown, CheckCircle } from "lucide-react";

interface ReelItem {
  id: string;
  subject: string;
  title: string;
  creator: string;
  creatorAvatar: string;
  isVerified: boolean;
  conceptAnimation: "physics" | "math" | "chemistry" | "coding";
  explanation: string;
  duration: number; // in seconds
  likes: number;
  commentsCount: number;
  captions: { time: number; text: string }[];
}

const EDUCATIONAL_REELS: ReelItem[] = [
  {
    id: "reel-1",
    subject: "Physics",
    title: "Quantum Tunneling Demystified",
    creator: "Prof. Sharma (Physics)",
    creatorAvatar: "🔬",
    isVerified: true,
    conceptAnimation: "physics",
    explanation: "Particles act like waves. When hitting a thin wall, their wave function doesn't instantly drop to zero. Part of it penetrates and appears on the other side!",
    duration: 15,
    likes: 1240,
    commentsCount: 98,
    captions: [
      { time: 0, text: "Hey learners! Let's understand Quantum Tunneling in 15 seconds." },
      { time: 3, text: "In classical physics, a ball cannot go through a solid wall." },
      { time: 6, text: "But quantum particles act like waves!" },
      { time: 9, text: "Their wave function spreads through the thin potential barrier..." },
      { time: 12, text: "Boom! The particle appears on the other side. This is tunneling!" }
    ]
  },
  {
    id: "reel-2",
    subject: "Mathematics",
    title: "Visualizing Trigonometry & Sine Waves",
    creator: "Dr. Verma (Math)",
    creatorAvatar: "📐",
    isVerified: true,
    conceptAnimation: "math",
    explanation: "As a point moves around a unit circle, its vertical height represents the sine value. Projecting this height over time traces out a perfect sine wave!",
    duration: 15,
    likes: 954,
    commentsCount: 42,
    captions: [
      { time: 0, text: "Did you know trigonometry is just a circle in motion?" },
      { time: 3, text: "Look at this point moving along the unit circle." },
      { time: 6, text: "The vertical height from the X-axis is exactly 'Sine Theta'!" },
      { time: 9, text: "If we track this vertical height as the point rotates..." },
      { time: 12, text: "It plots a flawless sine wave! Brilliant, isn't it?" }
    ]
  },
  {
    id: "reel-3",
    subject: "Chemistry",
    title: "The Endpoint of Acid-Base Titration",
    creator: "Chemistry Guru",
    creatorAvatar: "🧪",
    isVerified: true,
    conceptAnimation: "chemistry",
    explanation: "Titration is used to find unknown concentrations. Adding base to acid with phenolphthalein indicator causes a sharp pink color change right at the neutral equivalence point.",
    duration: 15,
    likes: 1482,
    commentsCount: 110,
    captions: [
      { time: 0, text: "Let's perform a virtual titration in our digital lab." },
      { time: 3, text: "We have an acid with a few drops of Phenolphthalein." },
      { time: 6, text: "Slowly adding sodium hydroxide base from the burette..." },
      { time: 9, text: "Watch closely! As we reach pH 8.2..." },
      { time: 12, text: "The solution turns a beautiful pale pink! Neutralization achieved." }
    ]
  },
  {
    id: "reel-4",
    subject: "Computer Science",
    title: "Recursion visualizer",
    creator: "Code Coach",
    creatorAvatar: "💻",
    isVerified: false,
    conceptAnimation: "coding",
    explanation: "Recursion is a function calling itself. Each call gets pushed onto the call stack. Once the base case is hit, they resolve back in reverse order (LIFO).",
    duration: 15,
    likes: 720,
    commentsCount: 31,
    captions: [
      { time: 0, text: "What is recursion? It's like a box inside a box." },
      { time: 3, text: "When a function calls itself, it pushes a frame onto the call stack." },
      { time: 6, text: "Each frame waits for the inner box to be solved." },
      { time: 9, text: "Once we hit our 'Base Case' (the smallest box)..." },
      { time: 12, text: "The stack pops! We resolve all calculations in reverse. Easy!" }
    ]
  }
];

export function ReelsSection() {
  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [followedCreators, setFollowedCreators] = useState<string[]>([]);
  const [likedReels, setLikedReels] = useState<string[]>([]);
  const [savedReels, setSavedReels] = useState<string[]>([]);
  const [reelsComments, setReelsComments] = useState<Record<string, { user: string; text: string }[]>>({
    "reel-1": [
      { user: "Aarav_JEE", text: "This is the first time quantum tunneling made intuitive sense to me!" },
      { user: "NehaS", text: "Is this also why radioactive decay happens?" }
    ],
    "reel-2": [
      { user: "Rohan_Class10", text: "Beautiful visualization of trig!" }
    ]
  });
  const [newCommentText, setNewCommentText] = useState("");
  const [showCommentsModal, setShowCommentsModal] = useState(false);

  const reel = EDUCATIONAL_REELS[currentReelIndex];

  // Reel timer / progress simulator
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= reel.duration) {
          return 0; // loop
        }
        return prev + 0.5;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isPlaying, currentReelIndex, reel.duration]);

  // Reset time when changing reels
  useEffect(() => {
    setCurrentTime(0);
  }, [currentReelIndex]);

  const handleNext = () => {
    setCurrentReelIndex((prev) => (prev + 1) % EDUCATIONAL_REELS.length);
  };

  const handlePrev = () => {
    setCurrentReelIndex((prev) => (prev - 1 + EDUCATIONAL_REELS.length) % EDUCATIONAL_REELS.length);
  };

  const toggleFollow = (creator: string) => {
    if (followedCreators.includes(creator)) {
      setFollowedCreators(followedCreators.filter(c => c !== creator));
    } else {
      setFollowedCreators([...followedCreators, creator]);
    }
  };

  const toggleLike = (reelId: string) => {
    if (likedReels.includes(reelId)) {
      setLikedReels(likedReels.filter(id => id !== reelId));
    } else {
      setLikedReels([...likedReels, reelId]);
    }
  };

  const toggleSave = (reelId: string) => {
    if (savedReels.includes(reelId)) {
      setSavedReels(savedReels.filter(id => id !== reelId));
    } else {
      setSavedReels([...savedReels, reelId]);
    }
  };

  const addComment = () => {
    if (!newCommentText.trim()) return;
    const currentList = reelsComments[reel.id] || [];
    setReelsComments({
      ...reelsComments,
      [reel.id]: [...currentList, { user: "You (Learner)", text: newCommentText }]
    });
    setNewCommentText("");
  };

  // Find active caption
  const activeCaption = [...reel.captions]
    .reverse()
    .find(c => currentTime >= c.time) || reel.captions[0];

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-5xl mx-auto items-stretch" id="educational-reels-section">
      
      {/* Instructions Pane */}
      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-3xl p-6 flex flex-col justify-between">
        <div className="space-y-4">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">
            🎬 Educational Reels
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
            Short-Form, Deep Learning
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Welcome to the strictly distraction-free reels player. Here, we've replaced typical entertainment dopamine loops with pure conceptual mastery. Study science, mathematics tricks, grammar tips, and laboratory protocols in 15-second high-fidelity dynamic visual animations.
          </p>
          
          <div className="border-t border-slate-200/60 pt-4 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
              Active Concept Insights
            </h3>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl">
              <span className="text-xs font-bold text-indigo-600 uppercase">{reel.subject}</span>
              <p className="text-sm font-extrabold text-slate-800 mt-1">{reel.title}</p>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">{reel.explanation}</p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>Autoplay and looping simulation is active</span>
          <span className="flex items-center gap-1 text-emerald-600 font-bold">
            <Flame className="h-4 w-4 animate-pulse text-orange-500" />
            Strictly Educational Only
          </span>
        </div>
      </div>

      {/* Vertical Reel Viewer Simulator */}
      <div className="relative w-full max-w-[380px] h-[640px] bg-slate-950 rounded-[40px] overflow-hidden shadow-2xl border-8 border-slate-900 mx-auto flex flex-col justify-between select-none" id="reel-viewer-body">
        
        {/* Top Overlay Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-10 flex items-center justify-between text-white">
          <div className="flex items-center gap-1 bg-black/40 px-2.5 py-1 rounded-full border border-white/15">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] font-extrabold tracking-wide uppercase">REEL EXPLORER</span>
          </div>
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all text-white border border-white/10"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4 text-white" />}
          </button>
        </div>

        {/* Visual Conceptual Animation Stage */}
        <div className="absolute inset-0 flex items-center justify-center p-6 bg-slate-950">
          {reel.conceptAnimation === "physics" && (
            <div className="w-full h-48 relative flex items-center justify-center overflow-hidden">
              {/* Classical Wall vs Wave barrier */}
              <div className="absolute inset-y-0 w-2.5 bg-indigo-500/80 left-1/2 -translate-x-1/2 z-10 border border-indigo-400 rounded shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
              {/* Wave function representation using CSS animations */}
              <svg className="w-full h-full text-indigo-400" viewBox="0 0 300 100">
                {/* Wave from left to barrier */}
                <path 
                  d="M 10,50 Q 30,20 50,50 T 90,50 T 130,50" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="3.5" 
                  className="animate-pulse"
                />
                {/* Wave decaying inside barrier */}
                <path 
                  d="M 140,50 C 145,50 148,65 150,60" 
                  fill="none" 
                  stroke="rgba(99,102,241,0.4)" 
                  strokeWidth="2" 
                />
                {/* Tunnelling wave continuing */}
                <path 
                  d="M 160,50 Q 180,40 200,50 T 240,50 T 280,50" 
                  fill="none" 
                  stroke="#10B981" 
                  strokeWidth="2.5" 
                  strokeDasharray="4 2"
                />
                {/* Floating particle */}
                <circle cx={currentTime * 18 + 20} cy="50" r="6" fill="#10B981" className="shadow">
                  <animate attributeName="opacity" values="0.8;1;0.8" dur="1s" repeatCount="indefinite" />
                </circle>
              </svg>
              <span className="absolute bottom-1 right-2 text-[10px] font-mono text-slate-500">Wave Barrier</span>
            </div>
          )}

          {reel.conceptAnimation === "math" && (
            <div className="w-full h-48 relative flex items-center justify-center">
              <div className="grid grid-cols-2 gap-4 w-full">
                {/* Unit Circle */}
                <div className="aspect-square rounded-full border-2 border-slate-800 relative flex items-center justify-center">
                  <div className="absolute inset-0 border border-slate-900/60 border-dashed" />
                  {/* Axis */}
                  <div className="absolute inset-x-0 h-px bg-slate-800" />
                  <div className="absolute inset-y-0 w-px bg-slate-800" />
                  {/* Radius line rotating */}
                  <div 
                    className="absolute bottom-1/2 left-1/2 w-1/2 h-0.5 bg-indigo-500 origin-left"
                    style={{ transform: `rotate(${-currentTime * 24}deg)` }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-indigo-400" />
                  </div>
                </div>
                {/* Plotted Sine Wave */}
                <div className="relative border-l border-slate-800 flex items-center overflow-hidden h-24 my-auto">
                  <svg className="w-full h-full text-indigo-400" viewBox="0 0 100 50">
                    <path 
                      d={`M 0,25 Q 25,${25 - Math.sin(currentTime) * 20} 50,25 T 100,25`} 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2.5"
                    />
                  </svg>
                  <div className="absolute left-0 right-0 h-px bg-slate-800" />
                </div>
              </div>
            </div>
          )}

          {reel.conceptAnimation === "chemistry" && (
            <div className="w-full h-48 relative flex items-end justify-center gap-8 pb-4">
              {/* Burette dripping */}
              <div className="w-6 h-32 border-2 border-slate-800 rounded-b relative flex flex-col items-center justify-between p-1 bg-slate-900/40">
                <div className="w-full h-2 bg-indigo-500 rounded" style={{ height: `${100 - (currentTime / 15) * 100}%` }} />
                <div className="w-px bg-slate-700 h-full" />
                <div className="text-[8px] font-mono text-slate-500">Burette</div>
                {/* Dripping drops */}
                <div className="absolute -bottom-8 w-1 h-3 rounded-full bg-indigo-400 animate-bounce" />
              </div>

              {/* Conical Flask */}
              <div className="w-20 h-24 relative flex items-end justify-center">
                <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100">
                  <path d="M35,10 L65,10 L65,30 L95,90 L5,90 L35,30 Z" fill="none" stroke="currentColor" strokeWidth="3" />
                  {/* Liquid inside */}
                  <path 
                    d="M10,85 L90,85 L80,60 L20,60 Z" 
                    fill={currentTime > 10 ? "rgba(236,72,153,0.35)" : "transparent"} 
                    className="transition-all duration-700 border-t border-indigo-300"
                  />
                </svg>
                <div className="absolute bottom-2 text-[9px] font-bold text-slate-400">
                  {currentTime > 10 ? "Endpoint Pink (pH 8.2)" : "Acid + Indicator"}
                </div>
              </div>
            </div>
          )}

          {reel.conceptAnimation === "coding" && (
            <div className="w-full h-48 relative flex flex-col justify-center gap-2 p-2 font-mono text-xs">
              {/* Call Stack frames */}
              <div className="space-y-1.5 max-w-[200px] mx-auto w-full">
                <div className={`p-1 text-center rounded border transition-all ${currentTime >= 12 ? "bg-emerald-950 text-emerald-400 border-emerald-800" : currentTime >= 9 ? "bg-indigo-950 text-indigo-400 border-indigo-800" : "bg-slate-900 text-slate-600 border-slate-800"}`}>
                  fact(1) - returns 1 (Base Case)
                </div>
                <div className={`p-1 text-center rounded border transition-all ${currentTime >= 6 ? "bg-indigo-950 text-indigo-400 border-indigo-800" : "bg-slate-900 text-slate-600 border-slate-800"}`}>
                  fact(2) - waits fact(1)
                </div>
                <div className={`p-1 text-center rounded border transition-all ${currentTime >= 3 ? "bg-indigo-950 text-indigo-400 border-indigo-800" : "bg-slate-900 text-slate-600 border-slate-800"}`}>
                  fact(3) - waits fact(2)
                </div>
              </div>
              <div className="text-[10px] text-center text-slate-500 font-bold uppercase mt-2">
                Call Stack Visualizer
              </div>
            </div>
          )}
        </div>

        {/* Play/Pause Center Indicator (visible briefly) */}
        <div 
          onClick={() => setIsPlaying(!isPlaying)}
          className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/5"
        >
          {!isPlaying && (
            <div className="h-16 w-16 bg-black/60 rounded-full flex items-center justify-center border border-white/20 animate-ping">
              <Play className="h-8 w-8 text-white fill-white ml-1" />
            </div>
          )}
        </div>

        {/* Bottom Content Area */}
        <div className="p-4 bg-gradient-to-t from-black via-black/80 to-transparent z-10 text-white space-y-3">
          {/* Creator and Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-slate-800 border border-white/20 flex items-center justify-center text-base">
                  {reel.creatorAvatar}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-extrabold truncate max-w-[120px]">{reel.creator}</span>
                    {reel.isVerified && <CheckCircle className="h-3.5 w-3.5 text-indigo-400 fill-white shrink-0" />}
                  </div>
                  <span className="text-[9px] text-indigo-300 font-bold uppercase tracking-wide">{reel.subject}</span>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFollow(reel.creator);
                }}
                className={`px-3 py-1 rounded-full text-[10px] font-extrabold border transition-all ${
                  followedCreators.includes(reel.creator)
                    ? "bg-white/10 text-slate-300 border-white/10"
                    : "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {followedCreators.includes(reel.creator) ? "Following" : "+ Follow"}
              </button>
            </div>

            <p className="text-xs font-bold leading-tight">{reel.title}</p>
          </div>

          {/* Synchronized Captions Drawer */}
          <div className="min-h-[48px] bg-black/50 border border-white/10 rounded-xl p-2.5 flex items-center justify-center text-center">
            <p className="text-[11px] font-bold text-amber-200 leading-snug animate-fade-in font-serif">
              "{activeCaption.text}"
            </p>
          </div>

          {/* Navigation and Actions row */}
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            {/* Nav Arrows */}
            <div className="flex items-center gap-1">
              <button 
                onClick={handlePrev}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
                title="Previous Reel"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
              <span className="text-[10px] font-bold text-slate-400 font-mono">
                {currentReelIndex + 1}/{EDUCATIONAL_REELS.length}
              </span>
              <button 
                onClick={handleNext}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
                title="Next Reel"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            {/* Micro Interaction Triggers */}
            <div className="flex items-center gap-3">
              {/* Like */}
              <button 
                onClick={() => toggleLike(reel.id)} 
                className="flex flex-col items-center gap-0.5 group text-white"
              >
                <Heart className={`h-5 w-5 transition-all ${likedReels.includes(reel.id) ? "text-rose-500 fill-rose-500 scale-125" : "group-hover:scale-110"}`} />
                <span className="text-[9px] font-bold">{reel.likes + (likedReels.includes(reel.id) ? 1 : 0)}</span>
              </button>
              
              {/* Comment trigger */}
              <button 
                onClick={() => setShowCommentsModal(true)} 
                className="flex flex-col items-center gap-0.5 group text-white"
              >
                <MessageCircle className="h-5 w-5 group-hover:scale-110" />
                <span className="text-[9px] font-bold">{(reelsComments[reel.id] || []).length}</span>
              </button>

              {/* Bookmark Save */}
              <button 
                onClick={() => toggleSave(reel.id)} 
                className="flex flex-col items-center gap-0.5 group text-white"
              >
                <Bookmark className={`h-5 w-5 transition-all ${savedReels.includes(reel.id) ? "text-amber-400 fill-amber-400" : "group-hover:scale-110"}`} />
                <span className="text-[9px] font-bold">{savedReels.includes(reel.id) ? "Saved" : "Save"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Simple Reel Timeline indicator */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${(currentTime / reel.duration) * 100}%` }}
          />
        </div>

      </div>

      {/* Reel Comments Panel (Modal/Drawer style) */}
      <AnimatePresence>
        {showCommentsModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm p-5 space-y-4 text-white shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-extrabold">Reel Discussion ({ (reelsComments[reel.id] || []).length })</h3>
                <button 
                  onClick={() => setShowCommentsModal(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable list */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {(reelsComments[reel.id] || []).map((comm, idx) => (
                  <div key={idx} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-indigo-400">{comm.user}</span>
                      <span className="text-[8px] text-slate-500">Just now</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-snug">{comm.text}</p>
                  </div>
                ))}
                {(reelsComments[reel.id] || []).length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-4">No comments on this concept yet. Start the learning discussion!</p>
                )}
              </div>

              {/* Input block */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask a technical query about this concept..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
                  onKeyDown={(e) => e.key === "Enter" && addComment()}
                />
                <button
                  onClick={addComment}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-xs font-bold text-white shrink-0"
                >
                  Send
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
