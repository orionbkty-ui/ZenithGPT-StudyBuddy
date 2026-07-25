import React from "react";

interface ZenithLogoProps {
  className?: string;
  hideText?: boolean;
  textClassName?: string;
}

export const ZenithLogo: React.FC<ZenithLogoProps> = ({
  className = "h-10 w-10",
  hideText = true,
  textClassName = "text-xl font-bold text-slate-900"
}) => {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        className={className}
        viewBox="0 0 512 512"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        id="zenith-gpt-logo-svg"
      >
        <defs>
          {/* Main Circle & Outer Glow Gradients */}
          <linearGradient id="outerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00c6ff" />
            <stop offset="100%" stopColor="#0072ff" />
          </linearGradient>
          
          {/* Graduation Cap Gradient */}
          <linearGradient id="capGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Robot Head Body */}
          <linearGradient id="robotBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>

          {/* Visor Screen Gradient */}
          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#090d16" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>

          {/* Cyan Glow (Eyes & Accents) */}
          <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>

          {/* Book Inner Page Gradients */}
          <linearGradient id="bookLeftPage" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0055ff" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="bookRightPage" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#0055ff" />
          </linearGradient>

          {/* Base Book Dark Cover */}
          <linearGradient id="bookCover" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>

          {/* Droplet & Atom Lines */}
          <linearGradient id="accentLines" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>

        {/* --- BACKGROUND OUTER RING & BORDERS --- */}
        <circle
          cx="256"
          cy="256"
          r="230"
          stroke="url(#outerRingGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="1300 200"
          opacity="0.9"
        />

        {/* --- FLOATING DECORATIONS (TOP RIGHT SPARKLES) --- */}
        <path
          d="M360 85 L365 100 L380 105 L365 110 L360 125 L355 110 L340 105 L355 100 Z"
          fill="#22d3ee"
        />
        <path
          d="M330 135 L333 145 L343 148 L333 151 L330 161 L327 151 L317 148 L327 145 Z"
          fill="#22d3ee"
        />

        {/* --- ATOM (TOP LEFT FLOATING ACCENT) --- */}
        <g transform="translate(130, 110)" stroke="url(#accentLines)" strokeWidth="3" fill="none">
          {/* Orbits */}
          <ellipse cx="25" cy="25" rx="30" ry="12" transform="rotate(-30, 25, 25)" />
          <ellipse cx="25" cy="25" rx="30" ry="12" transform="rotate(30, 25, 25)" />
          {/* Nucleus */}
          <circle cx="25" cy="25" r="5" fill="#38bdf8" stroke="none" />
          {/* Electrons */}
          <circle cx="48" cy="12" r="3" fill="#22d3ee" stroke="none" />
          <circle cx="2" cy="12" r="3" fill="#22d3ee" stroke="none" />
        </g>

        {/* --- CHEMISTRY FLASK (MIDDLE LEFT FLOATING ACCENT) --- */}
        <g transform="translate(125, 190)">
          {/* Flask Body */}
          <path
            d="M25 10 L35 10 M30 10 L30 25 L12 55 A15 15 0 0 0 25 75 L45 75 A15 15 0 0 0 58 55 L40 25 L40 10"
            stroke="url(#accentLines)"
            strokeWidth="4"
            fill="none"
            strokeLinejoin="round"
          />
          {/* Bubbles & Liquid */}
          <path
            d="M17 58 Q35 52 53 58 L46 71 L24 71 Z"
            fill="#38bdf8"
            opacity="0.8"
          />
          <circle cx="28" cy="48" r="3" fill="#22d3ee" />
          <circle cx="40" cy="40" r="2.5" fill="#22d3ee" />
          <circle cx="34" cy="62" r="2" fill="#ffffff" />
        </g>

        {/* --- SQUARE ROOT FORMULA (MIDDLE RIGHT FLOATING ACCENT) --- */}
        <g transform="translate(345, 165)">
          {/* Radical sign */}
          <path
            d="M5 25 L15 25 L22 38 L38 10 L70 10"
            stroke="url(#outerRingGrad)"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* "x" letter */}
          <path
            d="M45 20 L57 32 M57 20 L45 32"
            stroke="url(#outerRingGrad)"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* --- GRAPH WITH TREND LINE (BOTTOM RIGHT FLOATING ACCENT) --- */}
        <g transform="translate(340, 245)">
          {/* Axes */}
          <path
            d="M15 10 L15 50 L65 50"
            stroke="url(#accentLines)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Grid line arrows */}
          <path d="M11 16 L15 10 L19 16" stroke="url(#accentLines)" strokeWidth="3" fill="none" />
          <path d="M59 46 L65 50 L59 54" stroke="url(#accentLines)" strokeWidth="3" fill="none" />
          {/* Upward Line Chart */}
          <path
            d="M16 45 Q35 38 48 24 T62 12"
            stroke="#22d3ee"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Trend point bubble */}
          <circle cx="62" cy="12" r="4.5" fill="#00c6ff" />
        </g>

        {/* --- ROBOT NECK / CONNECTOR --- */}
        <rect
          x="236"
          y="235"
          width="40"
          height="30"
          rx="8"
          fill="#cbd5e1"
          stroke="#94a3b8"
          strokeWidth="3"
        />

        {/* --- ROBOT HEAD --- */}
        {/* Ears / Antennas */}
        <rect x="164" y="165" width="22" height="42" rx="8" fill="#94a3b8" />
        <rect x="326" y="165" width="22" height="42" rx="8" fill="#94a3b8" />
        <circle cx="175" cy="186" r="6.5" fill="#00c6ff" />
        <circle cx="337" cy="186" r="6.5" fill="#00c6ff" />

        {/* Head Base */}
        <rect
          x="180"
          y="138"
          width="152"
          height="114"
          rx="48"
          fill="url(#robotBodyGrad)"
          stroke="#cbd5e1"
          strokeWidth="5"
        />

        {/* Dark Visor Screen */}
        <rect
          x="195"
          y="152"
          width="122"
          height="65"
          rx="28"
          fill="url(#visorGrad)"
          stroke="#475569"
          strokeWidth="3"
        />

        {/* Smiling Cyan Eyes (^ ^ shape) */}
        <path
          d="M216 186 Q226 172 236 186"
          stroke="url(#cyanGlow)"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M276 186 Q286 172 296 186"
          stroke="url(#cyanGlow)"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Cute Smiling Mouth */}
        <path
          d="M246 201 Q256 210 266 201"
          stroke="url(#cyanGlow)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* --- INTELLECTUAL GRADUATION CAP --- */}
        {/* Cap Base Ring */}
        <ellipse cx="256" cy="132" rx="42" ry="12" fill="#0f172a" />
        {/* Main Diamond Top */}
        <path
          d="M256 75 L356 102 L256 129 L156 102 Z"
          fill="url(#capGrad)"
          stroke="#0f172a"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Gold Tassel Button */}
        <ellipse cx="256" cy="102" rx="5" ry="3.5" fill="#eab308" />
        {/* Hanging Tassel Thread & Ribbon */}
        <path
          d="M256 102 C285 105 320 135 322 155"
          stroke="#eab308"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="318" y="152" width="8" height="15" rx="2" fill="#eab308" />

        {/* --- OPEN BOOK (FOUNDATION / SPEECH BUBBLE BASE) --- */}
        {/* Dark Book Cover shadow/base */}
        <path
          d="M102 310 C156 265 240 275 256 295 C272 275 356 265 410 310 L410 365 C356 320 272 330 256 350 C240 330 156 320 102 365 Z"
          fill="url(#bookCover)"
          stroke="#003cd2"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Speech Bubble Arrow Tail at the bottom of the book */}
        <path
          d="M256 348 L274 390 L242 380 Z"
          fill="#0055ff"
          stroke="#003cd2"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Left Book Page */}
        <path
          d="M108 304 C158 261 240 272 253 290 L253 344 C240 326 158 315 108 358 Z"
          fill="url(#bookLeftPage)"
        />

        {/* Right Book Page */}
        <path
          d="M404 304 C354 261 272 272 259 290 L259 344 C272 326 354 315 404 358 Z"
          fill="url(#bookRightPage)"
        />

        {/* Curved white highlights to simulate actual 3D paper pages */}
        <path
          d="M116 312 Q175 278 245 298"
          stroke="#93c5fd"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
        <path
          d="M396 312 Q337 278 267 298"
          stroke="#93c5fd"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
      </svg>
      {!hideText && (
        <span className={textClassName}>
          Zenith<span className="text-indigo-600">GPT</span>
        </span>
      )}
    </div>
  );
};
