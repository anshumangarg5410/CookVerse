import React, { useState, useEffect, useRef } from "react";
import { User, Camera, Edit2, Check, X, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { updateUserProfile } from "../../services/authService";
import { getUserAvatar } from "../../utils/avatar";
import AvatarUploadModal from "./AvatarUploadModal";

export default function ProfileInformationCard() {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    countryCode: "+91",
    phone: user?.phone?.replace("+91 ", "")?.replace("+91", "") || "",
    avatarUrl: user?.avatarUrl || "",
  });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone ? user.phone.replace("+91 ", "").replace("+91", "").trim() : prev.phone,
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
      name: user?.name || "",
      email: user?.email || "",
      countryCode: "+91",
      phone: user?.phone ? user.phone.replace("+91 ", "").replace("+91", "").trim() : "",
      avatarUrl: user?.avatarUrl || "",
    });
    setIsEditing(false);
    setErrorMessage("");
  };

  // Avatar upload modal & file picker state
  const fileInputRef = useRef(null);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState("");

  const handleAvatarFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(file.type.toLowerCase())) {
      toast.error("Invalid image format. Only JPEG, PNG, and WebP are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size exceeds the 5MB limit.");
      return;
    }

    setSelectedAvatarFile(file);
    setAvatarPreviewUrl(URL.createObjectURL(file));
    setIsAvatarModalOpen(true);
    // Reset file input so re-selecting same file triggers onChange
    e.target.value = "";
  };

  const handleAvatarClick = () => {
    // If no file currently pending, open file browser or modal
    fileInputRef.current?.click();
  };

  const currentAvatar = getUserAvatar(user?.avatar || user?.avatarUrl, isDark);

  return (
    <div
      id="account"
      className={`w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      {/* ── Card Header ── */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
              isDark
                ? "bg-[#2D2115] text-[#FF922E] border-[#FF922E]/25"
                : "bg-[#FCECDA] text-[#C96A20] border-[#C96A20]/25"
            }`}
          >
            <User className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Profile Information</h2>
            <p
              className={`text-xs ${
                isDark ? "text-stone-400" : "text-stone-500"
              }`}
            >
              Update your basic information and profile picture.
            </p>
          </div>
        </div>

        {/* Edit / Save Action */}
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
              isDark
                ? "bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-stone-200 hover:text-white"
                : "bg-white hover:bg-stone-50 border-stone-200 text-stone-800 shadow-2xs"
            }`}
          >
            <Edit2 className="w-3.5 h-3.5 text-[#FF922E]" />
            <span>Edit</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                isDark ? "text-stone-400 hover:text-white" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-bold bg-[#FF922E] hover:bg-orange-600 text-black shadow-md shadow-orange-500/20 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Status Messages */}
      {successMessage && (
        <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
          {errorMessage}
        </div>
      )}

      {/* ── Content: Avatar + Form Inputs ── */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-7">
        {/* Profile Avatar with Camera Button */}
        <div className="relative shrink-0">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarFileSelect}
            accept="image/jpeg,image/png,image/webp,image/jpg"
            className="hidden"
          />
          <div
            onClick={handleAvatarClick}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-br from-[#FF922E] via-[#E65100] to-[#FF922E]/40 shadow-lg flex items-center justify-center cursor-pointer group"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#181512] flex items-center justify-center relative">
              <img
                src={currentAvatar}
                alt={formData.name}
                className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  e.currentTarget.src = "/demoProfielPicDark.png";
                }}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[11px] font-bold">
                Change
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAvatarClick}
            className="absolute bottom-0 right-0 p-2 rounded-full bg-black/90 hover:bg-black text-white shadow-lg border border-white/20 transition-transform hover:scale-110 cursor-pointer"
            title="Change Profile Photo"
            aria-label="Change profile photo"
          >
            <Camera className="w-3.5 h-3.5 text-white" />
          </button>
        </div>

        {/* Form Inputs Grid */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div>
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDark ? "text-stone-300" : "text-stone-600"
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
                    ? "bg-[#201B16] border-[#FF922E]/60 text-white focus:ring-2 focus:ring-[#FF922E]/30"
                    : "bg-white border-[#C96A20]/60 text-stone-900 focus:ring-2 focus:ring-[#C96A20]/20"
                  : isDark
                  ? "bg-[#201B16]/80 border-white/10 text-white"
                  : "bg-stone-50 border-stone-200 text-stone-800"
              }`}
            />
          </div>

          {/* Email Address */}
          <div>
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDark ? "text-stone-300" : "text-stone-600"
              }`}
            >
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={formData.email}
              className={`w-full px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium border outline-none cursor-not-allowed ${
                isDark
                  ? "bg-[#201B16]/50 border-white/5 text-stone-400"
                  : "bg-stone-100 border-stone-200 text-stone-500"
              }`}
            />
          </div>

          {/* Phone Number */}
          <div className="sm:col-span-2">
            <label
              className={`block text-xs font-medium mb-1.5 ${
                isDark ? "text-stone-300" : "text-stone-600"
              }`}
            >
              Phone Number
            </label>
            <div className="flex items-center gap-2.5">
              {/* Flag + Country Code Pill */}
              <div
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-2xl border text-xs sm:text-sm font-semibold shrink-0 select-none ${
                  isDark
                    ? "bg-[#201B16] border-white/10 text-white"
                    : "bg-white border-stone-200 text-stone-900 shadow-2xs"
                }`}
              >
                <span className="text-base leading-none">🇮🇳</span>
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
                placeholder="7838063418"
                className={`flex-1 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium border outline-none transition-all ${
                  isEditing
                    ? isDark
                      ? "bg-[#201B16] border-[#FF922E]/60 text-white focus:ring-2 focus:ring-[#FF922E]/30"
                      : "bg-white border-[#C96A20]/60 text-stone-900 focus:ring-2 focus:ring-[#C96A20]/20"
                    : isDark
                    ? "bg-[#201B16]/80 border-white/10 text-white"
                    : "bg-stone-50 border-stone-200 text-stone-800"
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cloudinary Avatar Upload & Management Modal */}
      <AvatarUploadModal
        isOpen={isAvatarModalOpen}
        onClose={() => {
          setIsAvatarModalOpen(false);
          setSelectedAvatarFile(null);
          setAvatarPreviewUrl("");
        }}
        selectedFile={selectedAvatarFile}
        previewUrl={avatarPreviewUrl}
        onClearFile={() => {
          setSelectedAvatarFile(null);
          setAvatarPreviewUrl("");
          fileInputRef.current?.click();
        }}
      />
    </div>
  );
}
