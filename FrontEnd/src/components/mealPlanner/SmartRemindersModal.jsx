import React, { useState } from "react";
import { X, Bell, Clock, Check } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

export default function SmartRemindersModal({ isOpen, onClose }) {
  const { isDark } = useTheme();

  const [reminders, setReminders] = useState([
    {
      id: "r-1",
      title: "Sunday Meal Prep Reminder",
      desc: "Get an alert on Sunday evening to batch wash veggies and cook grains.",
      time: "06:00 PM",
      enabled: true,
    },
    {
      id: "r-2",
      title: "Daily Breakfast Prep",
      desc: "Reminder 30 minutes before breakfast to thaw or soak chia seeds.",
      time: "07:30 AM",
      enabled: true,
    },
    {
      id: "r-3",
      title: "Dinner Defrost Alert",
      desc: "Afternoon notification to thaw salmon or poultry for evening dinner.",
      time: "03:00 PM",
      enabled: false,
    },
  ]);

  if (!isOpen) return null;

  const toggleReminder = (id) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleSave = () => {
    toast.success("Smart meal prep reminders updated! ⏰", {
      duration: 3000,
    });
    onClose();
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
            <div className="w-8 h-8 rounded-xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E]">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Smart Reminders</h3>
              <p className="text-xs text-stone-400">Meal preparation and grocery prompts</p>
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

        <div className="space-y-3 my-2">
          {reminders.map((r) => (
            <div
              key={r.id}
              onClick={() => toggleReminder(r.id)}
              className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                r.enabled
                  ? isDark
                    ? "bg-[#201913] border-[#FF922E]/30"
                    : "bg-orange-50/50 border-[#FF922E]/30"
                  : isDark
                  ? "bg-white/2 border-white/5 opacity-60"
                  : "bg-stone-50 border-stone-200 opacity-60"
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-bold truncate">{r.title}</h4>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-stone-500/10 font-semibold flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-[#FF922E]" /> {r.time}
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 leading-relaxed">{r.desc}</p>
              </div>

              {/* Toggle */}
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                  r.enabled
                    ? "bg-[#FF922E] border-[#FF922E] text-white"
                    : "border-stone-400"
                }`}
              >
                {r.enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            Save Reminders
          </button>
        </div>
      </div>
    </div>
  );
}
