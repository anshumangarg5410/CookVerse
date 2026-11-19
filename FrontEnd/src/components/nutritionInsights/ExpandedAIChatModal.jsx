import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Minimize2,
  X,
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

export default function ExpandedAIChatModal({ isOpen, onClose }) {
  const { isDark } = useTheme();
  const { user } = useAuth();
  const userName = user?.name ? user.name.split(" ")[0] : "Anshuman";

  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  if (!isOpen) return null;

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

    setTimeout(() => {
      const lower = text.toLowerCase();
      const allPastUserTexts = [...messages, userMsg]
        .filter((m) => m.sender === "user")
        .map((m) => m.text.toLowerCase());

      const talkedAboutProtein = allPastUserTexts.some((t) => t.includes("protein"));
      const talkedAboutFibre = allPastUserTexts.some((t) => t.includes("fibre") || t.includes("fiber"));
      const talkedAboutDinner = allPastUserTexts.some((t) => t.includes("dinner") || t.includes("meal") || t.includes("recipe"));

      let aiResponseText = "";

      if (lower.includes("protein") || (talkedAboutProtein && (lower.includes("more") || lower.includes("how") || lower.includes("reach") || lower.includes("increase")))) {
        if (lower.includes("how") || lower.includes("reach") || lower.includes("increase") || lower.includes("sources")) {
          aiResponseText = `To close that remaining **21g protein gap** today, you could enjoy a bowl of high-protein Greek yogurt (15g), a scoop of whey protein (24g), or 150g grilled cottage cheese / paneer (22g). That easily pushes you to your 130g target!`;
        } else {
          aiResponseText = `You're currently hitting **109g of your 130g protein goal (84%)** today. You are only 21g away from 100%, which is a 12% improvement compared to your previous week.`;
        }
      } else if (lower.includes("fibre") || lower.includes("fiber") || (talkedAboutFibre && (lower.includes("fix") || lower.includes("increase") || lower.includes("fruits")))) {
        aiResponseText = `Your daily fibre intake is currently **12g**, which is below the recommended 25-30g. As we noted, adding a bowl of rolled oats with berries or chia seeds to breakfast will boost you by +8g easily.`;
      } else if (lower.includes("dinner") || lower.includes("recipe") || lower.includes("meal") || (talkedAboutDinner && (lower.includes("another") || lower.includes("else") || lower.includes("vegetarian")))) {
        if (lower.includes("vegetarian") || lower.includes("veg") || lower.includes("vegan")) {
          aiResponseText = `For a high-protein vegetarian dinner, try **Tofu & Edamame Quinoa Bowl with Sesame Tahini** (520 kcal, 38g protein, 11g fibre). It fits right into your remaining calorie budget!`;
        } else {
          aiResponseText = `Here's a balanced dinner recommendation: **Baked Salmon with Steamed Asparagus & Quinoa** (560 kcal, 42g protein, 24g carbs, 14g fat). It fits neatly into your remaining 400 kcal budget!`;
        }
      } else if (lower.includes("week") || lower.includes("diet") || lower.includes("summary")) {
        aiResponseText = `Overall this week, you tracked meals on 6 out of 7 days (86% consistency!). Your daily calorie variance was within ±5%, which is excellent for sustained energy levels.`;
      } else if (lower.includes("why") || lower.includes("explain")) {
        aiResponseText = `Based on your recent food log, your nutrient balance is strongest in whole grains and healthy fats, but slightly lower in soluble dietary fiber. Keeping calorie intake consistent prevents evening energy crashes and aids muscle recovery.`;
      } else {
        aiResponseText = `Got it! Considering your recent log (1,600 kcal consumed of your 2,000 kcal target, with 109g protein and 82/100 quality score), your current nutritional trajectory is strong. Feel free to ask about specific meals, macro adjustments, or grocery prep!`;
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
    }, 700);
  };

  const handleResetChat = () => {
    setMessages([]);
    setInputMessage("");
    toast.success("AI Conversation cleared");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-4xl h-[85vh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden transition-all ${
          isDark
            ? "bg-[#16120E] border-white/10 shadow-black/80 text-stone-100"
            : "bg-white border-stone-200 shadow-xl text-stone-900"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b shrink-0 ${
            isDark ? "bg-[#1C1611] border-white/10" : "bg-stone-50 border-stone-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF922E] to-[#E67E22] flex items-center justify-center text-white shadow-md shadow-orange-950/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold">CookVerse AI</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                  Online
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Your personal nutrition & diet intelligence assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetChat}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isDark ? "text-stone-400 hover:text-white hover:bg-white/10" : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
              title="Reset conversation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isDark ? "text-stone-400 hover:text-white hover:bg-white/10" : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
              title="Minimize chat"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isDark ? "text-stone-400 hover:text-white hover:bg-white/10" : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Chat Scroll Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Welcome Intro Card */}
          <div
            className={`p-5 rounded-2xl border transition-all ${
              isDark ? "bg-[#1E1712] border-white/10" : "bg-stone-50 border-stone-200"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF922E]/20 text-[#FF922E] flex items-center justify-center shrink-0">
                <ChefHat className="w-5 h-5" />
              </div>
              <div className="space-y-2 text-xs sm:text-sm">
                <p className="font-semibold text-stone-200">
                  Hey {userName}! 👋
                </p>
                <p className="text-stone-400 leading-relaxed">
                  I&apos;ve analyzed your recent nutrition data (this week) and I&apos;m here to help you with:
                </p>
                <ul className="space-y-1 text-stone-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Your diet and nutrition insights</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Meal and recipe suggestions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Goal progress and improvements</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Personalized health tips based on your logged meals</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Suggested Prompts */}
          {messages.length === 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-stone-400">
                What would you like to know?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => {
                  const Icon = prompt.icon;
                  return (
                    <button
                      key={prompt.id}
                      type="button"
                      onClick={() => handleSend(prompt.text)}
                      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs text-left transition-all cursor-pointer ${
                        isDark
                          ? "bg-white/5 border-white/10 hover:border-[#FF922E]/40 hover:bg-[#FF922E]/10 text-stone-300"
                          : "bg-white border-stone-200 hover:border-[#FF922E]/40 hover:bg-orange-50/50 text-stone-800"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#FF922E] shrink-0" />
                      <span className="truncate">{prompt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Message Thread */}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.sender === "ai" && (
                <div className="w-8 h-8 rounded-xl bg-[#FF922E]/20 text-[#FF922E] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-[#FF922E] text-white rounded-tr-none shadow-md"
                    : isDark
                    ? "bg-[#201812] border border-white/10 text-stone-200 rounded-tl-none"
                    : "bg-stone-100 border border-stone-200 text-stone-900 rounded-tl-none"
                }`}
              >
                {msg.text}
              </div>
              {msg.sender === "user" && (
                <div className="w-8 h-8 rounded-xl bg-stone-700/50 text-stone-300 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-[#FF922E] pl-2">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>CookVerse AI is analyzing your nutrition data...</span>
            </div>
          )}
        </div>

        {/* Modal Footer / Input */}
        <div
          className={`p-4 border-t ${
            isDark ? "bg-[#1A140F] border-white/10" : "bg-stone-50 border-stone-200"
          }`}
        >
          <div
            className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border ${
              isDark
                ? "bg-[#140F0A] border-white/10 focus-within:border-[#FF922E]"
                : "bg-white border-stone-200 focus-within:border-[#FF922E]"
            }`}
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask anything about your nutrition, recipes, or goals..."
              className={`w-full bg-transparent outline-none text-xs sm:text-sm ${
                isDark ? "text-white placeholder:text-stone-500" : "text-stone-900 placeholder:text-stone-400"
              }`}
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!inputMessage.trim() || isTyping}
              className="w-9 h-9 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors shadow-md"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 px-2 text-stone-400 text-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toast.info("Food label photo attachment ready in CookVerse 2.0!")}
                className="flex items-center gap-1.5 hover:text-stone-200 transition-colors cursor-pointer"
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span>Attach Label</span>
              </button>
              <button
                type="button"
                onClick={() => toast.info("Voice nutrition logger ready in CookVerse 2.0!")}
                className="flex items-center gap-1.5 hover:text-stone-200 transition-colors cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Voice Ask</span>
              </button>
            </div>
            <span className="text-[11px] text-stone-500">
              CookVerse Nutrition AI Intelligence
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
