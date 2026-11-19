import React, { useState } from "react";
import {
  Settings,
  Mail,
  User,
  Calendar,
  FileText,
  Check,
  CheckSquare,
  Square,
  Clock,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

export default function PlanSettingsPanel({ settings, onSaveSettings }) {
  const { isDark } = useTheme();

  const [deliveryEnabled, setDeliveryEnabled] = useState(settings?.emailDeliveryEnabled ?? true);
  const [email, setEmail] = useState(settings?.sendToEmail || "anshumangarg@example.com");
  const [frequency, setFrequency] = useState(settings?.frequency || "weekly");
  const [customDays, setCustomDays] = useState(settings?.customDays || ["Mon", "Wed", "Fri"]);
  const [customTime, setCustomTime] = useState(settings?.customTime || "08:00");
  const [contentPrefs, setContentPrefs] = useState(
    settings?.contentPreferences || {
      mealPlanWithRecipes: true,
      nutritionSummary: true,
      groceryList: true,
      prepTipsAndHacks: false,
    }
  );

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const toggleDay = (day) => {
    if (customDays.includes(day)) {
      if (customDays.length === 1) {
        toast.error("Please keep at least one delivery day.");
        return;
      }
      setCustomDays(customDays.filter((d) => d !== day));
    } else {
      setCustomDays([...customDays, day]);
    }
  };

  const toggleContentPref = (key) => {
    setContentPrefs((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = () => {
    // Basic email validation if delivery is enabled
    if (deliveryEnabled) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.trim() || !emailRegex.test(email.trim())) {
        toast.error("Please enter a valid recipient email address.");
        return;
      }
    }

    setIsSaving(true);
    const updated = {
      emailDeliveryEnabled: deliveryEnabled,
      sendToEmail: email.trim(),
      frequency,
      customDays,
      customTime,
      contentPreferences: contentPrefs,
    };

    onSaveSettings(updated);

    setTimeout(() => {
      setIsSaving(false);
      setIsEditingEmail(false);
      toast.success("Plan & email settings saved successfully! 📬", {
        description: deliveryEnabled
          ? `Meal plans will be sent to ${email.trim()} (${frequency}).`
          : "Email delivery turned off.",
        duration: 3500,
      });
    }, 300);
  };

  const DAYS_LIST = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <aside
      aria-label="Plan Settings"
      className={`relative w-full rounded-3xl sm:rounded-[28px] border p-5 sm:p-6 transition-all duration-300 shadow-xl flex flex-col justify-between ${
        isDark
          ? "bg-[#18130E] border-white/10 shadow-black/30"
          : "bg-white border-[#EFE6D9] shadow-orange-950/5"
      }`}
    >
      <div className="space-y-6">
        {/* ── Header ── */}
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E] shrink-0 mt-0.5">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2
              className={`text-base font-bold tracking-tight ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              Plan Settings
            </h2>
            <p className={`text-xs mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
              Customize your meal plan and email delivery.
            </p>
          </div>
        </div>

        {/* ── Section 1: Email Delivery Toggle ── */}
        <div
          className={`p-3.5 rounded-2xl border transition-colors ${
            isDark ? "bg-[#201913] border-white/8" : "bg-[#FFF9F3] border-[#F2E5D5]"
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#FF922E]" />
              <span
                className={`text-xs sm:text-sm font-bold ${
                  isDark ? "text-stone-200" : "text-stone-800"
                }`}
              >
                Email Delivery
              </span>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={deliveryEnabled}
              onClick={() => setDeliveryEnabled(!deliveryEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                deliveryEnabled ? "bg-[#FF922E]" : isDark ? "bg-white/15" : "bg-stone-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  deliveryEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <p
            className={`text-[11px] leading-relaxed mt-2 ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            Get your meal plan, recipes, and grocery list in your inbox.
          </p>
        </div>

        {/* ── Collapsible / Toggable Email Options ── */}
        <div
          className={`space-y-5 transition-opacity duration-200 ${
            deliveryEnabled ? "opacity-100" : "opacity-40 pointer-events-none"
          }`}
        >
          {/* ── Section 2: Send To (Recipient Email) ── */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                className={`flex items-center gap-2 text-xs font-bold ${
                  isDark ? "text-stone-300" : "text-stone-700"
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#FF922E]" />
                <span>Send To</span>
              </label>

              <button
                type="button"
                onClick={() => setIsEditingEmail(!isEditingEmail)}
                className="text-[11px] text-[#FF922E] hover:underline cursor-pointer font-medium"
              >
                {isEditingEmail ? "Done" : "Edit"}
              </button>
            </div>

            <div
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                isDark
                  ? "bg-[#140F0A] border-white/10 text-stone-200"
                  : "bg-white border-[#E5DACB] text-stone-800"
              }`}
            >
              {isEditingEmail ? (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-transparent outline-none text-xs sm:text-sm"
                  autoFocus
                />
              ) : (
                <span className="truncate">{email}</span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0 ml-1 opacity-70" />
            </div>
          </div>

          {/* ── Section 3: Delivery Frequency ── */}
          <div className="space-y-2">
            <label
              className={`flex items-center gap-2 text-xs font-bold ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-[#FF922E]" />
              <span>Frequency</span>
            </label>

            <div className="space-y-2">
              {/* Radio: Weekly */}
              <label
                className={`flex items-center gap-2.5 cursor-pointer text-xs select-none transition-colors ${
                  frequency === "weekly"
                    ? isDark
                      ? "text-white font-semibold"
                      : "text-stone-900 font-semibold"
                    : isDark
                    ? "text-stone-400"
                    : "text-stone-600"
                }`}
              >
                <input
                  type="radio"
                  name="planFrequency"
                  value="weekly"
                  checked={frequency === "weekly"}
                  onChange={() => setFrequency("weekly")}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    frequency === "weekly"
                      ? "border-[#FF922E] bg-[#FF922E]"
                      : isDark
                      ? "border-white/20 bg-white/5"
                      : "border-stone-300 bg-white"
                  }`}
                >
                  {frequency === "weekly" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <span>Weekly</span>
              </label>

              {/* Radio: Daily */}
              <label
                className={`flex items-center gap-2.5 cursor-pointer text-xs select-none transition-colors ${
                  frequency === "daily"
                    ? isDark
                      ? "text-white font-semibold"
                      : "text-stone-900 font-semibold"
                    : isDark
                    ? "text-stone-400"
                    : "text-stone-600"
                }`}
              >
                <input
                  type="radio"
                  name="planFrequency"
                  value="daily"
                  checked={frequency === "daily"}
                  onChange={() => setFrequency("daily")}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    frequency === "daily"
                      ? "border-[#FF922E] bg-[#FF922E]"
                      : isDark
                      ? "border-white/20 bg-white/5"
                      : "border-stone-300 bg-white"
                  }`}
                >
                  {frequency === "daily" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <span>Daily</span>
              </label>

              {/* Radio: Custom */}
              <label
                className={`flex items-center gap-2.5 cursor-pointer text-xs select-none transition-colors ${
                  frequency === "custom"
                    ? isDark
                      ? "text-white font-semibold"
                      : "text-stone-900 font-semibold"
                    : isDark
                    ? "text-stone-400"
                    : "text-stone-600"
                }`}
              >
                <input
                  type="radio"
                  name="planFrequency"
                  value="custom"
                  checked={frequency === "custom"}
                  onChange={() => setFrequency("custom")}
                  className="sr-only"
                />
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    frequency === "custom"
                      ? "border-[#FF922E] bg-[#FF922E]"
                      : isDark
                      ? "border-white/20 bg-white/5"
                      : "border-stone-300 bg-white"
                  }`}
                >
                  {frequency === "custom" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <span>Custom</span>
              </label>

              {/* Custom sub-options: Days & Time */}
              {frequency === "custom" && (
                <div
                  className={`mt-2.5 p-3 rounded-xl border space-y-2.5 ${
                    isDark ? "bg-[#140F0A] border-white/10" : "bg-stone-50 border-[#EFE6D9]"
                  }`}
                >
                  <span className="text-[11px] font-semibold block opacity-80">
                    Preferred Delivery Days:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {DAYS_LIST.map((day) => {
                      const active = customDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border transition-colors cursor-pointer ${
                            active
                              ? "bg-[#FF922E] text-white border-[#FF922E]"
                              : isDark
                              ? "bg-white/5 text-stone-300 border-white/10 hover:bg-white/10"
                              : "bg-white text-stone-600 border-stone-200 hover:bg-stone-100"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-1 flex items-center justify-between text-xs">
                    <span className="opacity-80 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#FF922E]" /> Time:
                    </span>
                    <input
                      type="time"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      className={`px-2 py-1 rounded-lg border text-xs font-bold outline-none ${
                        isDark ? "bg-white/5 border-white/10 text-white" : "bg-white border-stone-200"
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Section 4: Email Content Preferences ── */}
          <div className="space-y-2">
            <label
              className={`flex items-center gap-2 text-xs font-bold ${
                isDark ? "text-stone-300" : "text-stone-700"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-[#FF922E]" />
              <span>Email Content</span>
            </label>

            <div className="space-y-2 pt-0.5">
              {[
                { key: "mealPlanWithRecipes", label: "Meal plan with recipes" },
                { key: "nutritionSummary", label: "Nutrition summary" },
                { key: "groceryList", label: "Grocery list" },
                { key: "prepTipsAndHacks", label: "Preparation tips & hacks" },
              ].map(({ key, label }) => {
                const checked = contentPrefs[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleContentPref(key)}
                    className="flex items-center gap-2.5 text-xs text-left w-full group cursor-pointer"
                  >
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                        checked
                          ? "bg-[#FF922E] border-[#FF922E] text-white"
                          : isDark
                          ? "border-white/20 bg-white/5 group-hover:border-white/40"
                          : "border-stone-300 bg-white group-hover:border-stone-400"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span
                      className={`select-none ${
                        checked
                          ? isDark
                            ? "text-stone-200 font-medium"
                            : "text-stone-800 font-medium"
                          : isDark
                          ? "text-stone-400"
                          : "text-stone-500"
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Section 5: Save Settings Button ── */}
      <div className="pt-6">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] active:scale-[0.98] text-white font-bold text-xs sm:text-sm tracking-wide shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-200 cursor-pointer"
        >
          <Mail className="w-4 h-4 stroke-[2.2]" />
          <span>{isSaving ? "Saving..." : "Save Plan & Email Settings"}</span>
        </button>
      </div>
    </aside>
  );
}
