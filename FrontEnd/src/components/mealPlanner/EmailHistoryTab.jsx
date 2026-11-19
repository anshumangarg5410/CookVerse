import React from "react";
import { Mail, CheckCircle2, RotateCcw, ExternalLink, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

export default function EmailHistoryTab({ emailHistory, onResendEmail }) {
  const { isDark } = useTheme();

  const handleResend = (entry) => {
    onResendEmail?.(entry);
    toast.success(`Resending "${entry.planTitle}" to ${entry.recipient}... 📨`, {
      description: "Email dispatched successfully.",
      duration: 3500,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2
            className={`text-lg sm:text-xl font-bold tracking-tight ${
              isDark ? "text-[#FFF8EF]" : "text-stone-900"
            }`}
          >
            Email Delivery History
          </h2>
          <p className={`text-xs sm:text-sm mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
            Track dispatched weekly meal plans, recipe booklets, and grocery lists.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {emailHistory.map((item) => (
          <div
            key={item.id}
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
              isDark
                ? "bg-[#18130E] border-white/10 hover:border-white/20"
                : "bg-white border-[#EFE6D9] shadow-xs hover:border-stone-300"
            }`}
          >
            {/* Left: Email Details */}
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981] shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
              </div>

              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4
                    className={`text-sm font-bold truncate ${
                      isDark ? "text-stone-100" : "text-stone-900"
                    }`}
                  >
                    {item.planTitle}
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                    {item.status}
                  </span>
                </div>

                <p className={`text-xs flex items-center gap-2 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                  <span>Sent to: <strong className="font-semibold text-stone-300 dark:text-stone-200">{item.recipient}</strong></span>
                  <span>•</span>
                  <span>{item.sentAt}</span>
                </p>

                {/* Badges of included elements */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.included?.map((inc, idx) => (
                    <span
                      key={idx}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        isDark ? "bg-white/5 text-stone-300" : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {inc}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Resend CTA */}
            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
              <button
                type="button"
                onClick={() => handleResend(item)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  isDark
                    ? "bg-white/5 hover:bg-white/10 text-stone-200 border-white/10"
                    : "bg-white hover:bg-stone-50 text-stone-700 border-stone-200"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>Resend</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
