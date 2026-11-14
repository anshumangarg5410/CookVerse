import { useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Settings,
  Heart,
  Calendar,
  ShoppingCart,
  LogOut,
  Sparkles,
  LayoutDashboard,
  UserPlus,
  LogIn,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useTheme } from "../../context/ThemeContext";
import { getUserAvatar } from "../../utils/avatar";

export default function ProfileMenu({
  isOpen,
  onClose,
  placement = "bottom-right",
  className = "",
}) {
  const { user, logout } = useAuth();
  const { openSignUp, openLogin } = useAuthModal();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (event.target.closest && event.target.closest("[data-profile-trigger]")) {
        return;
      }
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate("/");
  };

  const isGuest = Boolean(user?.isGuest);
  const avatarSrc = isGuest ? "/logo/onlylogo.png" : getUserAvatar(user?.avatar || user?.avatarUrl, isDark);
  const userName = isGuest ? "Guest Explorer" : (user?.name || "Chef");
  const userAccountLabel = isGuest ? "Account: Guest Mode" : (user?.email || "chef@cookverse.ai");

  const placementClasses =
    placement === "sidebar-expanded"
      ? "bottom-full mb-2 left-0 right-0 w-full"
      : placement === "sidebar-collapsed"
      ? "left-full ml-3 bottom-0 w-72"
      : "right-0 top-full mt-2 w-72";

  return (
    <div
      ref={menuRef}
      className={`absolute ${placementClasses} ${className} rounded-2xl border p-2 z-50 shadow-2xl transition-all duration-200 ${
        isDark
          ? "bg-[#1E1712] border-white/10 text-[#FFF8EF] shadow-[0_16px_40px_rgba(0,0,0,0.6)]"
          : "bg-white border-[#E7DFD4] text-slate-800 shadow-[0_16px_40px_rgba(40,25,10,0.12)]"
      }`}
      role="menu"
      aria-label="User profile options"
    >
      {/* Header Profile Info */}
      <div
        className={`flex items-center gap-3 p-3 rounded-xl mb-1 border-b ${
          isDark
            ? "bg-[#291F18]/80 border-white/5"
            : "bg-[#FBF8F3] border-stone-200/60"
        }`}
      >
        <div className="relative shrink-0">
          <img
            src={avatarSrc}
            alt={userName}
            className="w-11 h-11 rounded-full object-cover ring-2 ring-[#FF922E]/40 bg-black/10 dark:bg-white/5 p-1"
          />
          <span
            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-[#1E1712] ${
              isGuest ? "bg-[#FF9F43]" : "bg-[#32D583]"
            }`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-bold truncate leading-tight">{userName}</p>
            {isGuest && (
              <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded bg-[#FF9F43]/20 text-[#FF9F43]">
                Demo
              </span>
            )}
          </div>
          <p
            className={`text-xs truncate ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            {userAccountLabel}
          </p>
        </div>
      </div>

      {/* Menu Actions */}
      {isGuest ? (
        /* ── Specific Guest Actions (Requirement 8) ── */
        <div className="space-y-1 py-1">
          <Link
            to="/dashboard"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
              isDark
                ? "hover:bg-white/5 text-stone-200 hover:text-white"
                : "hover:bg-stone-100 text-stone-700 hover:text-stone-900"
            }`}
            role="menuitem"
          >
            <LayoutDashboard className="w-4 h-4 text-[#FF922E]" />
            <span>Explore Demo Features</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onClose();
              openSignUp();
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-colors text-left cursor-pointer ${
              isDark
                ? "bg-[#FF922E]/15 hover:bg-[#FF922E]/25 text-[#FF922E]"
                : "bg-orange-50 hover:bg-orange-100 text-[#E65100]"
            }`}
            role="menuitem"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create an Account</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              openLogin();
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-colors text-left cursor-pointer ${
              isDark
                ? "hover:bg-white/5 text-stone-200 hover:text-white"
                : "hover:bg-stone-100 text-stone-700 hover:text-stone-900"
            }`}
            role="menuitem"
          >
            <LogIn className="w-4 h-4 text-[#32D583]" />
            <span>Sign In</span>
          </button>
        </div>
      ) : (
        /* ── Registered User Actions ── */
        <div className="space-y-1 py-1">
          <Link
            to="/settings"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
              isDark
                ? "hover:bg-white/5 text-stone-200 hover:text-white"
                : "hover:bg-stone-100 text-stone-700 hover:text-stone-900"
            }`}
            role="menuitem"
          >
            <Settings className="w-4 h-4 text-[#FF922E]" />
            <span>Profile & Settings</span>
          </Link>

          <Link
            to="/saved-recipes"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
              isDark
                ? "hover:bg-white/5 text-stone-200 hover:text-white"
                : "hover:bg-stone-100 text-stone-700 hover:text-stone-900"
            }`}
            role="menuitem"
          >
            <Heart className="w-4 h-4 text-[#FF5A52]" />
            <span>Saved Recipes</span>
          </Link>

          <Link
            to="/meal-planner"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
              isDark
                ? "hover:bg-white/5 text-stone-200 hover:text-white"
                : "hover:bg-stone-100 text-stone-700 hover:text-stone-900"
            }`}
            role="menuitem"
          >
            <Calendar className="w-4 h-4 text-[#32D583]" />
            <span>Meal Planner</span>
          </Link>

          <Link
            to="/shopping-list"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
              isDark
                ? "hover:bg-white/5 text-stone-200 hover:text-white"
                : "hover:bg-stone-100 text-stone-700 hover:text-stone-900"
            }`}
            role="menuitem"
          >
            <ShoppingCart className="w-4 h-4 text-[#FFB347]" />
            <span>Shopping List</span>
          </Link>
        </div>
      )}

      {/* Divider */}
      <div
        className={`my-1 h-px ${isDark ? "bg-white/10" : "bg-stone-200"}`}
      />

      {/* Sign Out / Exit Guest Mode */}
      <button
        onClick={handleLogout}
        className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer text-left ${
          isDark
            ? "hover:bg-rose-500/10 text-rose-400 hover:text-rose-300"
            : "hover:bg-rose-50 text-rose-600 hover:text-rose-700"
        }`}
        role="menuitem"
      >
        <LogOut className="w-4 h-4" />
        <span>{isGuest ? "Exit Guest Mode" : "Sign Out"}</span>
      </button>
    </div>
  );
}
