import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Lock,
  Mail,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Check,
  Loader2,
  FileText,
  Send,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { changeUserPassword, deleteUserAccount } from "../../services/authService";

/* ── Modal Backdrop Shell ── */
function ModalShell({ isOpen, onClose, title, children }) {
  const { isDark } = useTheme();
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-7 shadow-2xl z-10 border max-h-[90vh] overflow-y-auto ${
            isDark
              ? "bg-[#181614] border-white/10 text-white"
              : "bg-white border-[#EFE6D9] text-[#2D2119]"
          }`}
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
            <h3 className="text-base sm:text-lg font-bold">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                isDark ? "hover:bg-white/10 text-white/70" : "hover:bg-slate-100 text-slate-500"
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {children}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

/* 1. Change Password Modal */
export function ChangePasswordModal({ isOpen, onClose }) {
  const { isDark } = useTheme();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", isError: false });

    if (newPassword.length < 6) {
      setMessage({ text: "New password must be at least 6 characters.", isError: true });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ text: "Passwords do not match.", isError: true });
      return;
    }

    setLoading(true);
    try {
      const res = await changeUserPassword({ currentPassword, newPassword });
      if (res.success) {
        setMessage({ text: "Password changed successfully!", isError: false });
        setTimeout(() => {
          onClose();
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setMessage({ text: "", isError: false });
        }, 1500);
      } else {
        setMessage({ text: res.message || "Failed to update password.", isError: true });
      }
    } catch {
      setMessage({ text: "Network error updating password.", isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="Change Password">
      <form onSubmit={handleSubmit} className="space-y-4">
        {message.text && (
          <div
            className={`p-3 rounded-xl text-xs font-medium border ${
              message.isError
                ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
            }`}
          >
            {message.text}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none ${
              isDark ? "bg-[#24211E] border-white/10" : "bg-slate-50 border-slate-200"
            }`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">New Password (min 6 chars)</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none ${
              isDark ? "bg-[#24211E] border-white/10" : "bg-slate-50 border-slate-200"
            }`}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">Confirm New Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none ${
              isDark ? "bg-[#24211E] border-white/10" : "bg-slate-50 border-slate-200"
            }`}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold opacity-70 hover:opacity-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FF9828] hover:bg-orange-600 text-white shadow-md cursor-pointer flex items-center gap-1.5"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Update Password
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 2. Manage Email Modal */
export function ManageEmailModal({ isOpen, onClose }) {
  const { user } = useAuth();
  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="Manage Email Address">
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-2">
          <p className="font-semibold text-amber-500">Primary Registered Email</p>
          <p className="font-mono text-sm">{user?.email || "anshumangarg5410@gmail.com"}</p>
          <p className="opacity-80">
            Status: <span className="text-emerald-500 font-bold">Verified & Active</span>
          </p>
        </div>
        <p className="text-xs opacity-75 leading-relaxed">
          For account security, changing your primary email requires re-verifying both old and new email addresses. Please contact CookVerse Support if you need to transfer your account.
        </p>
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FF9828] text-white"
          >
            Done
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 3. Two-Factor Authentication Modal */
export function TwoFactorModal({ isOpen, onClose }) {
  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="Two-Factor Authentication (2FA)">
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs space-y-1.5">
          <div className="flex items-center gap-2 text-blue-500 font-bold">
            <ShieldCheck className="w-4 h-4" /> Two-Factor Authentication Status
          </div>
          <p className="opacity-80">Current Status: <span className="font-bold">Not Enabled</span></p>
        </div>
        <p className="text-xs opacity-75 leading-relaxed">
          Two-factor authentication adds an extra layer of protection by requiring a verification code from Google Authenticator or SMS whenever you log in from a new device.
        </p>
        <p className="text-xs opacity-60 italic">
          TOTP Authenticator integration is scheduled for the upcoming security rollout.
        </p>
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FF9828] text-white"
          >
            Understood
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 4. Delete Account Confirmation Modal */
export function DeleteAccountModal({ isOpen, onClose }) {
  const { logout } = useAuth();
  const [confirmText, setConfirmText] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    if (confirmText !== "DELETE") {
      setError("Please type DELETE to confirm.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await deleteUserAccount(password);
      if (res.success) {
        await logout();
        window.location.href = "/";
      } else {
        setError(res.message || "Failed to delete account.");
      }
    } catch {
      setError("Network error deleting account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="Delete CookVerse Account">
      <div className="space-y-4">
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Warning:</strong> Account deletion is permanent. All saved recipes, weekly meal plans, and nutritional history will be deleted immediately and cannot be recovered.
          </p>
        </div>

        {error && <div className="text-xs text-rose-500 font-medium">{error}</div>}

        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">
            Type <span className="text-rose-500 font-bold">DELETE</span> to confirm
          </label>
          <input
            type="text"
            placeholder="DELETE"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl text-xs border border-rose-500/30 outline-none bg-rose-500/5"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1 opacity-80">
            Confirm Password
          </label>
          <input
            type="password"
            placeholder="Account Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl text-xs border border-slate-300 dark:border-white/10 outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold opacity-70"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading || confirmText !== "DELETE"}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white shadow-md flex items-center gap-1.5"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Permanently Delete Account
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 5. Policy & Help Modal */
export function InfoModal({ isOpen, onClose, title, content }) {
  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-3 text-xs leading-relaxed opacity-85">
        <p>{content}</p>
        <div className="flex justify-end pt-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FF9828] text-white"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
