"use client";

import { useState, useEffect } from "react";
import {
  Check,
  Loader2,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  Ban,
  Search,
  UserX,
  PhoneOff,
  Lock,
} from "lucide-react";
import {
  getPrivacySettings,
  updatePrivacySettings,
  blockUserById,
  unblockUserById,
  getAllUsers,
} from "../../services/userService";
import { getInitials } from "../../lib/utils";

const DEFAULT_PRIVACY = {
  readReceipts: true,
  lastSeen: "Everyone",
  profilePhoto: "Everyone",
  about: "Everyone",
  groups: "Everyone",
  defaultTimer: "Off",
  silenceUnknownCallers: false,
  appLockEnabled: false,
};

export default function PrivacySettingsPanel() {
  const [subView, setSubView] = useState("overview"); // 'overview' | 'blocked'
  const [privacy, setPrivacy] = useState(DEFAULT_PRIVACY);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const flash = (type, text) => {
    setFeedback({ type, text });
    if (type === "success") {
      setTimeout(() => setFeedback({ type: "", text: "" }), 2500);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await getPrivacySettings();
        if (active) {
          if (res?.privacy) setPrivacy({ ...DEFAULT_PRIVACY, ...res.privacy });
          setBlockedUsers(res?.blockedUsers || []);
        }
      } catch (err) {
        if (active) {
          flash("error", err.response?.data?.message || "Failed to load privacy settings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdate = async (key, value, label = "Privacy setting saved") => {
    const prev = privacy;
    setPrivacy((p) => ({ ...p, [key]: value }));
    setSavingKey(key);
    try {
      const res = await updatePrivacySettings({ [key]: value });
      if (res?.privacy) {
        setPrivacy({ ...DEFAULT_PRIVACY, ...res.privacy });
      }
      if (key === "readReceipts" && typeof window !== "undefined") {
        localStorage.setItem("pc_read_receipts", String(value));
      }
      flash("success", label);
    } catch (err) {
      setPrivacy(prev);
      flash("error", err.response?.data?.message || "Failed to update setting.");
    } finally {
      setSavingKey("");
    }
  };

  const handleOpenBlocked = async () => {
    setSubView("blocked");
    setFeedback({ type: "", text: "" });
    try {
      const res = await getAllUsers();
      setAllUsers(res?.users || []);
    } catch {
      setAllUsers([]);
    }
  };

  const handleBlock = async (targetUser) => {
    setSavingKey(targetUser._id);
    try {
      const res = await blockUserById(targetUser._id);
      setBlockedUsers(res.blockedUsers || []);
      flash("success", res.message || `Blocked ${targetUser.name}`);
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to block user.");
    } finally {
      setSavingKey("");
    }
  };

  const handleUnblock = async (userId) => {
    setSavingKey(userId);
    try {
      const res = await unblockUserById(userId);
      setBlockedUsers(res.blockedUsers || []);
      flash("success", res.message || "Contact unblocked.");
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to unblock user.");
    } finally {
      setSavingKey("");
    }
  };

  const renderFeedback = () => {
    if (!feedback.text) return null;
    const isErr = feedback.type === "error";
    return (
      <div
        className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 border ${
          isErr
            ? "bg-[#A0121E]/25 border-[#D9232E]/50 text-red-200"
            : "bg-emerald-950/50 border-emerald-500/40 text-emerald-200"
        }`}
      >
        {isErr ? (
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-[#ef4444]" />
        ) : (
          <Check className="w-4 h-4 flex-shrink-0 text-emerald-400" />
        )}
        <span>{feedback.text}</span>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-[#D9232E] gap-2">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-xs text-slate-400">Loading privacy settings...</span>
      </div>
    );
  }

  // SUB-VIEW: Blocked Contacts Manager
  if (subView === "blocked") {
    const blockedIds = new Set(blockedUsers.map((u) => (u._id || u.id)?.toString()));
    const availableToBlock = allUsers.filter((u) => {
      const id = (u._id || u.id)?.toString();
      if (blockedIds.has(id)) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        u.name?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-5 w-full max-w-full md:max-w-lg animate-in">
        <button
          type="button"
          onClick={() => {
            setSubView("overview");
            setSearchQuery("");
            setFeedback({ type: "", text: "" });
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444] hover:text-red-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Privacy</span>
        </button>

        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">
            Blocked contacts ({blockedUsers.length})
          </h3>
          <p className="text-xs text-[#8696a0] mt-0.5">
            Blocked contacts cannot message or call you.
          </p>
        </div>

        {renderFeedback()}

        {/* Currently Blocked List */}
        {blockedUsers.length === 0 ? (
          <div className="p-5 rounded-xl bg-[#0d1d31] border border-[#172b45] text-center text-xs text-slate-400">
            <UserX className="w-7 h-7 mx-auto mb-2 text-slate-500" />
            No blocked contacts yet.
          </div>
        ) : (
          <div className="p-2 rounded-xl bg-[#0d1d31] border border-[#172b45] divide-y divide-[#172b45]">
            {blockedUsers.map((u) => {
              const uid = (u._id || u.id)?.toString();
              return (
                <div key={uid} className="flex items-center justify-between gap-3 p-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 overflow-hidden">
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                      ) : (
                        getInitials(u.name || u.username || "User")
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">{u.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">@{u.username}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={savingKey === uid}
                    onClick={() => handleUnblock(uid)}
                    className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/16 text-white text-[11px] font-medium cursor-pointer disabled:opacity-50"
                  >
                    {savingKey === uid ? "..." : "Unblock"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Search & Add Contact to Block List */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Add contact to block list
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contacts to block..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#081422] border border-[#172b45] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D9232E]"
            />
          </div>

          <div className="max-h-48 overflow-y-auto rounded-xl bg-[#0d1d31] border border-[#172b45] divide-y divide-[#172b45]">
            {availableToBlock.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No contacts available to block.
              </div>
            ) : (
              availableToBlock.slice(0, 15).map((u) => (
                <div key={u._id} className="flex items-center justify-between gap-3 p-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 overflow-hidden">
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                      ) : (
                        getInitials(u.name || u.username || "User")
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">{u.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">@{u.username}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={savingKey === u._id}
                    onClick={() => handleBlock(u)}
                    className="px-3 py-1 rounded-full bg-[#3b0d14]/80 hover:bg-[#D9232E] border border-[#D9232E]/40 text-red-200 hover:text-white text-[11px] font-medium cursor-pointer transition-colors disabled:opacity-50"
                  >
                    {savingKey === u._id ? "..." : "Block"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // OVERVIEW: Full interactive DB-backed Privacy settings
  return (
    <div className="space-y-5 w-full max-w-full md:max-w-lg">
      <div>
        <h3 className="text-base sm:text-lg font-semibold text-white">Privacy</h3>
        <p className="text-xs text-[#8696a0] mt-0.5">
          Control visibility, read receipts, calls, and blocked contacts
        </p>
      </div>

      {renderFeedback()}

      <div className="space-y-3">
        {/* Read receipts */}
        <label className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:border-white/20 flex items-center justify-between gap-3 cursor-pointer transition-colors">
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-medium text-white">
              Read receipts (Blue ticks)
            </div>
            <div className="text-[11px] text-[#8696a0] mt-0.5">
              If turned off, read receipts won&apos;t be sent or received for 1:1 chats.
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(privacy.readReceipts)}
            disabled={savingKey === "readReceipts"}
            onChange={(e) =>
              handleUpdate(
                "readReceipts",
                e.target.checked,
                e.target.checked ? "Read receipts enabled" : "Read receipts turned off"
              )
            }
            className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0 cursor-pointer"
          />
        </label>

        {/* Last seen & online */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-medium text-white">Last seen &amp; online</div>
            <div className="text-[11px] text-[#8696a0] mt-0.5">
              Control who can see your online presence
            </div>
          </div>
          <select
            value={privacy.lastSeen}
            disabled={savingKey === "lastSeen"}
            onChange={(e) => handleUpdate("lastSeen", e.target.value, "Last seen privacy saved")}
            className="bg-[#081422] border border-[#172b45] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#D9232E] flex-shrink-0 cursor-pointer"
          >
            <option value="Everyone">Everyone</option>
            <option value="My contacts">My contacts</option>
            <option value="Nobody">Nobody</option>
          </select>
        </div>

        {/* Profile photo visibility */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-medium text-white">Profile photo</div>
            <div className="text-[11px] text-[#8696a0] mt-0.5">
              Who can view your profile picture
            </div>
          </div>
          <select
            value={privacy.profilePhoto}
            disabled={savingKey === "profilePhoto"}
            onChange={(e) =>
              handleUpdate("profilePhoto", e.target.value, "Profile photo privacy saved")
            }
            className="bg-[#081422] border border-[#172b45] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#D9232E] flex-shrink-0 cursor-pointer"
          >
            <option value="Everyone">Everyone</option>
            <option value="My contacts">My contacts</option>
            <option value="Nobody">Nobody</option>
          </select>
        </div>

        {/* About visibility */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-medium text-white">About</div>
            <div className="text-[11px] text-[#8696a0] mt-0.5">
              Who can see your About status text
            </div>
          </div>
          <select
            value={privacy.about}
            disabled={savingKey === "about"}
            onChange={(e) => handleUpdate("about", e.target.value, "About privacy saved")}
            className="bg-[#081422] border border-[#172b45] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#D9232E] flex-shrink-0 cursor-pointer"
          >
            <option value="Everyone">Everyone</option>
            <option value="My contacts">My contacts</option>
            <option value="Nobody">Nobody</option>
          </select>
        </div>

        {/* Groups invite control */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-medium text-white">Groups</div>
            <div className="text-[11px] text-[#8696a0] mt-0.5">
              Who can add you to group chats
            </div>
          </div>
          <select
            value={privacy.groups}
            disabled={savingKey === "groups"}
            onChange={(e) => handleUpdate("groups", e.target.value, "Group privacy saved")}
            className="bg-[#081422] border border-[#172b45] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#D9232E] flex-shrink-0 cursor-pointer"
          >
            <option value="Everyone">Everyone</option>
            <option value="My contacts">My contacts</option>
          </select>
        </div>

        {/* Default message timer */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-medium text-white">Default message timer</div>
            <div className="text-[11px] text-[#8696a0] mt-0.5">
              Start new chats with auto-clearing timer
            </div>
          </div>
          <select
            value={privacy.defaultTimer}
            disabled={savingKey === "defaultTimer"}
            onChange={(e) =>
              handleUpdate("defaultTimer", e.target.value, "Default timer updated")
            }
            className="bg-[#081422] border border-[#172b45] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#D9232E] flex-shrink-0 cursor-pointer"
          >
            <option value="Off">Off</option>
            <option value="24 hours">24 hours</option>
            <option value="7 days">7 days</option>
            <option value="90 days">90 days</option>
          </select>
        </div>

        {/* Silence unknown callers */}
        <label className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:border-white/20 flex items-center justify-between gap-3 cursor-pointer transition-colors">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <PhoneOff className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-white">Silence unknown callers</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                Mute ringtone for calls from numbers not in your contacts
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(privacy.silenceUnknownCallers)}
            disabled={savingKey === "silenceUnknownCallers"}
            onChange={(e) =>
              handleUpdate(
                "silenceUnknownCallers",
                e.target.checked,
                e.target.checked ? "Unknown callers silenced" : "Unknown callers allowed"
              )
            }
            className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0 cursor-pointer"
          />
        </label>

        {/* App lock */}
        <label className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:border-white/20 flex items-center justify-between gap-3 cursor-pointer transition-colors">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Lock className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-white">App lock</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                Require unlock confirmation when opening PulseChat
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(privacy.appLockEnabled)}
            disabled={savingKey === "appLockEnabled"}
            onChange={(e) =>
              handleUpdate(
                "appLockEnabled",
                e.target.checked,
                e.target.checked ? "App lock enabled" : "App lock disabled"
              )
            }
            className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0 cursor-pointer"
          />
        </label>

        {/* Blocked contacts manager */}
        <button
          type="button"
          onClick={handleOpenBlocked}
          className="w-full text-left p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:bg-[#172b45] hover:border-[#D9232E]/50 flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Ban className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-white">Blocked contacts</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                {blockedUsers.length === 0
                  ? "No contacts blocked"
                  : `${blockedUsers.length} contact${blockedUsers.length === 1 ? "" : "s"} blocked`}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
        </button>
      </div>
    </div>
  );
}
