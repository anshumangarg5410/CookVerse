import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, Trash2, Loader2, Check, AlertCircle, Camera, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { uploadUserAvatar, deleteUserAvatar } from "../../services/authService";
import { getUserAvatar } from "../../utils/avatar";

export default function AvatarUploadModal({ isOpen, onClose, selectedFile, previewUrl, onClearFile }) {
  const { isDark } = useTheme();
  const { user, updateUser } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const currentAvatar = getUserAvatar(user?.avatar || user?.avatarUrl, isDark);
  const hasCustomAvatar = Boolean(
    user?.avatar?.url ||
    (typeof user?.avatarUrl === "string" && !user.avatarUrl.includes("demoProfielPic"))
  );

  const handleConfirmUpload = async () => {
    if (!selectedFile) return;

    // Validate size (5MB limit)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image file size exceeds the 5MB limit. Please choose a smaller photo.");
      return;
    }

    setIsUploading(true);
    setErrorMsg("");

    try {
      const res = await uploadUserAvatar(selectedFile);
      if (res.success && res.user) {
        updateUser({
          avatar: res.user.avatar,
          avatarUrl: res.user.avatarUrl || res.user.avatar?.url,
        });
        toast.success("Profile picture updated successfully!");
        onClose();
      } else {
        setErrorMsg(res.message || "Failed to upload image. Please try again.");
        toast.error(res.message || "Failed to upload image.");
      }
    } catch (err) {
      setErrorMsg(err.message || "A network error occurred while uploading.");
      toast.error(err.message || "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    setIsDeleting(true);
    setErrorMsg("");

    try {
      const res = await deleteUserAvatar();
      if (res.success && res.user) {
        updateUser({
          avatar: res.user.avatar,
          avatarUrl: res.user.avatarUrl || "",
        });
        toast.success("Profile picture removed. Default avatar restored.");
        onClose();
      } else {
        setErrorMsg(res.message || "Failed to remove profile picture.");
        toast.error(res.message || "Failed to remove picture.");
      }
    } catch (err) {
      setErrorMsg(err.message || "A network error occurred.");
      toast.error(err.message || "Removal failed.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className={`w-full max-w-md rounded-3xl border shadow-2xl p-6 sm:p-7 overflow-hidden ${
            isDark
              ? "bg-[#181512] border-white/10 text-white"
              : "bg-white border-stone-200 text-stone-900"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-black/[0.08] dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#FF922E]/20 text-[#FF922E] flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </div>
              <h3 className="text-base sm:text-lg font-bold">Profile Picture</h3>
            </div>
            <button
              onClick={onClose}
              disabled={isUploading || isDeleting}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-stone-400 hover:text-stone-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content Preview */}
          <div className="flex flex-col items-center py-6">
            <div className="relative mb-4">
              <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-[#FF922E] via-[#E65100] to-[#FF922E]/40 shadow-xl flex items-center justify-center">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#100E0C] flex items-center justify-center">
                  <img
                    src={previewUrl || currentAvatar}
                    alt="Avatar preview"
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      e.currentTarget.src = "/demoProfielPicDark.png";
                    }}
                  />
                </div>
              </div>

              {isUploading && (
                <div className="absolute inset-0 rounded-full bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-7 h-7 text-[#FF922E] animate-spin mb-1" />
                  <span className="text-[11px] font-medium">Uploading...</span>
                </div>
              )}
            </div>

            {selectedFile ? (
              <div className="text-center">
                <p className="text-sm font-semibold truncate max-w-[260px]">{selectedFile.name}</p>
                <p className="text-xs text-stone-400 mt-0.5">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to upload
                </p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-xs text-stone-400">
                  Supported formats: JPEG, PNG, WebP (Max 5MB)
                </p>
              </div>
            )}

            {errorMsg && (
              <div className="w-full mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5 pt-3 border-t border-black/[0.08] dark:border-white/[0.08]">
            {selectedFile ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClearFile}
                  disabled={isUploading}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    isDark
                      ? "border-white/10 hover:bg-white/5 text-stone-300"
                      : "border-stone-200 hover:bg-stone-50 text-stone-700"
                  }`}
                >
                  Choose Different
                </button>
                <button
                  type="button"
                  onClick={handleConfirmUpload}
                  disabled={isUploading}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-[#FF922E] hover:bg-orange-600 text-black shadow-lg shadow-orange-500/25 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm & Save</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                {hasCustomAvatar && (
                  <button
                    type="button"
                    onClick={handleDeleteAvatar}
                    disabled={isDeleting}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {isDeleting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Remove Picture</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    isDark
                      ? "border-white/10 hover:bg-white/5 text-stone-300"
                      : "border-stone-200 hover:bg-stone-50 text-stone-700"
                  }`}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
