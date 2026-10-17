import React from "react";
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
      desc: "Update your account password",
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
      className={`w-full rounded-[26px] p-6 sm:p-7 border transition-all duration-300 shadow-sm flex flex-col justify-between ${
        isDark
          ? "bg-[#181512] border-white/[0.08] text-[#FFF8EF]"
          : "bg-white border-stone-200 text-stone-900 shadow-sm"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 mb-4 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
            isDark
              ? "bg-[#2D2115] text-[#FF922E] border-[#FF922E]/25"
              : "bg-[#FCECDA] text-[#C96A20] border-[#C96A20]/25"
          }`}
        >
          <Settings className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold">Account Actions</h2>
          <p
            className={`text-xs ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            Manage your account security and access.
          </p>
        </div>
      </div>

      {/* Action Rows */}
      <div className="space-y-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer text-left group ${
                isDark
                  ? "bg-[#201B16]/80 hover:bg-[#28221C] border-white/5 hover:border-white/10"
                  : "bg-white hover:bg-stone-50 border-stone-200 shadow-2xs hover:border-stone-300"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isDark
                      ? "bg-[#271E17] text-[#FF922E] border border-white/5 group-hover:bg-[#FF922E]/20"
                      : "bg-[#FCECDA] text-[#C96A20] group-hover:bg-[#FCECDA]/80"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold tracking-tight">
                    {act.title}
                  </h3>
                  <p
                    className={`text-[11px] sm:text-xs ${
                      isDark ? "text-stone-400" : "text-stone-500"
                    }`}
                  >
                    {act.desc}
                  </p>
                </div>
              </div>

              <ChevronRight
                className={`w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all ${
                  isDark ? "text-white" : "text-stone-900"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
