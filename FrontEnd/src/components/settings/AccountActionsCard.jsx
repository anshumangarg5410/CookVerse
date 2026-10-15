import React, { useState } from "react";
import { Settings, Lock, Mail, ShieldCheck, ChevronRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function AccountActionsCard({
  onChangePassword,
  onManageEmail,
  onTwoFactor,
}) {
  const { isDark } = useTheme();

  const actions = [
    {
      id: "password",
      title: "Change Password",
      desc: "Update your password",
      icon: Lock,
      onClick: onChangePassword,
    },
    {
      id: "email",
      title: "Manage Email",
      desc: "Update your email address",
      icon: Mail,
      onClick: onManageEmail,
    },
    {
      id: "2fa",
      title: "Two-Factor Authentication",
      desc: "Add an extra layer of security",
      icon: ShieldCheck,
      onClick: onTwoFactor,
    },
  ];

  return (
    <div
      className={`w-full h-full flex flex-col justify-between rounded-3xl p-5 sm:p-7 border transition-all duration-300 shadow-sm ${
        isDark
          ? "bg-[#1B1917]/95 border-white/[0.08] text-[#F8EFE3]"
          : "bg-[#FFFCF6]/95 border-[#EFE6D9] text-[#2D2119]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 mb-3 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
            isDark ? "bg-[#FF9828]/15 text-[#FF9828]" : "bg-[#FCECDA] text-[#C96A20]"
          }`}
        >
          <Settings className="w-4 h-4" />
        </div>
        <h2 className="text-base sm:text-lg font-bold">Account Actions</h2>
      </div>

      {/* Action Rows */}
      <div className="space-y-2.5">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer text-left group ${
                isDark
                  ? "bg-[#24211E]/70 hover:bg-[#2A2623] border-white/[0.06] hover:border-white/[0.12]"
                  : "bg-white hover:bg-slate-50/80 border-[#EFE6D9] shadow-sm hover:border-[#E2D4C0]"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isDark
                      ? "bg-white/[0.08] text-[#FF9828] group-hover:bg-[#FF9828]/20"
                      : "bg-[#FCECDA]/70 text-[#C96A20] group-hover:bg-[#FCECDA]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold tracking-tight">{act.title}</h3>
                  <p
                    className={`text-[11px] sm:text-xs ${
                      isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
                    }`}
                  >
                    {act.desc}
                  </p>
                </div>
              </div>

              <ChevronRight
                className={`w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all ${
                  isDark ? "text-white" : "text-[#2D2119]"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
