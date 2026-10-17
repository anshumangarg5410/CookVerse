import React, { useState } from "react";
import {
  Shield,
  Download,
  Trash2,
  FileText,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { exportUserData } from "../../services/authService";

export default function DataPrivacyCard({
  onDeleteAccount,
  onOpenPrivacy,
  onOpenTerms,
}) {
  const { isDark } = useTheme();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await exportUserData();
      if (res.success && res.data) {
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
          JSON.stringify(res.data, null, 2)
        )}`;
        const downloadAnchor = document.createElement("a");
        downloadAnchor.setAttribute("href", jsonString);
        downloadAnchor.setAttribute(
          "download",
          `cookverse_user_data_${Date.now()}.json`
        );
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      }
    } catch (err) {
      console.warn("Export error:", err);
    } finally {
      setDownloading(false);
    }
  };

  const items = [
    {
      id: "download",
      title: "Download My Data",
      desc: "Get a copy of your data",
      icon: Download,
      onClick: handleDownload,
      isAction: true,
    },
    {
      id: "delete",
      title: "Delete Account",
      desc: "Permanently delete your account",
      icon: Trash2,
      onClick: onDeleteAccount,
      isDanger: true,
    },
    {
      id: "privacy",
      title: "Privacy Policy",
      desc: "Read our privacy policy",
      icon: FileText,
      onClick: onOpenPrivacy,
    },
    {
      id: "terms",
      title: "Terms of Service",
      desc: "Read our terms of service",
      icon: FileText,
      onClick: onOpenTerms,
    },
  ];

  return (
    <div
      id="privacy"
      className={`relative w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between overflow-hidden ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      <div>
        {/* ── Header with 3D Document Sticker ── */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06] relative">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-[#2E1815] text-[#FF5B49] border-[#FF5B49]/25"
                  : "bg-rose-50 text-rose-600 border-rose-200"
              }`}
            >
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Data & Privacy</h2>
              <p
                className={`text-xs ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Manage your data and privacy settings.
              </p>
            </div>
          </div>

          {/* Top-Right Decorative Document Illustration */}
          <div className="hidden sm:block absolute -top-1.5 right-0 pointer-events-none select-none">
            <img
              src="/assets/settings/privacy_shield_doc.png"
              alt="Data Privacy"
              className="w-14 h-14 object-contain drop-shadow-md"
              onError={(e) => {
                e.currentTarget.src = "/assets/settings/sticker_7.png";
              }}
            />
          </div>
        </div>

        {/* ── 4 Action Rows ── */}
        <div className="space-y-2.5">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <button
                key={it.id}
                type="button"
                onClick={it.onClick}
                disabled={downloading && it.id === "download"}
                className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all cursor-pointer text-left group border ${
                  it.isDanger
                    ? isDark
                      ? "bg-rose-500/[0.05] hover:bg-rose-500/10 border-rose-500/25 text-rose-300"
                      : "bg-rose-50/70 hover:bg-rose-100/60 border-rose-200 text-rose-700"
                    : isDark
                    ? "bg-[#201B16]/80 hover:bg-[#28221C] border-white/5 hover:border-white/10"
                    : "bg-white hover:bg-stone-50 border-stone-200 shadow-2xs hover:border-stone-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      it.isDanger
                        ? "text-rose-500 bg-rose-500/15"
                        : isDark
                        ? "text-stone-300 bg-white/[0.04]"
                        : "text-stone-600 bg-stone-100"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold tracking-tight">
                      {it.title}
                    </h3>
                    <p
                      className={`text-[11px] sm:text-xs ${
                        it.isDanger
                          ? "text-rose-400/90"
                          : isDark
                          ? "text-stone-400"
                          : "text-stone-500"
                      }`}
                    >
                      {it.desc}
                    </p>
                  </div>
                </div>

                {downloading && it.id === "download" ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#FF922E]" />
                ) : (
                  <ChevronRight
                    className={`w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all ${
                      it.isDanger
                        ? "text-rose-400"
                        : isDark
                        ? "text-white"
                        : "text-stone-900"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
