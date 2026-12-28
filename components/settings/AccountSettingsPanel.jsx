"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  KeyRound,
  FileDown,
  Lock,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Check,
  Loader2,
  AlertTriangle,
  Download,
} from "lucide-react";
import {
  getAccountSecurity,
  updateSecurityNotifications,
  manageTwoStepVerification,
  exportAccountInfo,
  changeAccountPassword,
  deleteMyAccount,
} from "../../services/userService";
import useAuthStore from "../../store/authStore";
import socket from "../../lib/socket";

export default function AccountSettingsPanel({ onClose }) {
  const router = useRouter();
  const clearUser = useAuthStore((state) => state.clearUser);

  // 'overview' | 'security' | 'two-step' | 'export' | 'password' | 'delete'
  const [subView, setSubView] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Live DB-backed account security state
  const [securityNotifications, setSecurityNotifications] = useState(true);
  const [twoStepEnabled, setTwoStepEnabled] = useState(false);
  const [accountMeta, setAccountMeta] = useState(null);

  // Two-step PIN form
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  // Export report state
  const [report, setReport] = useState(null);

  // Change password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Delete account confirmation
  const [deletePassword, setDeletePassword] = useState("");

  const flash = (type, text) => {
    setFeedback({ type, text });
    if (type === "success") {
      setTimeout(() => setFeedback({ type: "", text: "" }), 3500);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await getAccountSecurity();
        if (active && res?.account) {
          setSecurityNotifications(Boolean(res.account.securityNotifications));
          setTwoStepEnabled(Boolean(res.account.twoStepEnabled));
          setAccountMeta(res.account);
        }
      } catch (err) {
        if (active) {
          flash("error", err.response?.data?.message || "Failed to load account settings.");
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

  const goBack = () => {
    setSubView("overview");
    setFeedback({ type: "", text: "" });
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setDeletePassword("");
  };

  const handleToggleSecurityNotifications = async (checked) => {
    const prev = securityNotifications;
    setSecurityNotifications(checked);
    try {
      setBusy(true);
      await updateSecurityNotifications(checked);
      flash(
        "success",
        checked ? "Security notifications turned on." : "Security notifications turned off."
      );
    } catch (err) {
      setSecurityNotifications(prev);
      flash("error", err.response?.data?.message || "Failed to save preference.");
    } finally {
      setBusy(false);
    }
  };

  const handleTwoStepSubmit = async (action) => {
    setFeedback({ type: "", text: "" });
    if (action !== "disable") {
      if (!/^\d{6}$/.test(newPin)) {
        flash("error", "PIN must be exactly 6 digits.");
        return;
      }
      if (newPin !== confirmPin) {
        flash("error", "PINs do not match.");
        return;
      }
    }
    if ((action === "change" || action === "disable") && !/^\d{6}$/.test(currentPin)) {
      flash("error", "Enter your current 6-digit PIN.");
      return;
    }

    try {
      setBusy(true);
      const res = await manageTwoStepVerification({
        action,
        pin: action === "disable" ? undefined : newPin,
        currentPin: action === "enable" ? undefined : currentPin,
      });
      setTwoStepEnabled(Boolean(res.twoStepEnabled));
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      flash("success", res.message || "Two-step verification updated.");
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to update two-step verification.");
    } finally {
      setBusy(false);
    }
  };

  const handleOpenExport = async () => {
    setSubView("export");
    setFeedback({ type: "", text: "" });
    try {
      setBusy(true);
      const res = await exportAccountInfo();
      setReport(res.report || null);
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to load account report.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PulseChat_Account_Report_${report.profile?.username || "user"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash("success", "Account report downloaded.");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    if (!currentPassword || !newPassword) {
      flash("error", "Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      flash("error", "New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      flash("error", "New passwords do not match.");
      return;
    }

    try {
      setBusy(true);
      const res = await changeAccountPassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      flash("success", res.message || "Password updated successfully.");
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to update password.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    if (!deletePassword) {
      flash("error", "Enter your password to permanently delete your account.");
      return;
    }

    try {
      setBusy(true);
      await deleteMyAccount(deletePassword);
      if (typeof window !== "undefined") {
        localStorage.removeItem("chat_token");
      }
      clearUser();
      socket.disconnect();
      onClose?.();
      router.push("/login");
    } catch (err) {
      flash("error", err.response?.data?.message || "Failed to delete account.");
      setBusy(false);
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
        <span className="text-xs text-slate-400">Loading account settings...</span>
      </div>
    );
  }

  // SUB-VIEW: Security Notifications
  if (subView === "security") {
    return (
      <div className="space-y-5 w-full max-w-full md:max-w-lg animate-in">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444] hover:text-red-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Account</span>
        </button>

        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Security notifications</h3>
          <p className="text-xs text-[#8696a0] mt-0.5">
            Get alerted whenever encryption keys or security settings change
          </p>
        </div>

        {renderFeedback()}

        <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#D9232E]/20 border border-[#D9232E]/40 flex items-center justify-center text-[#ef4444]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your PulseChat messages and calls are secured in transit. Turn on security notifications to be notified if a contact&apos;s security code changes on a new device.
          </p>
          <label className="flex items-center justify-between gap-3 pt-3 border-t border-white/10 cursor-pointer">
            <span className="text-xs sm:text-sm font-medium text-white">
              Show security notifications on this account
            </span>
            <input
              type="checkbox"
              checked={securityNotifications}
              disabled={busy}
              onChange={(e) => handleToggleSecurityNotifications(e.target.checked)}
              className="w-4 h-4 accent-[#D9232E] rounded cursor-pointer"
            />
          </label>
        </div>
      </div>
    );
  }

  // SUB-VIEW: Two-Step Verification
  if (subView === "two-step") {
    return (
      <div className="space-y-5 w-full max-w-full md:max-w-lg animate-in">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444] hover:text-red-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Account</span>
        </button>

        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white">Two-step verification</h3>
            <p className="text-xs text-[#8696a0] mt-0.5">
              Protect your account with a 6-digit security PIN (stored hashed in MongoDB)
            </p>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex-shrink-0 ${
              twoStepEnabled
                ? "text-emerald-300 bg-emerald-950/60 border-emerald-500/40"
                : "text-slate-300 bg-white/8 border-white/15"
            }`}
          >
            {twoStepEnabled ? "Enabled" : "Off"}
          </span>
        </div>

        {renderFeedback()}

        <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3.5">
          {twoStepEnabled && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Current 6-digit PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
                placeholder="••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#081422] border border-[#172b45] text-sm text-white tracking-widest focus:outline-none focus:border-[#D9232E]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {twoStepEnabled ? "New 6-digit PIN" : "Create 6-digit PIN"}
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
              placeholder="••••••"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081422] border border-[#172b45] text-sm text-white tracking-widest focus:outline-none focus:border-[#D9232E]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Confirm 6-digit PIN
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
              placeholder="••••••"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081422] border border-[#172b45] text-sm text-white tracking-widest focus:outline-none focus:border-[#D9232E]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleTwoStepSubmit(twoStepEnabled ? "change" : "enable")}
              className="px-5 py-2 rounded-full pc-btn-red text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{twoStepEnabled ? "Change PIN" : "Enable Two-Step Verification"}</span>
            </button>

            {twoStepEnabled && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleTwoStepSubmit("disable")}
                className="px-4 py-2 rounded-full bg-white/8 hover:bg-white/14 border border-white/15 text-red-300 text-xs font-medium disabled:opacity-50 cursor-pointer"
              >
                Disable PIN
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // SUB-VIEW: Request Account Information (Real DB Report + JSON Download)
  if (subView === "export") {
    return (
      <div className="space-y-5 w-full max-w-full md:max-w-lg animate-in">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444] hover:text-red-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Account</span>
        </button>

        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Request account information</h3>
          <p className="text-xs text-[#8696a0] mt-0.5">
            Live verified snapshot of your PulseChat profile, security &amp; activity
          </p>
        </div>

        {renderFeedback()}

        {busy && !report ? (
          <div className="py-10 flex justify-center text-[#D9232E]">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : report ? (
          <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#081422] border border-white/8">
                <div className="text-slate-400 text-[10px] uppercase">Name</div>
                <div className="text-white font-semibold mt-0.5 truncate">{report.profile?.name}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#081422] border border-white/8">
                <div className="text-slate-400 text-[10px] uppercase">Username</div>
                <div className="text-white font-semibold mt-0.5 truncate">@{report.profile?.username}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#081422] border border-white/8">
                <div className="text-slate-400 text-[10px] uppercase">Conversations</div>
                <div className="text-[#ef4444] font-bold text-base mt-0.5">{report.activitySummary?.totalConversations ?? 0}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#081422] border border-white/8">
                <div className="text-slate-400 text-[10px] uppercase">Messages Sent</div>
                <div className="text-[#ef4444] font-bold text-base mt-0.5">{report.activitySummary?.messagesSent ?? 0}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#081422] border border-white/8 col-span-2">
                <div className="text-slate-400 text-[10px] uppercase">Email</div>
                <div className="text-white font-mono mt-0.5 truncate">{report.profile?.email}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#081422] border border-white/8 col-span-2">
                <div className="text-slate-400 text-[10px] uppercase">Joined</div>
                <div className="text-slate-200 mt-0.5">
                  {report.profile?.joinedAt ? new Date(report.profile.joinedAt).toLocaleString() : "—"}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadReport}
              className="w-full py-2.5 rounded-full pc-btn-red text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Verified Report (.json)</span>
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  // SUB-VIEW: Change Password
  if (subView === "password") {
    return (
      <form onSubmit={handleChangePassword} className="space-y-5 w-full max-w-full md:max-w-lg animate-in">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444] hover:text-red-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Account</span>
        </button>

        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Change password</h3>
          <p className="text-xs text-[#8696a0] mt-0.5">Update your PulseChat login password</p>
        </div>

        {renderFeedback()}

        <div className="p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Current password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081422] border border-[#172b45] text-sm text-white focus:outline-none focus:border-[#D9232E]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">New password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081422] border border-[#172b45] text-sm text-white focus:outline-none focus:border-[#D9232E]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Confirm new password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              minLength={6}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#081422] border border-[#172b45] text-sm text-white focus:outline-none focus:border-[#D9232E]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-full pc-btn-red text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Update Password</span>
          </button>
        </div>
      </form>
    );
  }

  // SUB-VIEW: Delete Account
  if (subView === "delete") {
    return (
      <form onSubmit={handleDeleteAccount} className="space-y-5 w-full max-w-full md:max-w-lg animate-in">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ef4444] hover:text-red-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Account</span>
        </button>

        <div>
          <h3 className="text-base sm:text-lg font-semibold text-red-400">Delete my account</h3>
          <p className="text-xs text-[#8696a0] mt-0.5">
            This permanently deletes your profile, removes you from groups, and deletes your sent messages.
          </p>
        </div>

        {renderFeedback()}

        <div className="p-4 rounded-xl bg-[#3b0d14]/45 border border-[#D9232E]/45 space-y-3.5">
          <div className="text-xs text-red-200 leading-relaxed">
            Deleting <strong>{accountMeta?.email || "your account"}</strong> cannot be undone. Enter your password to confirm:
          </div>
          <input
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#081422] border border-[#D9232E]/50 text-sm text-white focus:outline-none focus:border-[#D9232E]"
            required
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#A0121E] to-[#D9232E] hover:from-[#b81523] hover:to-[#e52e3a] text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Permanently Delete Account</span>
          </button>
        </div>
      </form>
    );
  }

  // OVERVIEW: All clickable real account actions
  return (
    <div className="space-y-5 w-full max-w-full md:max-w-lg">
      <div>
        <h3 className="text-base sm:text-lg font-semibold text-white">Account</h3>
        <p className="text-xs text-[#8696a0] mt-0.5">Security, verification, and personal account data</p>
      </div>

      {renderFeedback()}

      <div className="space-y-3">
        {/* 1. Security notifications (clickable row + real DB toggle) */}
        <div
          onClick={() => setSubView("security")}
          className="p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:border-[#D9232E]/50 flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <ShieldCheck className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-white">Security notifications</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                Show security alerts when end-to-end encryption keys change
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={securityNotifications}
            disabled={busy}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleToggleSecurityNotifications(e.target.checked)}
            className="w-4 h-4 accent-[#D9232E] rounded flex-shrink-0 cursor-pointer"
            aria-label="Toggle security notifications"
          />
        </div>

        {/* 2. Two-step verification (opens real 6-digit PIN setup/change/disable) */}
        <button
          type="button"
          onClick={() => {
            setFeedback({ type: "", text: "" });
            setSubView("two-step");
          }}
          className="w-full text-left p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:bg-[#172b45] hover:border-[#D9232E]/50 flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <KeyRound className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-white">Two-step verification</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                {twoStepEnabled ? "Enabled with 6-digit security PIN" : "Add an extra 6-digit PIN for security"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                twoStepEnabled
                  ? "text-emerald-300 bg-emerald-950/60 border-emerald-500/35"
                  : "text-[#ef4444] bg-[#3b0d14]/80 border-[#D9232E]/30"
              }`}
            >
              {twoStepEnabled ? "Active" : "Set up"}
            </span>
            <ChevronRight className="w-4 h-4 text-[#8696a0]" />
          </div>
        </button>

        {/* 3. Request account information (opens real DB stats + JSON download) */}
        <button
          type="button"
          onClick={handleOpenExport}
          className="w-full text-left p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:bg-[#172b45] hover:border-[#D9232E]/50 flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <FileDown className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-white">Request account information</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                Download a verified report of your account records
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
        </button>

        {/* 4. Change password */}
        <button
          type="button"
          onClick={() => {
            setFeedback({ type: "", text: "" });
            setSubView("password");
          }}
          className="w-full text-left p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#172b45] hover:bg-[#172b45] hover:border-[#D9232E]/50 flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Lock className="w-4 h-4 text-[#ef4444] flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-white">Change password</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                Update the password used to sign in
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
        </button>

        {/* 5. Delete account */}
        <button
          type="button"
          onClick={() => {
            setFeedback({ type: "", text: "" });
            setSubView("delete");
          }}
          className="w-full text-left p-3.5 sm:p-4 rounded-xl bg-[#0d1d31] border border-[#D9232E]/25 hover:bg-[#3b0d14]/45 hover:border-[#D9232E]/60 flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Trash2 className="w-4 h-4 text-red-400 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs sm:text-sm font-medium text-red-400">Delete my account</div>
              <div className="text-[11px] text-[#8696a0] mt-0.5">
                Permanently remove your account and messages
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-red-400/80 flex-shrink-0" />
        </button>
      </div>
    </div>
  );
}
