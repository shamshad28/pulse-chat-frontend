"use client";

import { useState, useEffect } from "react";
import {
  X,
  User,
  Settings as SettingsIcon,
  Shield,
  MessageSquare,
  Bell,
  Lock,
  Keyboard,
  HelpCircle,
  LogOut,
  Camera,
  Check,
  Edit2,
  ChevronRight,
  ChevronLeft,
  Moon,
  Sun,
  Monitor,
  Volume2,
  VolumeX,
  Globe,
  Wifi,
  Trash2,
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import { useTranslation } from "../../store/languageStore";
import useChatSettingsStore from "../../store/chatSettingsStore";
import AccountSettingsPanel from "../settings/AccountSettingsPanel";
import PrivacySettingsPanel from "../settings/PrivacySettingsPanel";
import HelpSettingsPanel from "../settings/HelpSettingsPanel";
import { getAvatarColor, getInitials } from "../../lib/utils";

export default function WhatsAppSettingsModal({ isOpen, onClose, onLogout }) {
  const currentUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const { t, language, setLanguage, languages } = useTranslation();
  const theme = useChatSettingsStore((state) => state.theme);
  const wallpaper = useChatSettingsStore((state) => state.wallpaper);
  const enterIsSend = useChatSettingsStore((state) => state.enterIsSend);
  const mediaAutoDownload = useChatSettingsStore((state) => state.mediaAutoDownload);
  const setTheme = useChatSettingsStore((state) => state.setTheme);
  const setWallpaper = useChatSettingsStore((state) => state.setWallpaper);
  const setEnterIsSend = useChatSettingsStore((state) => state.setEnterIsSend);
  const toggleAutoDownload = useChatSettingsStore((state) => state.toggleAutoDownload);
  const [langNotice, setLangNotice] = useState("");
  const [chatNotice, setChatNotice] = useState("");

  const [activeTab, setActiveTab] = useState("general"); // 'general' | 'account' | 'chats' | 'notifications' | 'privacy' | 'shortcuts' | 'help'
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  // Editable Profile States
  const [name, setName] = useState(currentUser?.name || "Khan shamshad");
  const [about, setAbout] = useState(currentUser?.about || "Hey there! I am using PulseChat.");
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingAbout, setIsEditingAbout] = useState(false);

  const [readReceipts, setReadReceipts] = useState(true);
  const [securityNotifications, setSecurityNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [previewEnabled, setPreviewEnabled] = useState(true);
  const [reactionNotifications, setReactionNotifications] = useState(true);
  const [lastSeenPrivacy, setLastSeenPrivacy] = useState("Everyone");
  const [disappearingTimer, setDisappearingTimer] = useState("Off");
  const [lowDataMode, setLowDataMode] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);

  const handleClose = () => {
    setMobileDetailOpen(false);
    onClose?.();
  };

  if (!isOpen) return null;

  const flashChatNotice = (msg) => {
    setChatNotice(msg);
    setTimeout(() => setChatNotice(""), 2000);
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    flashChatNotice(`Theme set to ${newTheme}`);
  };

  const handleWallpaperChange = (wp) => {
    setWallpaper(wp);
    flashChatNotice("Chat wallpaper updated");
  };

  const handleSaveProfile = () => {
    if (currentUser) {
      setUser({
        ...currentUser,
        name: name.trim() || currentUser.name,
        about: about.trim() || "Hey there! I am using PulseChat.",
      });
    }
    setIsEditingName(false);
    setIsEditingAbout(false);
  };

  const tabLabels = {
    profile: t("profile"),
    general: t("general"),
    account: t("account"),
    chats: t("chats"),
    notifications: t("notifications"),
    privacy: t("privacy"),
    shortcuts: t("shortcuts"),
    help: t("help"),
  };

  const handleLanguageChange = (e) => {
    const nextLang = e.target.value;
    setLanguage(nextLang);
    setLangNotice(nextLang);
    setTimeout(() => setLangNotice(""), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl h-full sm:h-[88vh] md:h-[85vh] sm:max-h-[680px] rounded-none sm:rounded-2xl bg-[#081422] border-0 sm:border border-[#162940] shadow-2xl flex flex-col md:flex-row overflow-hidden text-[#e9edef] animate-in zoom-in-95 duration-150">
        
        {/* 1. Left Sidebar Menu (Full width on mobile when menu active, fixed width on desktop) */}
        <div
          className={`${
            mobileDetailOpen ? "hidden md:flex" : "flex"
          } w-full md:w-64 md:min-w-[240px] md:max-w-[260px] h-full bg-[#081422] md:border-r border-[#162940] flex-col justify-between flex-shrink-0 overflow-y-auto`}
        >
          <div>
            {/* Header */}
            <div className="p-4 border-b border-[#162940] flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#e9edef]">{t("settings")}</h2>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-full hover:bg-[#0d1d31] text-[#8696a0] hover:text-[#e9edef] transition-colors"
                title="Close settings"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Row in Navigation */}
            <div
              onClick={() => {
                setActiveTab("profile");
                setMobileDetailOpen(true);
              }}
              className={`p-3 mx-2 my-2 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${
                activeTab === "profile"
                  ? "bg-[#0d1d31] text-white"
                  : "hover:bg-[#0d1d31]/70 text-[#d1d7db]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center font-bold text-base text-white">
                  {currentUser?.avatar ? (
                    <img src={currentUser.avatar} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    getInitials(name)
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm truncate text-[#e9edef]">{name}</div>
                  <div className="text-xs text-[#8696a0] truncate mt-0.5">{about}</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8696a0] flex-shrink-0 ml-2 md:hidden" />
            </div>

            {/* Navigation Tabs List */}
            <nav className="px-2 space-y-0.5">
              {[
                { id: "general", label: t("general"), icon: SettingsIcon },
                { id: "account", label: t("account"), icon: Shield },
                { id: "chats", label: t("chats"), icon: MessageSquare },
                { id: "notifications", label: t("notifications"), icon: Bell },
                { id: "privacy", label: t("privacy"), icon: Lock },
                { id: "shortcuts", label: t("shortcuts"), icon: Keyboard },
                { id: "help", label: t("help"), icon: HelpCircle },
              ].map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileDetailOpen(true);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? "bg-[#0d1d31] text-[#D9232E]"
                        : "text-[#aebac1] hover:bg-[#0d1d31]/70 hover:text-[#e9edef]"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <IconComp className={`w-4 h-4 ${isActive ? "text-[#D9232E]" : "text-[#8696a0]"}`} />
                      <span>{tab.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8696a0] md:hidden" />
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Log out button at bottom */}
          <div className="p-3 border-t border-[#162940]">
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t("logout")}</span>
            </button>
          </div>
        </div>

        {/* 2. Right Content Area (Takes 100% width on mobile when detail active, flex-1 on desktop) */}
        <div
          className={`${
            mobileDetailOpen ? "flex" : "hidden md:flex"
          } flex-1 flex-col h-full min-w-0 w-full overflow-y-auto bg-[#081422] p-4 sm:p-6 text-[#d1d7db]`}
        >
          {/* Mobile Back / Title Bar */}
          <div className="md:hidden flex items-center justify-between pb-3 mb-4 border-b border-[#162940] flex-shrink-0">
            <button
              type="button"
              onClick={() => setMobileDetailOpen(false)}
              className="flex items-center gap-1.5 text-xs font-medium text-[#D9232E] hover:text-[#ef4444] -ml-1 py-1 px-2 rounded-lg hover:bg-[#0d1d31] active:scale-95 transition-all"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Settings</span>
            </button>
            <span className="text-sm font-semibold text-white">
              {tabLabels[activeTab] || "Settings"}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#0d1d31] text-[#8696a0] hover:text-white transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Desktop Right Header Close Icon */}
          <div className="hidden md:flex items-center justify-end mb-2 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#0d1d31] text-[#8696a0] hover:text-white transition-colors"
              title="Close settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 1. Profile Tab */}
          {activeTab === "profile" && (
            <div className="w-full max-w-full md:max-w-md mx-auto space-y-6">
              <h3 className="text-base sm:text-lg font-semibold text-white">Profile</h3>

              {/* Avatar section */}
              <div className="flex flex-col items-center">
                <div className="group relative w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-3xl sm:text-4xl font-bold text-white shadow-lg ring-4 ring-[#0d1d31]">
                  {currentUser?.avatar ? (
                    <img src={currentUser.avatar} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    getInitials(name)
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity cursor-pointer">
                    <Camera className="w-6 h-6 mb-1" />
                    <span className="text-[10px] uppercase font-semibold">Change Photo</span>
                  </div>
                </div>
              </div>

              {/* Name Editor */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-2">
                <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider">
                  Your Name
                </label>
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="flex-1 min-w-0 bg-[#081422] border border-[#D9232E] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      className="p-2 rounded-lg bg-[#D9232E] hover:bg-[#A0121E] text-white flex-shrink-0"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white truncate">{name}</span>
                    <button
                      type="button"
                      onClick={() => setIsEditingName(true)}
                      className="p-1.5 rounded-lg text-[#8696a0] hover:text-[#D9232E] hover:bg-[#081422] flex-shrink-0"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <p className="text-[11px] text-[#8696a0]">
                  This is not your username or pin. This name will be visible to your contacts.
                </p>
              </div>

              {/* About Editor */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-2">
                <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider">
                  About
                </label>
                {isEditingAbout ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={about}
                      onChange={(e) => setAbout(e.target.value)}
                      className="flex-1 min-w-0 bg-[#081422] border border-[#D9232E] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      className="p-2 rounded-lg bg-[#D9232E] hover:bg-[#A0121E] text-white flex-shrink-0"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white truncate">{about}</span>
                    <button
                      type="button"
                      onClick={() => setIsEditingAbout(true)}
                      className="p-1.5 rounded-lg text-[#8696a0] hover:text-[#D9232E] hover:bg-[#081422] flex-shrink-0"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Phone / Username */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-1">
                <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider">
                  Username & Phone
                </label>
                <div className="text-sm font-mono text-white truncate">@{currentUser?.username || "user"}</div>
                <div className="text-xs text-[#8696a0]">+91 98765 43210</div>
              </div>
            </div>
          )}

          {/* 2. General Tab - Fully Responsive & Flexible */}
          {activeTab === "general" && (
            <div className="space-y-5 w-full max-w-full md:max-w-lg">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white">{t("general")}</h3>
                <p className="text-xs text-[#8696a0] mt-0.5">{t("generalDesc")}</p>
              </div>

              <div className="space-y-3.5">
                {/* Startup Card */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs sm:text-sm font-semibold text-white">{t("startup")}</h4>
                      <p className="text-[11px] text-[#8696a0] mt-0.5">{t("startupDesc")}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-4 h-4 accent-[#D9232E] rounded"
                      />
                    </label>
                  </div>
                </div>

                {/* Language Card */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#D9232E] flex-shrink-0" />
                      <h4 className="text-xs sm:text-sm font-semibold text-white">{t("language")}</h4>
                    </div>
                    {langNotice && (
                      <span className="text-[11px] font-medium text-[#ef4444] flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        {t("languageUpdated")}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8696a0]">{t("languageDesc")}</p>
                  <select
                    value={language}
                    onChange={handleLanguageChange}
                    aria-label={t("language")}
                    className="w-full bg-[#081422] border border-[#172b45] rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#D9232E] transition-colors cursor-pointer"
                  >
                    {Object.entries(languages).map(([key, meta]) => (
                      <option key={key} value={key} className="bg-[#081422] text-white">
                        {meta.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Typing & Sounds Card */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3">
                  <div className="flex items-center gap-2">
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#D9232E] flex-shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
                    )}
                    <h4 className="text-xs sm:text-sm font-semibold text-white">{t("typingSounds")}</h4>
                  </div>

                  <label className="flex items-center justify-between gap-3 text-xs text-[#d1d7db] cursor-pointer pt-1">
                    <div className="min-w-0 flex-1">
                      <span className="font-medium">{t("outgoingAudio")}</span>
                      <p className="text-[11px] text-[#8696a0]">{t("outgoingAudioDesc")}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={soundEnabled}
                      onChange={(e) => setSoundEnabled(e.target.checked)}
                      className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0"
                    />
                  </label>
                </div>

                {/* Low Data Mode Card */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs sm:text-sm font-semibold text-white">{t("lowData")}</h4>
                      <p className="text-[11px] text-[#8696a0] mt-0.5">{t("lowDataDesc")}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={lowDataMode}
                      onChange={(e) => setLowDataMode(e.target.checked)}
                      className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0"
                    />
                  </div>
                </div>

                {/* Local Cache Card */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs sm:text-sm font-semibold text-white">{t("localCache")}</h4>
                      <p className="text-[11px] text-[#8696a0] mt-0.5">{t("localCacheDesc")}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCacheCleared(true);
                        setTimeout(() => setCacheCleared(false), 2500);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#172b45] hover:bg-[#1d3452] text-xs font-medium text-[#d1d7db] active:scale-95 transition-all flex-shrink-0"
                    >
                      {cacheCleared ? t("cleared") : t("clearCache")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Account Tab (Full real DB-backed interactive panel) */}
          {activeTab === "account" && (
            <AccountSettingsPanel onClose={handleClose} />
          )}

          {/* 4. Chats Tab (Live Theme, Wallpaper, Enter is Send, Media Auto-Download) */}
          {activeTab === "chats" && (
            <div className="space-y-5 w-full max-w-full md:max-w-lg">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white">{t("chats")}</h3>
                  <p className="text-xs text-[#8696a0] mt-0.5">Theme, wallpapers, and chat composer preferences</p>
                </div>
                {chatNotice && (
                  <span className="text-[11px] font-medium text-[#ef4444] flex items-center gap-1 flex-shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    {chatNotice}
                  </span>
                )}
              </div>

              {/* Theme Selector */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3">
                <h4 className="text-xs sm:text-sm font-semibold text-white">Theme</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "dark", label: "Dark (Default)", icon: Moon },
                    { id: "light", label: "Light", icon: Sun },
                    { id: "system", label: "System Default", icon: Monitor },
                    { id: "amoled", label: "AMOLED Black", icon: Moon },
                  ].map((opt) => {
                    const IconC = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleThemeChange(opt.id)}
                        className={`p-2.5 sm:p-3 rounded-xl border flex items-center justify-between gap-2 text-xs font-medium transition-all cursor-pointer ${
                          theme === opt.id
                            ? "bg-[#3b0d14]/60 border-[#D9232E] text-white"
                            : "bg-[#081422]/60 border-[#172b45] text-[#8696a0] hover:text-white hover:border-white/25"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <IconC className={`w-4 h-4 flex-shrink-0 ${theme === opt.id ? "text-[#ef4444]" : ""}`} />
                          <span className="truncate">{opt.label}</span>
                        </span>
                        {theme === opt.id && <Check className="w-3.5 h-3.5 text-[#ef4444] flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chat Wallpaper Chooser */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3">
                <h4 className="text-xs sm:text-sm font-semibold text-white">Chat Wallpaper</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: "spider-rain", label: "Spider-Man Rain", bg: "bg-[url('/spider-rain-bg.jpg')] bg-cover bg-center" },
                    { id: "doodle-dark", label: "Doodle Dark", bg: "bg-[#0b141a]" },
                    { id: "teal", label: "Forest Teal", bg: "bg-[#054740]" },
                    { id: "navy", label: "Midnight Navy", bg: "bg-[#0b1f3a]" },
                    { id: "charcoal", label: "Charcoal", bg: "bg-[#18181b]" },
                  ].map((wp) => (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => handleWallpaperChange(wp.id)}
                      className={`relative h-14 sm:h-16 rounded-xl border-2 flex flex-col items-center justify-center p-1 text-[10px] font-semibold transition-all overflow-hidden cursor-pointer ${wp.bg} ${
                        wallpaper === wp.id ? "border-[#D9232E] shadow-[0_0_12px_rgba(217,35,46,0.45)]" : "border-white/10 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <span className="absolute inset-0 bg-black/35 pointer-events-none" />
                      {wallpaper === wp.id && <Check className="relative z-10 w-3.5 h-3.5 text-[#ef4444]" />}
                      <span className="relative z-10 text-white mt-0.5 truncate px-1 drop-shadow">{wp.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Enter is Send Toggle */}
              <label className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3 cursor-pointer hover:border-white/20 transition-colors">
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-medium text-white">Enter is Send</div>
                  <div className="text-[11px] text-[#8696a0] mt-0.5">
                    {enterIsSend
                      ? "Press Enter to send, Shift+Enter for new line"
                      : "Press Enter for new line, Ctrl+Enter to send"}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={enterIsSend}
                  onChange={(e) => {
                    setEnterIsSend(e.target.checked);
                    flashChatNotice(e.target.checked ? "Enter sends messages" : "Ctrl+Enter sends messages");
                  }}
                  className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0 cursor-pointer"
                />
              </label>

              {/* Media Auto-Download (Persisted) */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-2.5">
                <h4 className="text-xs sm:text-sm font-semibold text-white">Media auto-download</h4>
                <div className="grid grid-cols-2 gap-2.5 text-xs text-[#d1d7db]">
                  {[
                    { key: "photos", label: "Photos" },
                    { key: "audio", label: "Audio" },
                    { key: "videos", label: "Videos" },
                    { key: "documents", label: "Documents" },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(mediaAutoDownload[item.key])}
                        onChange={() => {
                          toggleAutoDownload(item.key);
                          flashChatNotice("Auto-download saved");
                        }}
                        className="w-4 h-4 accent-[#D9232E] rounded cursor-pointer"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. Notifications Tab */}
          {activeTab === "notifications" && (
            <div className="space-y-5 w-full max-w-full md:max-w-lg">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white">Notifications</h3>
                <p className="text-xs text-[#8696a0] mt-0.5">Alerts, banners, and preview preferences</p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-medium text-white">Message notifications</div>
                    <div className="text-[11px] text-[#8696a0] mt-0.5">
                      Show in-app and system banners for incoming messages
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0"
                  />
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-medium text-white">Show message previews</div>
                    <div className="text-[11px] text-[#8696a0] mt-0.5">
                      Display sender name and message snippet in popups
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={previewEnabled}
                    onChange={(e) => setPreviewEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0"
                  />
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-medium text-white">Reaction notifications</div>
                    <div className="text-[11px] text-[#8696a0] mt-0.5">
                      Notify when contacts react to your sent messages
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={reactionNotifications}
                    onChange={(e) => setReactionNotifications(e.target.checked)}
                    className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 6. Privacy Tab (Full real DB-backed interactive panel) */}
          {activeTab === "privacy" && <PrivacySettingsPanel />}

          {/* 7. Keyboard Shortcuts */}
          {activeTab === "shortcuts" && (
            <div className="space-y-5 w-full max-w-full md:max-w-lg">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white">Keyboard shortcuts</h3>
                <p className="text-xs text-[#8696a0] mt-0.5">Quick navigation hotkeys for desktop power users</p>
              </div>

              <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] divide-y divide-[#172b45]">
                {[
                  { action: "New chat", keys: ["Ctrl", "Alt", "N"] },
                  { action: "Search chats", keys: ["Ctrl", "Alt", "/"] },
                  { action: "Next chat", keys: ["Ctrl", "Alt", "Tab"] },
                  { action: "Previous chat", keys: ["Ctrl", "Alt", "Shift", "Tab"] },
                  { action: "Close chat", keys: ["Escape"] },
                  { action: "Mute conversation", keys: ["Ctrl", "Alt", "Shift", "M"] },
                  { action: "Archive conversation", keys: ["Ctrl", "Alt", "Shift", "E"] },
                  { action: "Open Settings", keys: ["Ctrl", "Alt", ","] },
                ].map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 text-xs gap-2">
                    <span className="text-[#d1d7db] truncate">{s.action}</span>
                    <div className="flex items-center gap-1 font-mono flex-shrink-0">
                      {s.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="px-1.5 sm:px-2 py-0.5 rounded bg-[#081422] border border-[#172b45] text-[10px] text-[#aebac1]"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. Help Tab (Interactive FAQs, Terms, Licenses, Bug Report & Live Status) */}
          {activeTab === "help" && <HelpSettingsPanel />}
        </div>
      </div>
    </div>
  );
}
