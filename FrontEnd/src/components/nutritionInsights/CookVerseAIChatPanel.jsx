import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Maximize2,
  RotateCcw,
  Send,
  Paperclip,
  Mic,
  BarChart2,
  Leaf,
  ChefHat,
  Calendar,
  Check,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

const SUGGESTED_PROMPTS = [
  { id: "p-1", text: "Am I hitting my protein goal?", icon: BarChart2 },
  { id: "p-2", text: "How can I increase my fibre intake?", icon: Leaf },
  { id: "p-3", text: "Suggest a high-protein meal for dinner.", icon: ChefHat },
  { id: "p-4", text: "How was my diet this week?", icon: Calendar },
];

export default function CookVerseAIChatPanel({ onExpandChat }) {
  const { isDark } = useTheme();
  const { user } = useAuth();

  const userName = user?.name ? user.name.split(" ")[0] : "Anshuman";

  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isTyping) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text,
      time: "Just now",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setIsTyping(true);

    // Realistic demonstration response matching CookVerse nutrition analytics
    setTimeout(() => {
      let aiResponseText = `Based on your recent 7-day intake, your average daily calories are **1,850 kcal** against your 2,000 kcal target. Your macronutrient ratio is balanced at 27% protein, 34% carbs, and 31% healthy fats!`;

      if (text.toLowerCase().includes("protein")) {
        aiResponseText = `Yes! You achieved **109g of protein** today (84% of your 130g goal), which is a 12% improvement over last week. Excellent job maintaining lean muscle repair!`;
      } else if (text.toLowerCase().includes("fibre") || text.toLowerCase().includes("fiber")) {
        aiResponseText = `Your current daily fibre average is **12g** against the recommended 25-30g. I suggest adding a cup of raspberries to breakfast, half an avocado at lunch, and chia seeds to your afternoon yogurt.`;
      } else if (text.toLowerCase().includes("dinner") || text.toLowerCase().includes("meal")) {
        aiResponseText = `I recommend the **Baked Salmon with Steamed Asparagus & Quinoa** from your saved recipe library! It delivers 42g of protein, 26g of heart-healthy omega-3 fats, and only 560 kcal.`;
      } else if (text.toLowerCase().includes("week")) {
        aiResponseText = `You tracked **6 out of 7 days** this week with an overall Food Quality score of **82/100 (Good)**. Your calorie deficit stayed consistent within ±5%!`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: aiResponseText,
          time: "Just now",
        },
      ]);
      setIsTyping(false);
    }, 600);
  };

  const handleReset = () => {
    setMessages([]);
    toast.info("Conversation refreshed.");
  };

  return (
    <aside
      aria-label="CookVerse AI Chat Assistant"
      className={`relative w-full rounded-3xl sm:rounded-[28px] border transition-all duration-300 shadow-xl flex flex-col justify-between overflow-hidden h-[760px] lg:h-[820px] ${
        isDark
          ? "bg-[#18130E] border-white/10 shadow-black/40"
          : "bg-white border-[#EFE6D9] shadow-orange-950/5"
      }`}
    >
      {/* ── Chat Header ── */}
      <div
        className={`p-4 sm:p-5 border-b flex items-center justify-between shrink-0 relative overflow-hidden ${
          isDark
            ? "border-white/8 bg-gradient-to-r from-[#201710] to-[#18130E]"
            : "border-[#EFE6D9] bg-gradient-to-r from-[#FFF5EC] to-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF922E] to-[#FF7A00] flex items-center justify-center text-white shadow-md shadow-orange-500/25 shrink-0">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2
                className={`text-sm sm:text-base font-extrabold tracking-tight ${
                  isDark ? "text-[#FFF8EF]" : "text-stone-900"
                }`}
              >
                CookVerse AI
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className={`text-[11px] ${isDark ? "text-stone-400" : "text-stone-500"}`}>
              Your personal nutrition & diet assistant
            </p>
          </div>
        </div>

        {/* Top Right Tool Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isDark
                ? "bg-white/5 hover:bg-white/10 border-white/10 text-stone-300"
                : "bg-white hover:bg-stone-50 border-stone-200 text-stone-600 shadow-2xs"
            }`}
            title="Start new conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onExpandChat}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isDark
                ? "bg-white/5 hover:bg-white/10 border-white/10 text-stone-300"
                : "bg-white hover:bg-stone-50 border-stone-200 text-stone-600 shadow-2xs"
            }`}
            title="Expand chat modal"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── Scrollable Chat Messages Area ── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar"
      >
        {/* Assistant Welcome Card with Robot Chef Avatar */}
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-[#FF922E]/40 shrink-0 bg-orange-950/20">
            <img
              src="/assets/settings/chef_profile_avatar.png"
              alt="CookVerse Robot Chef"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = "/dashboard/hero_robot_chef_clean.png";
              }}
            />
          </div>

          <div
            className={`p-4 rounded-2xl rounded-tl-xs border text-xs leading-relaxed space-y-3 max-w-[92%] shadow-sm ${
              isDark
                ? "bg-[#201913] border-white/10 text-stone-200"
                : "bg-stone-50 border-stone-200 text-stone-800"
            }`}
          >
            <p className="font-bold text-[13px] text-[#FF922E]">
              Hey {userName}! 👋
            </p>
            <p>
              I&apos;ve analyzed your recent nutrition data (this week), and I&apos;m here to help you with:
            </p>
            <div className="space-y-1.5 pl-1 text-[11.5px]">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span>Your diet and nutrition insights</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span>Meal and recipe suggestions</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span>Goal progress and improvements</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span>Answers based on your meal history</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span>Personalized health tips</span>
              </div>
            </div>
            <p className="font-medium pt-1">What would you like to know?</p>
          </div>
        </div>

        {/* Dynamic messages */}
        {messages.map((m) => {
          const isAi = m.sender === "ai";
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${
                isAi ? "justify-start" : "justify-end"
              }`}
            >
              {isAi && (
                <div className="w-7 h-7 rounded-full overflow-hidden border border-[#FF922E]/40 shrink-0 mt-0.5">
                  <img
                    src="/assets/settings/chef_profile_avatar.png"
                    alt="Chef"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/dashboard/hero_robot_chef_clean.png";
                    }}
                  />
                </div>
              )}

              <div
                className={`p-3.5 rounded-2xl text-xs max-w-[85%] leading-relaxed ${
                  isAi
                    ? isDark
                      ? "bg-[#201913] border border-white/10 text-stone-200 rounded-tl-xs"
                      : "bg-stone-50 border border-stone-200 text-stone-800 rounded-tl-xs"
                    : "bg-[#FF922E] text-white font-medium rounded-tr-xs shadow-md shadow-orange-500/20"
                }`}
              >
                {m.text}
              </div>

              {!isAi && (
                <div className="w-7 h-7 rounded-full bg-[#FF922E]/20 flex items-center justify-center text-[#FF922E] shrink-0 mt-0.5">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-stone-400 pl-10">
            <Sparkles className="w-3.5 h-3.5 text-[#FF922E] animate-spin" />
            <span>CookVerse AI is analyzing your nutrition...</span>
          </div>
        )}

        {/* Suggested Question Chips */}
        {messages.length === 0 && (
          <div className="space-y-2 pt-2">
            {SUGGESTED_PROMPTS.map((prompt) => {
              const Icon = prompt.icon;
              return (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => handleSend(prompt.text)}
                  className={`w-full p-2.5 sm:p-3 rounded-2xl border text-left text-xs font-semibold flex items-center gap-2.5 transition-all cursor-pointer group ${
                    isDark
                      ? "bg-[#201913]/60 hover:bg-[#201913] border-white/8 hover:border-[#FF922E]/40 text-stone-300 hover:text-white"
                      : "bg-stone-50 hover:bg-orange-50/50 border-stone-200 hover:border-[#FF922E]/40 text-stone-700 hover:text-stone-900"
                  }`}
                >
                  <div className="w-6 h-6 rounded-lg bg-[#FF922E]/15 flex items-center justify-center text-[#FF922E] shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate">{prompt.text}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Sticky Chat Input Area ── */}
      <div
        className={`p-3 sm:p-4 border-t shrink-0 ${
          isDark ? "border-white/8 bg-[#18130E]" : "border-[#EFE6D9] bg-white"
        }`}
      >
        <div
          className={`flex items-center gap-2 p-1.5 pl-3 rounded-2xl border transition-colors ${
            isDark
              ? "bg-[#140F0A] border-white/10 focus-within:border-[#FF922E]"
              : "bg-stone-50 border-stone-200 focus-within:border-[#FF922E]"
          }`}
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask anything about your nutrition..."
            className={`w-full bg-transparent outline-none text-xs sm:text-sm py-1.5 ${
              isDark ? "text-white placeholder:text-stone-500" : "text-stone-900 placeholder:text-stone-400"
            }`}
          />

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!inputMessage.trim() || isTyping}
            className="w-8 h-8 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bottom Tools (Attachment & Mic) */}
        <div className="flex items-center justify-between pt-2 px-1 text-stone-400">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toast.info("Food label photo attachment ready in CookVerse 2.0!")}
              className="p-1 rounded-lg hover:text-stone-200 transition-colors cursor-pointer"
              title="Attach meal photo or label"
            >
              <Paperclip className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toast.info("Voice nutrition logger ready in CookVerse 2.0!")}
              className="p-1 rounded-lg hover:text-stone-200 transition-colors cursor-pointer"
              title="Voice input"
            >
              <Mic className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="text-[10px] text-stone-500">
            CookVerse AI Nutrition Intelligence
          </span>
        </div>
      </div>
    </aside>
  );
}
