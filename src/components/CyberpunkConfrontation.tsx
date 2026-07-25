import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Skull, Volume2, Shield, Award, RotateCcw, HelpCircle, ChevronRight, Play, Check, AlertCircle } from "lucide-react";
import { RouletteQuestion } from "./LearningHub";

interface CyberpunkConfrontationProps {
  subject: string;
  topic: string;
  question: RouletteQuestion | null;
  selectedAns: number | null;
  answered: boolean;
  turnOutcome: "none" | "correct" | "wrong" | "clicked_survived" | "boomed" | "ai_survived" | "ai_boomed";
  currentChamber: number;
  bulletIndex: number;
  chamberCount: number;
  incorrectAnswers: number;
  consecutiveCorrect: number;
  examinerMood: "Cold" | "Stern" | "Smug" | "Glitched" | "Menacing";
  onSubmitAnswer: (idx: number) => void;
  onPullSelfTrigger: () => void;
  onAiPullsTrigger: () => void;
  onNextQuestion: () => void;
  onExitGame: () => void;
}

export function CyberpunkConfrontation({
  subject,
  topic,
  question,
  selectedAns,
  answered,
  turnOutcome,
  currentChamber,
  bulletIndex,
  chamberCount,
  incorrectAnswers,
  consecutiveCorrect,
  examinerMood,
  onSubmitAnswer,
  onPullSelfTrigger,
  onAiPullsTrigger,
  onNextQuestion,
  onExitGame
}: CyberpunkConfrontationProps) {
  // Web Audio Synth setup
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientHumGainRef = useRef<GainNode | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  
  // Animation state
  const [headTwitchOffset, setHeadTwitchOffset] = useState({ x: 0, y: 0 });
  const [neonFlicker, setNeonFlicker] = useState(1);
  const [tubePulse, setTubePulse] = useState(1);
  const [isShooting, setIsShooting] = useState<"none" | "robot" | "player">("none");
  const [recoilActive, setRecoilActive] = useState(false);

  // Initialize Web Audio API on first interaction
  const initAudio = () => {
    try {
      if (audioCtxRef.current) return;
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;
      
      // Create background ambient hum (cyberpunk drone)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      
      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(55, ctx.currentTime); // Low A hum
      
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(55.4, ctx.currentTime); // detuned
      
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(120, ctx.currentTime); // very muffled
      
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      
      ambientHumGainRef.current = gain;
      setSoundEnabled(true);
    } catch (e) {
      console.warn("Audio Context failed to load", e);
    }
  };

  const toggleSound = () => {
    if (!audioCtxRef.current) {
      initAudio();
    } else {
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
        setSoundEnabled(true);
      } else if (audioCtxRef.current.state === "running") {
        audioCtxRef.current.suspend();
        setSoundEnabled(false);
      }
    }
  };

  // Synthesizer triggered effects
  const playTriggerSound = (type: "shot" | "click" | "servo") => {
    if (!soundEnabled || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    
    if (type === "click") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1800, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } else if (type === "servo") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.25);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === "shot") {
      // Sub thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.8);
      gain.gain.setValueAtTime(0.8, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      
      // Noise buffer for gunshot explosion crack
      const bufferSize = ctx.sampleRate * 0.6;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.6, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(250, ctx.currentTime);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
      noise.start();
      noise.stop(ctx.currentTime + 0.8);
    }
  };

  // Robot Head twitch & ambient cycles
  useEffect(() => {
    // 1. Robot head twitching (localized servo micro-twitch)
    const headTwitchInterval = setInterval(() => {
      const isTwitching = Math.random() > 0.65;
      if (isTwitching) {
        const offsetRange = 4; // micro displacement
        setHeadTwitchOffset({
          x: (Math.random() - 0.5) * offsetRange,
          y: (Math.random() - 0.5) * offsetRange
        });
        playTriggerSound("servo");
        
        // Reset head position quickly
        setTimeout(() => {
          setHeadTwitchOffset({ x: 0, y: 0 });
        }, 80 + Math.random() * 100);
      }
    }, 4500);

    // 2. Neon Sign flickering
    const neonInterval = setInterval(() => {
      const isFlickering = Math.random() > 0.8;
      if (isFlickering) {
        setNeonFlicker(0.3 + Math.random() * 0.5);
        setTimeout(() => setNeonFlicker(1.0), 50 + Math.random() * 150);
      }
    }, 1500);

    // 3. Electronic device tubes pulsing
    let tubePhase = 0;
    const tubeInterval = setInterval(() => {
      tubePhase += 0.04;
      setTubePulse(0.75 + Math.sin(tubePhase) * 0.25);
    }, 30);

    return () => {
      clearInterval(headTwitchInterval);
      clearInterval(neonInterval);
      clearInterval(tubeInterval);
    };
  }, [soundEnabled]);

  // Handle gunshot recoil visual transitions
  useEffect(() => {
    if (turnOutcome === "boomed" || turnOutcome === "ai_boomed") {
      setIsShooting(turnOutcome === "boomed" ? "player" : "robot");
      setRecoilActive(true);
      playTriggerSound("shot");
      const timer = setTimeout(() => {
        setRecoilActive(false);
      }, 300);
      return () => clearTimeout(timer);
    } else if (turnOutcome === "clicked_survived" || turnOutcome === "ai_survived") {
      playTriggerSound("click");
    }
  }, [turnOutcome]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  // Determine active cylinder bullet positions
  const bulletsLeft = 6 - currentChamber;
  // Mimic loaded bullets representation
  const simulatedLoaded = Math.min(bulletsLeft, 4);
  const simulatedBlanks = Math.max(0, bulletsLeft - simulatedLoaded);

  return (
    <div className="flex flex-col gap-6" onClick={initAudio} id="cyberpunk-confrontation-screen">
      
      {/* Sound Activator Notification Bar */}
      {!soundEnabled && (
        <div className="bg-amber-500/10 border border-amber-500/30 px-4 py-2.5 rounded-xl text-center flex items-center justify-between gap-3 text-amber-400 text-xs font-bold animate-pulse">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 shrink-0" />
            <span>Cyberpunk Audio Engine offline. Click anywhere or activate to enable tense synthetic atmospheric hums & robotic twitches!</span>
          </div>
          <button 
            onClick={toggleSound}
            className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 rounded-lg border border-amber-500/40 text-[10px] uppercase font-black tracking-wider cursor-pointer transition-all"
          >
            Activate Synth
          </button>
        </div>
      )}

      {/* Standalone FPS Game Space */}
      <div 
        className={`w-full relative aspect-[16/9] min-h-[380px] md:min-h-[500px] rounded-3xl overflow-hidden bg-slate-950 border-2 select-none transition-all duration-300 ${
          recoilActive ? "border-red-600 scale-[0.99] shake-anim" : "border-zinc-800"
        }`}
        style={{
          boxShadow: recoilActive ? "0 0 40px rgba(239, 68, 68, 0.4)" : "none"
        }}
      >
        {/* ========================================================= */}
        {/* BACKGROUND BAR LAYER WITH NEON SIGNS & PATRONS */}
        {/* ========================================================= */}
        <div className="absolute inset-0 z-0 bg-radial-[circle_at_center,_var(--tw-gradient-stops)] from-zinc-900 via-slate-950 to-black overflow-hidden">
          {/* Neon Sign Red "CRACK_AI" (Cyrillic-flavored) */}
          <div 
            className="absolute top-8 left-[65%] -translate-x-1/2 select-none pointer-events-none transition-all duration-100"
            style={{ 
              opacity: neonFlicker,
              textShadow: "0 0 10px rgba(239, 68, 68, 0.9), 0 0 20px rgba(239, 68, 68, 0.5)"
            }}
          >
            <span className="font-mono text-xs text-zinc-600 block text-center uppercase tracking-widest mb-0.5">UNDERGROUND CORE</span>
            <span className="text-red-500 text-xl md:text-3xl font-black tracking-wider font-display border-2 border-red-500 px-3 py-1.5 rounded-lg bg-red-950/25">
              CRACK_AI
            </span>
          </div>

          {/* Neon Sign Cyan "CHANCE" */}
          <div 
            className="absolute top-10 left-[35%] -translate-x-1/2 select-none pointer-events-none transition-all duration-300"
            style={{ 
              opacity: Math.sin(neonFlicker * 4) > 0 ? 0.95 : 0.85,
              textShadow: "0 0 12px rgba(6, 182, 212, 0.8), 0 0 24px rgba(6, 182, 212, 0.4)"
            }}
          >
            <span className="text-cyan-400 text-lg md:text-2xl font-black tracking-widest font-mono uppercase bg-cyan-950/10 border border-cyan-400 px-3.5 py-1 rounded">
              CHANCE
            </span>
          </div>

          {/* Cyrillic ambient neon "ЛЮБИМЫЕ" */}
          <div 
            className="absolute top-12 left-10 hidden sm:block select-none pointer-events-none opacity-40 font-display text-sm text-purple-500 tracking-wider"
            style={{ textShadow: "0 0 8px rgba(168, 85, 247, 0.6)" }}
          >
            ЛЮБИМЫЕ
          </div>

          {/* Moody blurred patrons vector shadows in background */}
          <div className="absolute top-20 left-12 w-28 h-40 bg-zinc-950/80 rounded-full blur-xl opacity-80" />
          <div className="absolute top-24 left-24 w-20 h-32 bg-zinc-950/70 rounded-full blur-xl opacity-60" />
          <div className="absolute top-22 right-12 w-32 h-44 bg-zinc-950/80 rounded-full blur-xl opacity-80" />

          {/* Ceiling industrial hanging cage light */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
            <div className="w-1.5 h-16 bg-zinc-800" />
            <div className="w-6 h-6 bg-zinc-700 rounded-b-xl border border-zinc-600" />
            <div 
              className="w-12 h-12 rounded-full bg-amber-400/20 blur-md -mt-1"
              style={{ opacity: tubePulse }}
            />
            <div 
              className="w-32 h-32 rounded-full bg-amber-500/10 blur-2xl -mt-6"
              style={{ opacity: tubePulse }}
            />
          </div>
        </div>

        {/* ========================================================= */}
        {/* CENTRAL TABLE & ROBOT LEVEL */}
        {/* ========================================================= */}
        <div 
          className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-12 pointer-events-none"
          style={{
            transform: `translate(${headTwitchOffset.x * 0.1}px, ${headTwitchOffset.y * 0.1}px)` // minor camera lag
          }}
        >
          {/* Rusty Combat Robot */}
          <div 
            className="w-72 md:w-96 flex flex-col items-center transition-all duration-75 relative -mb-6"
            style={{
              transform: `translate(${headTwitchOffset.x}px, ${headTwitchOffset.y}px)`
            }}
          >
            {/* Robot Head with Pulsing glowing red eyes */}
            <svg 
              viewBox="0 0 100 100" 
              className="w-24 md:w-32 h-24 md:h-32 drop-shadow-[0_0_8px_rgba(0,0,0,0.8)] filter transition-all duration-300"
            >
              {/* Head Base Plate */}
              <path d="M 25 30 L 75 30 L 80 50 L 75 75 L 25 75 L 20 50 Z" fill="#2D3130" stroke="#1A1C1B" strokeWidth="2.5" />
              {/* Forehead vents */}
              <line x1="35" y1="36" x2="65" y2="36" stroke="#4B5350" strokeWidth="1.5" />
              <line x1="35" y1="40" x2="65" y2="40" stroke="#4B5350" strokeWidth="1.5" />
              {/* Rusty armor detailing overlays */}
              <path d="M 27 33 L 45 33 L 42 45 L 25 45 Z" fill="#754330" opacity="0.6" /> {/* Rust patch */}
              <path d="M 55 33 L 73 33 L 75 45 L 58 45 Z" fill="#754330" opacity="0.4" />
              
              {/* Eye Chambers */}
              <rect x="28" y="46" width="16" height="10" rx="2" fill="#151716" stroke="#424946" strokeWidth="1" />
              <rect x="56" y="46" width="16" height="10" rx="2" fill="#151716" stroke="#424946" strokeWidth="1" />
              
              {/* CRITICAL GLOWING RED OPTICAL SENORS (EYES) PULSING */}
              <circle 
                cx="36" 
                cy="51" 
                r="3.5" 
                fill="#FF003C" 
                style={{ 
                  opacity: examinerMood === "Glitched" ? Math.random() : 0.4 + tubePulse * 0.6,
                  filter: "drop-shadow(0 0 4px #FF003C) drop-shadow(0 0 8px #FF003C)" 
                }} 
              />
              <circle 
                cx="64" 
                cy="51" 
                r="3.5" 
                fill="#FF003C" 
                style={{ 
                  opacity: examinerMood === "Glitched" ? Math.random() : 0.4 + tubePulse * 0.6,
                  filter: "drop-shadow(0 0 4px #FF003C) drop-shadow(0 0 8px #FF003C)" 
                }} 
              />
              
              {/* Robot Nose Slot */}
              <polygon points="46,58 54,58 50,65" fill="#1E2120" />
              
              {/* Robot Teeth & Jaw structure */}
              <path d="M 30 68 L 70 68 L 68 78 L 32 78 Z" fill="#232625" />
              <line x1="38" y1="68" x2="38" y2="78" stroke="#5C6562" strokeWidth="1.5" />
              <line x1="44" y1="68" x2="44" y2="78" stroke="#5C6562" strokeWidth="1.5" />
              <line x1="50" y1="68" x2="50" y2="78" stroke="#5C6562" strokeWidth="1.5" />
              <line x1="56" y1="68" x2="56" y2="78" stroke="#5C6562" strokeWidth="1.5" />
              <line x1="62" y1="68" x2="62" y2="78" stroke="#5C6562" strokeWidth="1.5" />

              {/* Side Servo Ear Mufflers */}
              <circle cx="16" cy="50" r="6" fill="#3D4441" stroke="#1A1C1B" strokeWidth="1.5" />
              <circle cx="84" cy="50" r="6" fill="#3D4441" stroke="#1A1C1B" strokeWidth="1.5" />
            </svg>

            {/* Robot Neck & Rusty Chassis/Shoulders */}
            <svg viewBox="0 0 160 100" className="w-48 md:w-64 h-24 md:h-32 -mt-4">
              {/* Neck struts */}
              <line x1="75" y1="0" x2="75" y2="25" stroke="#1F2120" strokeWidth="8" />
              <line x1="85" y1="0" x2="85" y2="25" stroke="#1F2120" strokeWidth="8" />
              <path d="M 65 10 L 95 10" stroke="#3D4441" strokeWidth="4" />
              
              {/* Shoulders */}
              <path d="M 20 40 L 140 40 L 150 75 L 140 100 L 20 100 L 10 75 Z" fill="#323836" stroke="#1B1C1B" strokeWidth="2.5" />
              
              {/* Rust & Scratches patches */}
              <path d="M 24 45 L 55 45 L 48 65 L 18 65 Z" fill="#6B3925" opacity="0.5" />
              <path d="M 105 45 L 132 45 L 135 65 L 108 65 Z" fill="#6B3925" opacity="0.4" />
              
              {/* Chest panel / vents */}
              <rect x="55" y="48" width="50" height="25" rx="3" fill="#181A1A" stroke="#2D3331" strokeWidth="1.5" />
              <line x1="62" y1="53" x2="98" y2="53" stroke="#FF003C" strokeWidth="2" opacity="0.3" />
              <line x1="62" y1="60" x2="98" y2="60" stroke="#333" strokeWidth="1.5" />
              <line x1="62" y1="67" x2="98" y2="67" stroke="#333" strokeWidth="1.5" />
              
              {/* Passive Robot Hands resting on shoulders/table */}
              <path d="M 10 65 Q 5 80 15 90" stroke="#1E2120" strokeWidth="6" fill="none" />
              <path d="M 150 65 Q 155 80 145 90" stroke="#1E2120" strokeWidth="6" fill="none" />
            </svg>
          </div>

          {/* Table Surface */}
          <div className="w-full h-24 md:h-28 bg-[#181A1B] border-t-2 border-zinc-800 rounded-t-[50%] flex items-center justify-center relative px-10 gap-6 shadow-[inset_0_4px_16px_rgba(0,0,0,0.8)]">
            
            {/* STACKS OF MONEY & WALLETS (Visual decorative details from Part 1) */}
            <div className="absolute left-1/4 top-3 flex items-center gap-1.5 opacity-85 transform -rotate-12 scale-90">
              {/* Stack of Cash */}
              <div className="flex flex-col -space-y-2.5">
                <div className="w-14 h-7 bg-emerald-900 border border-emerald-400 rounded text-[5px] text-emerald-300 font-mono flex items-center justify-center font-bold tracking-widest shadow">
                  $10,000
                </div>
                <div className="w-14 h-7 bg-emerald-900 border border-emerald-400 rounded text-[5px] text-emerald-300 font-mono flex items-center justify-center font-bold tracking-widest shadow translate-x-1.5 translate-y-1">
                  $10,000
                </div>
              </div>
              
              {/* Leather Wallet */}
              <div className="w-12 h-9 bg-amber-950 border border-amber-900 rounded-lg flex items-center justify-end pr-1 shadow font-black text-amber-500 text-[6px]">
                ▤
              </div>
            </div>

            {/* SECOND WALLET & CASH RIGHT SIDE */}
            <div className="absolute right-1/4 top-3 flex items-center gap-1.5 opacity-85 transform rotate-6 scale-90">
              <div className="w-12 h-8 bg-zinc-800 border border-zinc-700 rounded-lg shadow-md flex items-center justify-center text-[7px] text-zinc-400 font-mono">
                WALLET
              </div>
              <div className="w-12 h-6 bg-emerald-950 border border-emerald-500 rounded text-[5px] text-emerald-400 flex items-center justify-center">
                $5,000
              </div>
            </div>

            {/* COMPLEX ELECTRONIC BOX WITH TUBES IN CENTER (Part 1 Focus) */}
            <div className="w-40 md:w-48 h-12 md:h-14 bg-zinc-900 border-2 border-zinc-700 rounded-xl relative shadow-2xl flex items-center justify-around px-2 py-1 transform -translate-y-2">
              <span className="font-mono text-[7px] text-zinc-500 absolute top-1 left-2 tracking-wider">CYBER_CHAMBER_v3</span>
              
              {/* Micro wires */}
              <div className="flex gap-1">
                <div className="w-2.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
              </div>
              
              {/* RED GLOWING TUBES PULSING SMOOTHLY */}
              <div className="flex gap-3">
                <div className="w-2 h-7 bg-zinc-950 border border-zinc-700 rounded-md relative flex items-end justify-center overflow-hidden">
                  <div 
                    className="w-1 h-5 bg-red-600 rounded-sm filter blur-[0.5px]"
                    style={{ 
                      opacity: tubePulse,
                      boxShadow: "0 0 6px rgba(239, 68, 68, 0.9)"
                    }}
                  />
                </div>
                <div className="w-2 h-7 bg-zinc-950 border border-zinc-700 rounded-md relative flex items-end justify-center overflow-hidden">
                  <div 
                    className="w-1 h-4 bg-red-600 rounded-sm filter blur-[0.5px]"
                    style={{ 
                      opacity: tubePulse * 0.9,
                      boxShadow: "0 0 6px rgba(239, 68, 68, 0.9)"
                    }}
                  />
                </div>
              </div>

              {/* Digital Frequency Line */}
              <div className="w-12 h-5 bg-black border border-zinc-800 rounded font-mono text-[7px] text-red-500/80 flex items-center justify-center p-0.5">
                <span className="animate-pulse">88.5 MHz</span>
              </div>
            </div>

          </div>
        </div>

        {/* ========================================================= */}
        {/* FOREGROUND PERSPECTIVE: REVOLVERS & GLOVED ARMORED HANDS */}
        {/* ========================================================= */}
        <div className="absolute inset-x-0 bottom-0 z-20 h-40 pointer-events-none flex justify-between px-6 sm:px-12 items-end overflow-hidden">
          {/* Gentle handheld bob animation containers */}
          
          {/* LEFT GLOVED ARM HOLDING REVOLVER */}
          <div 
            className={`transition-all duration-300 transform ${
              recoilActive && isShooting === "player"
                ? "-translate-y-6 rotate-[-15deg] scale-105"
                : "translate-y-1 hover:translate-y-0"
            }`}
            style={{
              animation: "handBobLeft 4.5s ease-in-out infinite"
            }}
          >
            <svg viewBox="0 0 150 150" className="w-36 sm:w-48 h-36 sm:h-48 drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]">
              {/* Left Arm/Glove (Armored) */}
              <path d="M 0 150 L 55 105 L 80 150 Z" fill="#1C1E20" stroke="#0D0E0F" strokeWidth="2" />
              <rect x="18" y="112" width="28" height="10" transform="rotate(-38, 18, 112)" rx="2" fill="#2E3338" />
              
              {/* Left Gun Base (Revolver with green glowing sights) */}
              <g transform="translate(48, 48) rotate(-12)">
                {/* Gun barrel */}
                <path d="M 15 25 L 75 25 L 75 38 L 15 44 Z" fill="#24282B" stroke="#0C0D0E" strokeWidth="1.5" />
                {/* Gun body/cylinder */}
                <path d="M -15 20 L 15 20 L 15 50 L -15 45 Z" fill="#1E2123" stroke="#0C0D0E" strokeWidth="1.5" />
                {/* Cylinder details */}
                <rect x="-8" y="24" width="20" height="20" rx="1" fill="#151718" />
                {/* GREEN GLOWING INSIGNIA/ACCENTS (Part 1 mandate) */}
                <line x1="28" y1="28" x2="65" y2="28" stroke="#10B981" strokeWidth="2" style={{ filter: "drop-shadow(0 0 2px #10B981)" }} />
                
                {/* Iron Sight (Green glow dot) */}
                <circle cx="72" cy="23" r="2" fill="#10B981" style={{ filter: "drop-shadow(0 0 3px #10B981)" }} />
              </g>

              {/* Hand/Fingers gripping gun */}
              <path d="M 38 100 Q 52 88 56 102" stroke="#252A2E" strokeWidth="11" fill="none" />
              <path d="M 44 108 Q 58 98 62 110" stroke="#252A2E" strokeWidth="10" fill="none" />
            </svg>
          </div>

          {/* RIGHT GLOVED ARM HOLDING REVOLVER */}
          <div 
            className={`transition-all duration-300 transform ${
              recoilActive && isShooting === "robot"
                ? "-translate-y-8 rotate-[18deg] scale-105"
                : "translate-y-1"
            }`}
            style={{
              animation: "handBobRight 5s ease-in-out infinite"
            }}
          >
            <svg viewBox="0 0 150 150" className="w-36 sm:w-48 h-36 sm:h-48 drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]">
              {/* Right Arm/Glove (Armored) */}
              <path d="M 150 150 L 95 105 L 70 150 Z" fill="#1C1E20" stroke="#0D0E0F" strokeWidth="2" />
              <rect x="105" y="112" width="28" height="10" transform="rotate(38, 105, 112)" rx="2" fill="#2E3338" />
              
              {/* Right Gun Base (Revolver with green glowing sights) */}
              <g transform="translate(102, 48) rotate(12) scale(-1, 1)">
                {/* Gun barrel */}
                <path d="M 15 25 L 75 25 L 75 38 L 15 44 Z" fill="#24282B" stroke="#0C0D0E" strokeWidth="1.5" />
                {/* Gun body */}
                <path d="M -15 20 L 15 20 L 15 50 L -15 45 Z" fill="#1E2123" stroke="#0C0D0E" strokeWidth="1.5" />
                {/* Cylinder */}
                <rect x="-8" y="24" width="20" height="20" rx="1" fill="#151718" />
                {/* GREEN ACCENTS */}
                <line x1="28" y1="28" x2="65" y2="28" stroke="#10B981" strokeWidth="2" style={{ filter: "drop-shadow(0 0 2px #10B981)" }} />
                {/* Front Sight glow */}
                <circle cx="72" cy="23" r="2" fill="#10B981" style={{ filter: "drop-shadow(0 0 3px #10B981)" }} />
              </g>

              {/* Hand/Fingers */}
              <path d="M 112 100 Q 98 88 94 102" stroke="#252A2E" strokeWidth="11" fill="none" />
              <path d="M 106 108 Q 92 98 88 110" stroke="#252A2E" strokeWidth="10" fill="none" />
            </svg>
          </div>

        </div>

        {/* ========================================================= */}
        {/* HUD STATIC USER INTERFACE ELEMENTS (Part 1 Mandated) */}
        {/* ========================================================= */}
        <div className="absolute inset-0 z-30 pointer-events-none font-mono text-[9px] sm:text-xs">
          
          {/* TOP LEFT: Green pixelated health bar labeled "PLAYER (YOU)" */}
          <div className="absolute top-4 left-4 bg-zinc-950/80 border border-emerald-500/30 p-2.5 rounded-lg flex flex-col gap-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between gap-4">
              <span className="text-emerald-400 font-extrabold tracking-wider">PLAYER (YOU)</span>
              <span className="text-emerald-500 text-[10px] font-black">{Math.max(1, 3 - incorrectAnswers)} / 3 LIVES</span>
            </div>
            
            {/* Green pixelated health blocks */}
            <div className="flex gap-1.5" id="hud-player-health-bar">
              {Array.from({ length: 12 }).map((_, i) => {
                const maxLives = 3;
                const activeLives = Math.max(1, maxLives - incorrectAnswers);
                const blockActive = i < (activeLives * 4); // 4 blocks per life point
                return (
                  <div 
                    key={i} 
                    className={`w-2.5 h-3.5 transition-all duration-300 ${
                      blockActive 
                        ? "bg-emerald-500 border-t border-emerald-300 shadow-[0_0_4px_#10B981]" 
                        : "bg-zinc-900 border-t border-zinc-800"
                    }`} 
                  />
                );
              })}
            </div>
          </div>

          {/* TOP RIGHT: "AMMO" Panel with six-chamber cylinder, Loaded & Blanks stats */}
          <div className="absolute top-4 right-4 bg-zinc-950/80 border border-zinc-700 p-2.5 rounded-lg flex flex-col gap-2 shadow-[0_4px_12px_rgba(0,0,0,0.6)] text-right">
            <div className="text-center font-black tracking-widest text-zinc-400 border-b border-zinc-850 pb-1">AMMO</div>
            
            <div className="flex items-center gap-3">
              {/* Cylinder visual (Six Chambers) */}
              <div className="w-10 h-10 rounded-full border border-zinc-600 relative flex items-center justify-center bg-zinc-900">
                <circle cx="20" cy="20" r="3" fill="#555" />
                {Array.from({ length: 6 }).map((_, idx) => {
                  const angle = (idx * Math.PI) / 3;
                  const x = 20 + Math.cos(angle) * 12;
                  const y = 20 + Math.sin(angle) * 12;
                  const isActive = currentChamber === idx;
                  const isFired = idx < currentChamber;
                  return (
                    <circle 
                      key={idx} 
                      cx={x} 
                      cy={y} 
                      r="2" 
                      fill={isActive ? "#10B981" : isFired ? "#3F3F46" : "#EF4444"} 
                      className="transition-all"
                    />
                  );
                })}
              </div>

              {/* Bullet stats */}
              <div className="text-left leading-tight">
                <div className="text-emerald-400 font-extrabold text-[10px]">LOADED: <strong className="text-white font-black">{simulatedLoaded}</strong></div>
                <div className="text-zinc-500 font-extrabold text-[10px]">BLANKS: <strong className="text-white font-black">{simulatedBlanks}</strong></div>
              </div>
            </div>

            {/* Small bullet icons (representing loaded shells left) */}
            <div className="flex gap-1 justify-end">
              {Array.from({ length: bulletsLeft }).map((_, i) => (
                <div key={i} className="w-1.5 h-3 bg-amber-500 border-t border-amber-300 rounded-b-sm" title="Shell" />
              ))}
            </div>
          </div>

          {/* BOTTOM LEFT: Pixel-art "SINGLE PLAYER" Box with two small portraits and READY */}
          <div className="absolute bottom-4 left-4 bg-zinc-950/85 border border-red-500/30 p-2 rounded-lg flex items-center gap-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
            <div className="border border-red-500/20 p-1 rounded bg-black/60 flex gap-1">
              {/* Human Portrait */}
              <div className="w-6 h-6 bg-slate-800 rounded flex items-center justify-center font-bold text-[10px] text-white border border-slate-700 font-sans">
                👤
              </div>
              {/* Robot Portrait */}
              <div className="w-6 h-6 bg-red-950 rounded flex items-center justify-center font-bold text-[10px] text-red-500 border border-red-900 font-sans">
                🤖
              </div>
            </div>
            
            <div className="leading-tight">
              <span className="text-[9px] text-zinc-500 uppercase block font-extrabold">MODE</span>
              <span className="text-white font-black uppercase text-[10px] tracking-wider block">SINGLE PLAYER</span>
              <span className="text-emerald-400 font-bold text-[9px] tracking-widest block animate-pulse">● READY</span>
            </div>
          </div>

          {/* BOTTOM RIGHT: Box labeled "CAMPAIGN CONFRONTATION" & "CHAPTER 3" */}
          <div className="absolute bottom-4 right-4 bg-zinc-950/85 border border-zinc-700 p-2.5 rounded-lg text-right shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
            <div className="text-[8px] text-zinc-500 uppercase font-black tracking-widest leading-none">CAMPAIGN CONFRONTATION</div>
            <div className="text-red-500 font-black text-xs sm:text-sm tracking-wider mt-0.5 font-display">CHAPTER 3</div>
            <div className="text-[8px] text-zinc-400 font-extrabold leading-none mt-0.5">THE IRON COVENS</div>
          </div>

        </div>

        {/* ========================================================= */}
        {/* CENTER FLOATING HOLOGRAM: EXAM TERMINAL SCREEN */}
        {/* ========================================================= */}
        <div className="absolute inset-0 z-15 flex items-center justify-center pointer-events-none p-4">
          <div className="w-full max-w-md bg-zinc-950/90 border border-emerald-500/40 rounded-2xl p-4 shadow-[0_0_30px_rgba(16,185,129,0.15)] pointer-events-auto flex flex-col justify-between max-h-[85%] overflow-y-auto">
            
            {/* Subject/Topic Header */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-1.5 mb-2 text-[10px]">
              <span className="text-emerald-500 font-extrabold flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                EXAM TERMINAL // {subject.toUpperCase()}
              </span>
              <span className="text-zinc-500 font-bold uppercase">{topic}</span>
            </div>

            {/* Display Current Question */}
            {question ? (
              <div className="space-y-3">
                <p className="text-white font-bold font-mono text-xs md:text-sm leading-relaxed">
                  {question.question}
                </p>

                {/* Answer Options Grid */}
                <div className="grid grid-cols-2 gap-2 text-left">
                  {question.options.map((option, idx) => {
                    const isSelected = selectedAns === idx;
                    const isCorrect = idx === question.correctIndex;
                    
                    let btnStyle = "border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 text-zinc-300 hover:border-emerald-500 hover:text-emerald-400";
                    if (answered) {
                      if (isCorrect) {
                        btnStyle = "border-emerald-500 bg-emerald-950/40 text-emerald-300";
                      } else if (isSelected) {
                        btnStyle = "border-red-500 bg-red-950/40 text-red-300";
                      } else {
                        btnStyle = "border-zinc-950 bg-zinc-950/30 text-zinc-600 opacity-55";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={answered}
                        onClick={() => onSubmitAnswer(idx)}
                        className={`p-2 rounded-xl border text-[10px] md:text-xs font-semibold font-mono text-left cursor-pointer transition-all ${btnStyle}`}
                      >
                        <div className="flex gap-1.5">
                          <span className="text-zinc-500 font-black">{String.fromCharCode(65 + idx)}.</span>
                          <span className="line-clamp-2">{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-zinc-500 font-bold text-xs uppercase font-mono">
                Awaiting connection to exam database...
              </div>
            )}

            {/* Verdict action panels once answered */}
            {answered && (
              <div className="mt-3 pt-2.5 border-t border-emerald-500/20 text-left space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black uppercase ${
                    turnOutcome === "correct" ? "text-emerald-400" : "text-red-400"
                  }`}>
                    {turnOutcome === "correct" ? "✓ VERDICT: EXCELLENT MASTERY" : "✗ VERDICT: WRONG COMPOSITION"}
                  </span>
                  
                  {/* Ammo odds calculator */}
                  <span className="text-[9px] text-zinc-500 uppercase">
                    CHAMBER ODDS: 1 / {bulletsLeft}
                  </span>
                </div>
                
                <p className="text-[10px] text-zinc-300 leading-snug bg-black/40 border border-zinc-900 p-2 rounded-lg font-mono">
                  {question?.explanation}
                </p>

                {/* Action button drawers */}
                <div className="flex items-center justify-end gap-2 pt-1.5">
                  {turnOutcome === "correct" && (
                    <button
                      onClick={onAiPullsTrigger}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                    >
                      Compel Robot to fire Cylinder
                    </button>
                  )}

                  {turnOutcome === "wrong" && (
                    <button
                      onClick={onPullSelfTrigger}
                      className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer animate-pulse"
                    >
                      Pull trigger on yourself
                    </button>
                  )}

                  {(turnOutcome === "clicked_survived" || turnOutcome === "ai_survived") && (
                    <button
                      onClick={onNextQuestion}
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                    >
                      {turnOutcome === "ai_survived" ? "Robot Survived! Next Question ➔" : "Empty Chamber survived! Next Question ➔"}
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Cyberpunk CSS animations */}
      <style>{`
        @keyframes handBobLeft {
          0%, 100% { transform: translateY(4px) translateX(0) rotate(0deg); }
          50% { transform: translateY(-3px) translateX(-2px) rotate(-1deg); }
        }
        @keyframes handBobRight {
          0%, 100% { transform: translateY(4px) translateX(0) rotate(0deg); }
          50% { transform: translateY(-2px) translateX(2px) rotate(1.5deg); }
        }
        .shake-anim {
          animation: cameraShake 0.25s ease-in-out;
        }
        @keyframes cameraShake {
          0%, 100% { transform: translate(0, 0); }
          15% { transform: translate(-8px, 6px); }
          30% { transform: translate(8px, -5px); }
          45% { transform: translate(-5px, 3px); }
          60% { transform: translate(5px, -3px); }
          75% { transform: translate(-2px, 1px); }
          90% { transform: translate(2px, -1px); }
        }
      `}</style>
    </div>
  );
}
