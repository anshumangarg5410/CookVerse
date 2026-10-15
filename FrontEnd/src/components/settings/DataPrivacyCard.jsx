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
        downloadAnchor.setAttribute("download", `cookverse_user_data_${Date.now()}.json`);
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
      className={`w-full h-full flex flex-col justify-between rounded-3xl p-5 sm:p-7 border transition-all duration-300 shadow-sm ${
        isDark
          ? "bg-[#1B1917]/95 border-white/[0.08] text-[#F8EFE3]"
          : "bg-[#FFFCF6]/95 border-[#EFE6D9] text-[#2D2119]"
      }`}
    >
      {/* ── Header ── */}
      <div className="flex items-center gap-3 pb-4 mb-3 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
            isDark ? "bg-[#FF9828]/15 text-[#FF9828]" : "bg-[#FCECDA] text-[#C96A20]"
          }`}
        >
          <Shield className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold">Data & Privacy</h2>
          <p
            className={`text-xs ${
              isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
            }`}
          >
            Manage your data and privacy settings.
          </p>
        </div>
      </div>

      {/* ── Rows ── */}
      <div className="space-y-2">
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
                    ? "bg-rose-500/5 hover:bg-rose-500/10 border-rose-500/20 text-rose-300"
                    : "bg-rose-50/50 hover:bg-rose-50 border-rose-200 text-rose-700"
                  : isDark
                  ? "bg-[#24211E]/70 hover:bg-[#2A2623] border-white/[0.06]"
                  : "bg-white hover:bg-slate-50 border-[#EFE6D9] shadow-sm"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                    it.isDanger
                      ? "text-rose-500 bg-rose-500/10"
                      : isDark
                      ? "text-white/70 bg-white/[0.08]"
                      : "text-[#7C6E65] bg-black/[0.04]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold tracking-tight">{it.title}</h3>
                  <p
                    className={`text-[11px] sm:text-xs ${
                      it.isDanger
                        ? "text-rose-500/80"
                        : isDark
                        ? "text-[#A89E94]"
                        : "text-[#7C6E65]"
                    }`}
                  >
                    {it.desc}
                  </p>
                </div>
              </div>

              {downloading && it.id === "download" ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#FF9828]" />
              ) : (
                <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
