import React, { useState, useEffect } from "react";
import { User, Camera, Edit2, Check, X, Loader2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserProfile } from "../../services/authService";

export default function ProfileInformationCard() {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    name: user?.name || "Anshuman Garg",
    email: user?.email || "anshumangarg5410@gmail.com",
    countryCode: "+91",
    phone: user?.phone?.replace("+91 ", "")?.replace("+91", "") || "7889083418",
    avatarUrl:
      user?.avatarUrl ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
  });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone?.replace("+91 ", "")?.replace("+91", "") || prev.phone,
        avatarUrl: user.avatarUrl || prev.avatarUrl,
      }));
    }
  }, [user]);

  const handleSave = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const fullPhone = `${formData.countryCode} ${formData.phone.trim()}`;
      const res = await updateUserProfile({
        name: formData.name.trim(),
        phone: fullPhone,
        avatarUrl: formData.avatarUrl,
      });

      if (res.success) {
        updateUser(res.user || { name: formData.name, phone: fullPhone });
        setSuccessMessage("Profile updated successfully!");
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.message || "Failed to update profile.");
      }
    } catch {
      setErrorMessage("Network error updating profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "Anshuman Garg",
      email: user?.email || "anshumangarg5410@gmail.com",
      countryCode: "+91",
      phone: user?.phone?.replace("+91 ", "")?.replace("+91", "") || "7889083418",
      avatarUrl:
        user?.avatarUrl ||
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    });
    setIsEditing(false);
    setErrorMessage("");
  };

  const handleAvatarChange = () => {
    const newUrl = prompt(
      "Enter a public image URL for your profile picture:",
      formData.avatarUrl
    );
    if (newUrl && newUrl.trim()) {
      setFormData((prev) => ({ ...prev, avatarUrl: newUrl.trim() }));
      updateUserProfile({ avatarUrl: newUrl.trim() }).then((res) => {
        if (res.success) updateUser({ avatarUrl: newUrl.trim() });
      });
    }
  };

  return (
    <div
      id="account"
      className={`rounded-3xl p-5 sm:p-7 border transition-all duration-300 shadow-sm ${
        isDark
          ? "bg-[#1B1917]/95 border-white/[0.08] text-[#F8EFE3]"
          : "bg-[#FFFCF6]/95 border-[#EFE6D9] text-[#2D2119]"
      }`}
    >
      {/* ── Card Header ── */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
              isDark ? "bg-[#FF9828]/15 text-[#FF9828]" : "bg-[#FCECDA] text-[#C96A20]"
            }`}
          >
            <User className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Profile Information</h2>
            <p
              className={`text-xs ${
                isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
              }`}
            >
              Update your basic information and profile picture.
            </p>
          </div>
        </div>

        {/* Edit / Save Button */}
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              isDark
                ? "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-white"
                : "bg-white hover:bg-slate-50 border-[#EFE6D9] text-[#2D2119] shadow-sm"
            }`}
          >
            <Edit2 className="w-3.5 h-3.5 text-[#FF9828]" />
            <span>Edit</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                isDark ? "text-white/60 hover:text-white" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold bg-[#FF9828] hover:bg-orange-600 text-white shadow-md shadow-orange-500/20 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              Save
            </button>
          </div>
        )}
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
          {errorMessage}
        </div>
      )}

      {/* ── Content: Avatar + Form Inputs ── */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
        {/* Profile Avatar with Camera Overlay */}
        <div className="relative shrink-0">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden ring-4 ring-[#FF9828]/25 p-0.5">
            <img
              src={formData.avatarUrl}
              alt={formData.name}
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <button
            type="button"
            onClick={handleAvatarChange}
            className="absolute bottom-1 right-1 p-2 rounded-full bg-black/80 hover:bg-black text-white shadow-lg border border-white/20 transition-transform hover:scale-110 cursor-pointer"
            title="Change Profile Photo"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        {/* Form Inputs Grid */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div>
            <label
              className={`block text-xs font-semibold mb-1.5 ${
                isDark ? "text-white/80" : "text-[#5C4F45]"
              }`}
            >
              Full Name
            </label>
            <input
              type="text"
              disabled={!isEditing}
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium border outline-none transition-all ${
                isEditing
                  ? isDark
                    ? "bg-[#24211E] border-[#FF9828]/60 text-white focus:ring-2 focus:ring-[#FF9828]/30"
                    : "bg-white border-[#C96A20]/60 text-[#2D2119] focus:ring-2 focus:ring-[#C96A20]/20"
                  : isDark
                  ? "bg-[#24211E]/60 border-white/[0.08] text-white/90"
                  : "bg-[#F7F2EA]/70 border-[#E8DFC8] text-[#2D2119]"
              }`}
            />
          </div>

          {/* Email Address */}
          <div>
            <label
              className={`block text-xs font-semibold mb-1.5 ${
                isDark ? "text-white/80" : "text-[#5C4F45]"
              }`}
            >
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={formData.email}
              className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium border outline-none opacity-70 cursor-not-allowed ${
                isDark
                  ? "bg-[#24211E]/40 border-white/[0.06] text-white/70"
                  : "bg-[#F7F2EA]/50 border-[#E8DFC8] text-[#7C6E65]"
              }`}
            />
          </div>

          {/* Phone Number with Calling Code */}
          <div className="sm:col-span-2">
            <label
              className={`block text-xs font-semibold mb-1.5 ${
                isDark ? "text-white/80" : "text-[#5C4F45]"
              }`}
            >
              Phone Number
            </label>
            <div className="flex items-center gap-2">
              {/* Flag + Country Code Pill */}
              <div
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-2xl border text-xs sm:text-sm font-semibold shrink-0 select-none ${
                  isDark
                    ? "bg-[#24211E] border-white/[0.08] text-white"
                    : "bg-white border-[#EFE6D9] text-[#2D2119]"
                }`}
              >
                <span className="text-base">🇮🇳</span>
                <span>{formData.countryCode}</span>
              </div>

              {/* Phone Input */}
              <input
                type="tel"
                disabled={!isEditing}
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                className={`flex-1 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium border outline-none transition-all ${
                  isEditing
                    ? isDark
                      ? "bg-[#24211E] border-[#FF9828]/60 text-white focus:ring-2 focus:ring-[#FF9828]/30"
                      : "bg-white border-[#C96A20]/60 text-[#2D2119] focus:ring-2 focus:ring-[#C96A20]/20"
                    : isDark
                    ? "bg-[#24211E]/60 border-white/[0.08] text-white/90"
                    : "bg-[#F7F2EA]/70 border-[#E8DFC8] text-[#2D2119]"
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
