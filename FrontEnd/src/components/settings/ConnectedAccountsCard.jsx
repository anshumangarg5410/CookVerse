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
      desc: "Sync your account",
      icon: FaGoogle,
      iconColor: "text-red-500",
    },
    {
      id: "apple",
      name: "Apple",
      desc: "Sign in with Apple",
      icon: FaApple,
      iconColor: isDark ? "text-white" : "text-black",
    },
    {
      id: "fitbit",
      name: "Fitbit",
      desc: "Sync fitness data",
      icon: SiFitbit,
      iconColor: "text-cyan-400",
    },
    {
      id: "samsung",
      name: "Samsung Health",
      desc: "Sync fitness data",
      icon: SiSamsung,
      iconColor: "text-blue-400",
    },
  ];

  const handleConnect = (accountName) => {
    setNotice(
      `${accountName} OAuth linking is scheduled for the upcoming health sync release.`
    );
    setTimeout(() => setNotice(""), 3500);
  };

  return (
    <div
      id="connected"
      className={`relative w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between overflow-hidden ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      <div>
        {/* ── Header with 3D Chain Link Sticker ── */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06] relative">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                isDark
                  ? "bg-[#132338] text-[#38BDF8] border-[#38BDF8]/25"
                  : "bg-sky-50 text-sky-600 border-sky-200"
              }`}
            >
              <Link2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Connected Accounts</h2>
              <p
                className={`text-xs ${
                  isDark ? "text-stone-400" : "text-stone-500"
                }`}
              >
                Link your accounts for a better experience.
              </p>
            </div>
          </div>

          {/* Top-Right Decorative Chain Link Illustration */}
          <div className="hidden sm:block absolute -top-1.5 right-0 pointer-events-none select-none">
            <img
              src="/assets/settings/chain_link_badge.png"
              alt="Connected Links"
              className="w-14 h-12 object-contain drop-shadow-md"
              onError={(e) => {
                e.currentTarget.src = "/assets/settings/sticker_8.png";
              }}
            />
          </div>
        </div>

        {notice && (
          <div className="flex items-center gap-2 p-3 mb-3 rounded-xl bg-[#FF922E]/10 border border-[#FF922E]/25 text-xs text-[#FF922E]">
            <Info className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* ── 4 Provider Rows ── */}
        <div className="space-y-3">
          {accounts.map((acc) => {
            const Icon = acc.icon;
            return (
              <div
                key={acc.id}
                className="flex items-center justify-between py-1"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 ${
                      isDark
                        ? "bg-[#201B16] border-white/10"
                        : "bg-white border-stone-200 shadow-2xs"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${acc.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold tracking-tight">
                      {acc.name}
                    </h3>
                    <p
                      className={`text-[11px] sm:text-xs ${
                        isDark ? "text-stone-400" : "text-stone-500"
                      }`}
                    >
                      {acc.desc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleConnect(acc.name)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isDark
                      ? "bg-[#201B16] hover:bg-[#28221C] border-white/10 text-white hover:border-white/20"
                      : "bg-white hover:bg-stone-50 border-stone-200 text-stone-800 shadow-2xs hover:border-stone-300"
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
