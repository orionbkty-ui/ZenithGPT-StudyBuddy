import React, { useState } from "react";
import { Sparkles, GraduationCap, Globe, BookOpen, VolumeX, Settings, Volume2, Moon, Sun, User, Award, Bookmark, Bell, HelpCircle, LogOut, ChevronDown, Shield, Users, Menu } from "lucide-react";
import { SubjectType, GradeLevelType, LanguageType, UserProfile, SUBJECTS, GRADES, LANGUAGES } from "../types";
import { ZenithLogo } from "./ZenithLogo";

interface ZenithHeaderProps {
  subject: SubjectType;
  onSubjectChange: (subj: SubjectType) => void;
  grade: GradeLevelType;
  onGradeChange: (g: GradeLevelType) => void;
  language: LanguageType;
  onLanguageChange: (lang: LanguageType) => void;
  voicePreset: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
  onVoicePresetChange: (voice: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon") => void;
  forceBrowserTTS: boolean;
  onForceBrowserTTSChange: (force: boolean) => void;
  currentUser: UserProfile | null;
  onMenuTabSelect: (tab: string | null) => void;
  onSignOut: () => void;
  onToggleMobileSidebar?: () => void;
}

export const ZenithHeader: React.FC<ZenithHeaderProps> = ({
  subject,
  onSubjectChange,
  grade,
  onGradeChange,
  language,
  onLanguageChange,
  voicePreset,
  onVoicePresetChange,
  forceBrowserTTS,
  onForceBrowserTTSChange,
  currentUser,
  onMenuTabSelect,
  onSignOut,
  onToggleMobileSidebar,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
          {/* Logo & Slogan + Mobile Hamburger Menu */}
          <div className="flex items-center justify-between md:justify-start gap-3 w-full md:w-auto">
            <div className="flex items-center gap-3">
              {/* Mobile Hamburger Button */}
              {onToggleMobileSidebar && (
                <button
                  onClick={onToggleMobileSidebar}
                  className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
                  title="Open Navigation Menu"
                  id="mobile-hamburger-btn"
                >
                  <Menu className="h-5 w-5" />
                </button>
              )}
              <ZenithLogo className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" />
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight font-display flex items-center gap-2">
                  Zenith<span className="text-indigo-600">GPT</span>
                  <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md uppercase tracking-wider font-sans hidden sm:inline-block">
                    AI Companion
                  </span>
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Multilingual Inclusive Learning Environment</p>
              </div>
            </div>
          </div>

          {/* Quick Learning Settings selectors */}
          <div className="flex flex-wrap items-center gap-3.5">
            {/* Subject Selector */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
              <BookOpen className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={subject}
                onChange={(e) => onSubjectChange(e.target.value as SubjectType)}
                className="bg-transparent border-none text-slate-700 font-semibold focus:outline-hidden cursor-pointer"
                id="header-subject-select"
              >
                {SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {/* Grade Selector */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
              <GraduationCap className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={grade}
                onChange={(e) => onGradeChange(e.target.value as GradeLevelType)}
                className="bg-transparent border-none text-slate-700 font-semibold focus:outline-hidden cursor-pointer"
                id="header-grade-select"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Language Selector */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
              <Globe className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageType)}
                className="bg-transparent border-none text-slate-700 font-semibold focus:outline-hidden cursor-pointer"
                id="header-language-select"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Advanced Settings Toggle Button */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`h-9 w-9 rounded-xl border flex items-center justify-center transition-all ${
                showSettings
                  ? "bg-indigo-50 border-indigo-200 text-indigo-600"
                  : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
              }`}
              id="settings-toggle-btn"
              title="Voice Accessibility Options"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>

            {/* Profile Dropdown Menu */}
            {currentUser && currentUser.onboardingCompleted && (
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 pl-1.5 pr-2 py-1 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl transition-all h-9 cursor-pointer"
                  id="profile-dropdown-btn"
                >
                  <img
                    src={currentUser.profilePic}
                    alt={currentUser.displayName}
                    className="h-6.5 w-6.5 rounded-full object-cover border border-indigo-100 shrink-0"
                  />
                  <span className="text-xs font-bold text-slate-700 max-w-[90px] truncate hidden sm:inline">
                    {currentUser.displayName.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-400 shrink-0" />
                </button>

                {showProfileMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowProfileMenu(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl z-20 p-2 animate-fadeIn text-left">
                      <div className="px-3 py-2 border-b border-slate-100 mb-1">
                        <p className="text-xs font-black text-slate-800 leading-tight truncate">
                          {currentUser.displayName}
                        </p>
                        <p className="text-[10px] text-indigo-600 font-mono truncate">
                          @{currentUser.username}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          onMenuTabSelect("profile");
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <User className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span>My Profile</span>
                      </button>

                      <button
                        onClick={() => {
                          onMenuTabSelect("community");
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <Users className="h-4 w-4 text-purple-500 shrink-0" />
                        <span>Community</span>
                      </button>

                      <button
                        onClick={() => {
                          onMenuTabSelect("saved");
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <Bookmark className="h-4 w-4 text-amber-500 shrink-0" />
                        <span>Saved Content</span>
                      </button>

                      <button
                        onClick={() => {
                          onMenuTabSelect("progress");
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <Award className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>Learning Progress</span>
                      </button>

                      <button
                        onClick={() => {
                          onMenuTabSelect("settings");
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <Settings className="h-4 w-4 text-slate-500 shrink-0" />
                        <span>Settings</span>
                      </button>

                      <button
                        onClick={() => {
                          onMenuTabSelect("notifications");
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <Bell className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span>Notifications</span>
                      </button>

                      <button
                        onClick={() => {
                          onMenuTabSelect("support");
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <HelpCircle className="h-4 w-4 text-sky-500 shrink-0" />
                        <span>Help & Support</span>
                      </button>

                      <div className="border-t border-slate-100 my-1" />

                      <button
                        onClick={() => {
                          onSignOut();
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all text-left cursor-pointer border-none bg-transparent"
                      >
                        <LogOut className="h-4 w-4 text-rose-600 shrink-0" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Dropdown Overlay settings */}
        {showSettings && (
          <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row gap-5 items-start md:items-center justify-between text-xs text-slate-600 animate-fadeIn">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-800 flex items-center gap-1.5 text-sm font-display">
                <Volume2 className="h-4.5 w-4.5 text-indigo-600" /> Accessibility & Voice Options
              </h4>
              <p className="text-slate-500">
                Configure artificial voice types or enable low-bandwidth synthesizer mode.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              {/* Voice presets selection */}
              <div className="space-y-1">
                <span className="font-semibold block text-slate-500">Gemini Voice:</span>
                <select
                  value={voicePreset}
                  onChange={(e) => onVoicePresetChange(e.target.value as any)}
                  className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 font-semibold focus:outline-hidden"
                  disabled={forceBrowserTTS}
                  id="voice-preset-select"
                >
                  <option value="Zephyr">Zephyr (Warm)</option>
                  <option value="Kore">Kore (Teacher)</option>
                  <option value="Puck">Puck (Cheerful)</option>
                  <option value="Fenrir">Fenrir (Deep)</option>
                  <option value="Charon">Charon (Academic)</option>
                </select>
              </div>

              {/* TTS Force Browser Fallback */}
              <div className="flex items-center gap-2.5 pt-4 md:pt-0">
                <span className="font-semibold text-slate-500">Browser Speech Synthesis:</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={forceBrowserTTS}
                    onChange={(e) => onForceBrowserTTSChange(e.target.checked)}
                    className="sr-only peer"
                    id="force-browser-tts-toggle"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
