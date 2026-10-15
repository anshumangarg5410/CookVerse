import React, { useState } from "react";
import { Link2, Info } from "lucide-react";
import { FaGoogle, FaApple } from "react-icons/fa6";
import { SiFitbit, SiSamsung } from "react-icons/si";
import { useTheme } from "../../context/ThemeContext";

export default function ConnectedAccountsCard() {
  const { isDark } = useTheme();
  const [notice, setNotice] = useState("");

  const accounts = [
    {
      id: "google",
      name: "Google",
      status: "Not connected",
      icon: FaGoogle,
      iconColor: "text-red-500",
    },
    {
      id: "apple",
      name: "Apple",
      status: "Not connected",
      icon: FaApple,
      iconColor: isDark ? "text-white" : "text-black",
    },
    {
      id: "fitbit",
      name: "Fitbit",
      status: "Not connected",
      icon: SiFitbit,
      iconColor: "text-cyan-500",
    },
    {
      id: "samsung",
      name: "Samsung Health",
      status: "Not connected",
      icon: SiSamsung,
      iconColor: "text-blue-500",
    },
  ];

  const handleConnect = (accountName) => {
    setNotice(
      `${accountName} OAuth integration is coming soon in the CookVerse v2 health update.`
    );
    setTimeout(() => setNotice(""), 4000);
  };

  return (
    <div
      id="connected"
      className={`w-full h-full rounded-3xl p-5 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between ${
        isDark
          ? "bg-[#1B1917]/95 border-white/[0.08] text-[#F8EFE3]"
          : "bg-[#FFFCF6]/95 border-[#EFE6D9] text-[#2D2119]"
      }`}
    >
      <div>
        {/* ── Header ── */}
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
          <div
            className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
              isDark ? "bg-[#FF9828]/15 text-[#FF9828]" : "bg-[#FCECDA] text-[#C96A20]"
            }`}
          >
            <Link2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Connected Accounts</h2>
            <p
              className={`text-xs ${
                isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
              }`}
            >
              Link your accounts for a better experience.
            </p>
          </div>
        </div>

        {notice && (
          <div className="flex items-center gap-2 p-3 mb-3 rounded-2xl bg-[#FF9828]/10 border border-[#FF9828]/25 text-xs text-[#FF9828]">
            <Info className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* ── Rows ── */}
        <div className="space-y-3">
          {accounts.map((acc) => {
            const Icon = acc.icon;
            return (
              <div
                key={acc.id}
                className="flex items-center justify-between py-1.5 border-b border-black/[0.04] dark:border-white/[0.04] last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 ${
                      isDark
                        ? "bg-[#24211E] border-white/[0.06]"
                        : "bg-white border-[#EFE6D9] shadow-sm"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${acc.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold">{acc.name}</h3>
                    <p
                      className={`text-[11px] ${
                        isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
                      }`}
                    >
                      {acc.status}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleConnect(acc.name)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isDark
                      ? "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-white"
                      : "bg-white hover:bg-slate-50 border-[#EFE6D9] text-[#2D2119] shadow-sm hover:border-[#D6CAB8]"
                  }`}
                >
                  Connect
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
