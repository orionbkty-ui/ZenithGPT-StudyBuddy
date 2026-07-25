import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, Shield, ShieldAlert, BadgeCheck, Flame, Award, Eye, Settings, Edit3, Save, Check, Globe } from "lucide-react";

export interface UserProfile {
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  gender: "Male" | "Female" | "Prefer not to say";
  grade: string;
  institution: string;
  preferredLanguage: string;
  interests: string[];
  followers: number;
  following: number;
  postsCount: number;
  studyStreak: number;
  badges: string[];
  achievements: string[];
  privacy: {
    isPrivateAccount: boolean;
    showEmailPublicly: boolean;
    showStreakPublicly: boolean;
    allowDirectMessages: boolean;
  };
}

const PRESET_AVATARS = ["🎓", "🔬", "📐", "🧪", "💻", "🧠", "📚", "🎨", "🚀", "🌟"];

const DEFAULT_PROFILE: UserProfile = {
  username: "learner_zenith",
  displayName: "Zenith Scholar",
  avatar: "🎓",
  bio: "Aspirant prepping hard for upcoming high school boards & NEET. Deep interest in biotechnology, quantum dynamics, and algorithmic logic. Let's learn together!",
  gender: "Prefer not to say",
  grade: "Grades 11–12",
  institution: "St. Xavier's Academy",
  preferredLanguage: "Neutral Indian English",
  interests: ["Physics", "Biology", "Computer Science", "Artificial Intelligence"],
  followers: 142,
  following: 89,
  postsCount: 12,
  studyStreak: 18,
  badges: ["🔥 15-Day Streak", "🎓 Early Bird", "🏆 Quiz Champion", "🧠 Logic Guru"],
  achievements: [
    "Completed 5 daily quizzes with 100% scores",
    "Generated 30+ custom revision summaries",
    "Translated 15 dual-language definitions successfully"
  ],
  privacy: {
    isPrivateAccount: false,
    showEmailPublicly: false,
    showStreakPublicly: true,
    allowDirectMessages: true
  }
};

interface ProfileSectionProps {
  onProfileUpdate?: (profile: UserProfile) => void;
}

export function ProfileSection({ onProfileUpdate }: ProfileSectionProps) {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [activeTab, setActiveTab] = useState<"info" | "privacy" | "badges">("info");
  const [newInterest, setNewInterest] = useState("");

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("zenith_user_profile");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProfile(parsed);
        setEditedProfile(parsed);
        if (onProfileUpdate) onProfileUpdate(parsed);
      } catch (e) {
        console.error("Failed to parse saved user profile", e);
      }
    }
  }, []);

  const handleSave = () => {
    setProfile(editedProfile);
    localStorage.setItem("zenith_user_profile", JSON.stringify(editedProfile));
    setIsEditing(false);
    if (onProfileUpdate) onProfileUpdate(editedProfile);
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const addInterest = () => {
    if (!newInterest.trim()) return;
    if (!editedProfile.interests.includes(newInterest.trim())) {
      setEditedProfile({
        ...editedProfile,
        interests: [...editedProfile.interests, newInterest.trim()]
      });
    }
    setNewInterest("");
  };

  const removeInterest = (item: string) => {
    setEditedProfile({
      ...editedProfile,
      interests: editedProfile.interests.filter(i => i !== item)
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="user-profile-section">
      
      {/* Profile Header Hero */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row gap-6 items-center">
        
        {/* Avatar Display / Select */}
        <div className="relative">
          <div className="h-24 w-24 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-4xl shadow-inner border border-white relative">
            {profile.avatar}
          </div>
          {isEditing && (
            <div className="absolute -bottom-2 -right-2 bg-indigo-600 text-white rounded-full p-1.5 shadow border border-white cursor-pointer">
              <Edit3 className="h-4 w-4" />
            </div>
          )}
        </div>

        {/* User Quick Info */}
        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-col md:flex-row md:items-center gap-2">
            <h2 className="text-xl font-extrabold text-slate-800">{profile.displayName}</h2>
            <div className="flex items-center gap-1 justify-center md:justify-start">
              <span className="text-xs text-slate-400 font-mono">@{profile.username}</span>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100 font-extrabold uppercase">
                Learner Verified
              </span>
            </div>
          </div>
          <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-xl mx-auto md:mx-0">
            {profile.bio}
          </p>

          {/* Social Counts */}
          <div className="flex items-center gap-6 justify-center md:justify-start text-xs text-slate-500 font-bold border-t border-slate-100 pt-3">
            <span className="flex items-center gap-1">
              <span className="text-slate-800">{profile.followers}</span> Followers
            </span>
            <span className="flex items-center gap-1">
              <span className="text-slate-800">{profile.following}</span> Following
            </span>
            <span className="flex items-center gap-1">
              <span className="text-slate-800">{profile.postsCount}</span> Posts
            </span>
            <span className="flex items-center gap-1 text-orange-600 font-extrabold bg-orange-50 px-2 py-0.5 rounded border border-orange-100">
              <Flame className="h-3.5 w-3.5" />
              <span>{profile.studyStreak} Day Streak</span>
            </span>
          </div>
        </div>

        {/* Edit Button */}
        {!isEditing ? (
          <button
            onClick={() => {
              setEditedProfile(profile);
              setIsEditing(true);
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Edit3 className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="px-3.5 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Save className="h-4 w-4" />
              <span>Save</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Form & Privacy Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Settings Tabs */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab("info")}
            className={`flex items-center gap-3 p-3.5 rounded-2xl text-left border text-xs font-bold transition-all ${activeTab === "info" ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100" : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"}`}
          >
            <User className="h-4 w-4" />
            <span>Personal Information</span>
          </button>
          
          <button
            onClick={() => setActiveTab("privacy")}
            className={`flex items-center gap-3 p-3.5 rounded-2xl text-left border text-xs font-bold transition-all ${activeTab === "privacy" ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100" : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"}`}
          >
            <Shield className="h-4 w-4" />
            <span>Privacy & Customization</span>
          </button>

          <button
            onClick={() => setActiveTab("badges")}
            className={`flex items-center gap-3 p-3.5 rounded-2xl text-left border text-xs font-bold transition-all ${activeTab === "badges" ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-100" : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"}`}
          >
            <Award className="h-4 w-4" />
            <span>Badges & Achievements</span>
          </button>
        </div>

        {/* Right Settings Pane */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          
          {/* 1. PERSONAL INFO TAB */}
          {activeTab === "info" && (
            <div className="space-y-5">
              <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-3">Personal Details</h3>
              
              {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select Avatar presets */}
                  <div className="col-span-full space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Select Avatar Badge</label>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_AVATARS.map(av => (
                        <button
                          key={av}
                          onClick={() => setEditedProfile({ ...editedProfile, avatar: av })}
                          className={`h-10 w-10 text-xl flex items-center justify-center rounded-full border-2 transition-all ${editedProfile.avatar === av ? "border-indigo-600 bg-indigo-50 scale-110 shadow-sm" : "border-slate-200 hover:border-slate-400 bg-white"}`}
                        >
                          {av}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Display Name</label>
                    <input
                      type="text"
                      value={editedProfile.displayName}
                      onChange={(e) => setEditedProfile({ ...editedProfile, displayName: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Username</label>
                    <input
                      type="text"
                      value={editedProfile.username}
                      onChange={(e) => setEditedProfile({ ...editedProfile, username: e.target.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 50) })}
                      maxLength={50}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Gender</label>
                    <select
                      value={editedProfile.gender}
                      onChange={(e) => setEditedProfile({ ...editedProfile, gender: e.target.value as any })}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-bold"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Grade / Class</label>
                    <input
                      type="text"
                      value={editedProfile.grade}
                      onChange={(e) => setEditedProfile({ ...editedProfile, grade: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Institution (Optional)</label>
                    <input
                      type="text"
                      value={editedProfile.institution}
                      onChange={(e) => setEditedProfile({ ...editedProfile, institution: e.target.value })}
                      placeholder="e.g. KV School, IIT, St. Xavier's"
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Preferred Study Language</label>
                    <input
                      type="text"
                      value={editedProfile.preferredLanguage}
                      onChange={(e) => setEditedProfile({ ...editedProfile, preferredLanguage: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                    />
                  </div>

                  <div className="col-span-full space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Bio / Description</label>
                    <textarea
                      value={editedProfile.bio}
                      onChange={(e) => setEditedProfile({ ...editedProfile, bio: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium h-20 resize-none"
                    />
                  </div>

                  {/* Interests editing */}
                  <div className="col-span-full space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Interests & Topics</label>
                    <div className="flex flex-wrap gap-1.5">
                      {editedProfile.interests.map(int => (
                        <span key={int} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full font-bold border border-indigo-100 flex items-center gap-1">
                          <span>{int}</span>
                          <button type="button" onClick={() => removeInterest(int)} className="text-indigo-400 hover:text-indigo-700">✕</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add interest (e.g. Biology, Chemistry)"
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addInterest())}
                      />
                      <button type="button" onClick={addInterest} className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-xs font-bold text-white">Add</button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Display Name</span>
                    <span className="font-extrabold text-slate-700">{profile.displayName}</span>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Username</span>
                    <span className="font-mono text-slate-700">@{profile.username}</span>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Institution</span>
                    <span className="font-bold text-slate-700">{profile.institution || "Not specified"}</span>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Class Level</span>
                    <span className="font-bold text-slate-700">{profile.grade}</span>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Study Language</span>
                    <span className="font-bold text-slate-700">{profile.preferredLanguage}</span>
                  </div>
                  <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Gender Category</span>
                    <span className="font-bold text-slate-700">{profile.gender}</span>
                  </div>
                  <div className="col-span-full space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">Interests & Topics</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {profile.interests.map(item => (
                        <span key={item} className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-bold border border-indigo-100">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. PRIVACY TAB */}
          {activeTab === "privacy" && (
            <div className="space-y-5">
              <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-3">Safety & Privacy Settings</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Private Student Profile</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Only approved followers can view your study logs and saved revision cards.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isEditing ? editedProfile.privacy.isPrivateAccount : profile.privacy.isPrivateAccount}
                    onChange={(e) => {
                      if (!isEditing) return;
                      setEditedProfile({
                        ...editedProfile,
                        privacy: { ...editedProfile.privacy, isPrivateAccount: e.target.checked }
                      });
                    }}
                    disabled={!isEditing}
                    className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Show Streak in Feed</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Let recommended creators and peers see your active daily learning streak.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isEditing ? editedProfile.privacy.showStreakPublicly : profile.privacy.showStreakPublicly}
                    onChange={(e) => {
                      if (!isEditing) return;
                      setEditedProfile({
                        ...editedProfile,
                        privacy: { ...editedProfile.privacy, showStreakPublicly: e.target.checked }
                      });
                    }}
                    disabled={!isEditing}
                    className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Allow Direct Study Messages</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Enable teachers and peer groups to message you with doubts or invitations.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isEditing ? editedProfile.privacy.allowDirectMessages : profile.privacy.allowDirectMessages}
                    onChange={(e) => {
                      if (!isEditing) return;
                      setEditedProfile({
                        ...editedProfile,
                        privacy: { ...editedProfile.privacy, allowDirectMessages: e.target.checked }
                      });
                    }}
                    disabled={!isEditing}
                    className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
                  />
                </div>
              </div>

              {!isEditing && (
                <p className="text-[10px] text-indigo-500 font-bold bg-indigo-50 p-3 rounded-xl border border-indigo-100 flex items-center gap-2">
                  <ShieldCheckIcon />
                  Click "Edit Profile" at the top-right to adjust these security and visibility parameters.
                </p>
              )}
            </div>
          )}

          {/* 3. BADGES & ACHIEVEMENTS TAB */}
          {activeTab === "badges" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-3">Earned Community Badges</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  {profile.badges.map(badge => (
                    <div key={badge} className="bg-gradient-to-br from-indigo-50 to-indigo-100/40 p-4 rounded-2xl text-center border border-indigo-200/60 flex flex-col items-center justify-center space-y-2">
                      <span className="text-2xl">{badge.split(" ")[0]}</span>
                      <span className="text-[10px] font-extrabold text-slate-700 leading-tight block">
                        {badge.split(" ").slice(1).join(" ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800 border-b border-slate-100 pb-3">Academic Achievements Log</h3>
                <ul className="mt-4 space-y-2">
                  {profile.achievements.map((ach, index) => (
                    <li key={index} className="bg-slate-50 border border-slate-100 p-3 rounded-xl text-xs text-slate-600 font-bold flex items-center gap-2.5">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 shrink-0 animate-ping-slow" />
                      <span>{ach}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}

function ShieldCheckIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}
