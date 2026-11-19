import React, { useState } from "react";
import { X, Download, FileText, Calendar, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

export default function ExportPlanModal({ isOpen, onClose, dayData, weekLabel = "Nov 17 – Nov 23, 2026" }) {
  const { isDark } = useTheme();
  const [copied, setCopied] = useState(false);
  const [format, setFormat] = useState("pdf"); // "pdf" | "calendar" | "text"

  if (!isOpen) return null;

  const handleCopyTextPlan = () => {
    const textSummary = `CookVerse Weekly Meal Plan (${weekLabel})
-----------------------------------------
Monday: Avocado Toast, Quinoa Bowl, Grilled Chicken Salad
Tuesday: Oat Pancakes, Paneer Stir Fry, Lentil Dal
Wednesday: Rolled Oats, Grilled Chicken & Quinoa, Salmon with Asparagus
Thursday: Scrambled Eggs, Chickpea Salad, Turkey Breast
Friday: Chia Pudding, Salmon Rice Bowl, Tomato Basil Penne
Saturday: Protein Pancakes, Chicken Caesar Wrap, Tofu Stir Fry
Sunday: Feta Omelet, Roasted Squash Bowl, Lentil Stew

Target: 2,000 kcal/day | Balanced Macros`;

    navigator.clipboard.writeText(textSummary);
    setCopied(true);
    toast.success("Meal plan copied to clipboard! 📋");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    toast.success(`Exporting weekly meal plan as ${format.toUpperCase()}... 📥`, {
      description: "Your file download has started.",
      duration: 3500,
    });
    setTimeout(() => {
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl transition-all ${
          isDark
            ? "bg-[#18130E] border-white/15 text-[#FFF8EF]"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Export Meal Plan</h3>
              <p className="text-xs text-stone-400">{weekLabel}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector */}
        <div className="space-y-3 my-2">
          <label className="text-[11px] font-bold uppercase tracking-wider block opacity-75">
            Select Export Format
          </label>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "pdf", label: "PDF Booklet", icon: FileText },
              { id: "calendar", label: "iCal / Google", icon: Calendar },
              { id: "text", label: "Text Summary", icon: Copy },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setFormat(id)}
                className={`p-3 rounded-2xl border text-center flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                  format === id
                    ? "bg-[#FF922E] border-[#FF922E] text-white"
                    : isDark
                    ? "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
                    : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-bold">{label}</span>
              </button>
            ))}
          </div>

          <div
            className={`p-3.5 rounded-2xl border text-xs leading-relaxed mt-3 ${
              isDark ? "bg-[#201913] border-white/8 text-stone-300" : "bg-stone-50 border-stone-200 text-stone-600"
            }`}
          >
            {format === "pdf" && "Generates an attractive printable PDF with high-res photos, macro breakdown, and shopping guide."}
            {format === "calendar" && "Exports an .ics file compatible with Apple Calendar, Google Calendar, and Microsoft Outlook."}
            {format === "text" && "Formats a clean text digest ready to paste into WhatsApp, Notes, or Email."}
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-4 flex items-center justify-between gap-3 border-t border-stone-200/60 dark:border-white/10 mt-4">
          <button
            type="button"
            onClick={handleCopyTextPlan}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border ${
              isDark ? "bg-white/5 border-white/10 text-stone-300" : "bg-stone-100 border-stone-200"
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Digest"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="px-5 py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            Download {format.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
