import React from "react";
import { X } from "lucide-react";
import AuthBrandingPanel from "./AuthBrandingPanel";

export default function AuthLayout({ children, onClose, isModal = false }) {
  const containerClass = isModal
    ? "relative z-10 w-full max-w-[1080px] rounded-[24px] sm:rounded-[30px] overflow-hidden bg-[#10131A] border border-white/10 my-auto flex flex-col md:flex-row max-h-[92vh] md:min-h-[640px] shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
    : "w-full max-w-[1140px] rounded-[24px] sm:rounded-[32px] overflow-hidden bg-[#10131A] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.6)] flex flex-col md:flex-row min-h-[640px]";

  return (
    <div className={containerClass}>
      {/* Optional Close Button in Modal mode */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-40 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-all cursor-pointer group shadow-lg"
        >
          <X size={17} className="group-hover:rotate-90 transition-transform duration-200" />
        </button>
      )}

      {/* Persistent Left Branding Panel */}
      <AuthBrandingPanel />

      {/* Right Content Panel (Animated Steps or Forms) */}
      <div className="flex-1 p-5 sm:p-7 md:p-8 lg:p-10 flex flex-col justify-between overflow-y-auto no-scrollbar bg-[#0D1017]">
        {children}
      </div>
    </div>
  );
}
