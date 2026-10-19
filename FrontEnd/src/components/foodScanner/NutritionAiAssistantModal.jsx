import React, { useState } from "react";
import { Sparkles, Send, X, Bot, User, Info, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import productService from "../../services/productService";

const SUGGESTED_QUESTIONS = [
  "Is this product a good choice for my daily goals?",
  "What do the food additives in this ingredient list do?",
  "How much of my daily sugar does this serving represent?",
  "Is this suitable as a post-workout recovery food?",
];

export default function NutritionAiAssistantModal({
  isOpen,
  onClose,
  product,
  healthGoals = [],
  isDark = true,
}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  if (!isOpen || !product) return null;

  const handleAsk = async (textToAsk = question) => {
    const q = (textToAsk || "").trim();
    if (!q) return;

    const userMessage = { sender: "user", text: q, time: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const res = await productService.askProductNutrition({
        product,
        userQuestion: q,
        healthGoals,
      });

      if (res.success && res.answer) {
        setMessages((prev) => [
          ...prev,
          { sender: "ai", text: res.answer, time: new Date() },
        ]);
      } else {
        toast.error(res.message || "Could not retrieve answer from AI service.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to communicate with AI assistant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md">
      <div
        className={`relative w-full max-w-xl rounded-3xl border shadow-2xl flex flex-col max-h-[85vh] overflow-hidden ${
          isDark
            ? "bg-[#141822] border-white/10 text-stone-100"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FF922E]/10 border border-[#FF922E]/20 flex items-center justify-center text-[#FF922E]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                AI Nutrition Assistant
              </h3>
              <p className="text-[11px] text-stone-400 truncate max-w-xs">
                Answering questions for: <span className="font-semibold text-stone-300">{product.name}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Informational Disclaimer */}
        <div className="px-5 py-2.5 bg-[#FF922E]/5 border-b border-[#FF922E]/10 text-[11px] text-stone-500 dark:text-stone-400 flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#FF922E] shrink-0" />
          <span>
            AI explanations are educational and based on the package label. They do not constitute clinical dietary advice.
          </span>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 min-h-[220px]">
          {messages.length === 0 ? (
            <div className="text-center py-6 space-y-3">
              <Bot className="w-10 h-10 mx-auto text-[#FF922E] opacity-75" />
              <div className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                Have a question about this food product?
              </div>
              <p className="text-[11px] text-stone-400 max-w-xs mx-auto">
                Ask about ingredients, macro balance, sweeteners, or suitability for your goals:
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center pt-2">
                {SUGGESTED_QUESTIONS.map((sq, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAsk(sq)}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-white/10 hover:border-[#FF922E]/40 text-[11px] text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-white/5 text-left transition-colors cursor-pointer"
                  >
                    "{sq}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.sender === "ai" && (
                  <div className="w-6 h-6 rounded-full bg-[#FF922E]/20 text-[#FF922E] flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3 h-3" />
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                    m.sender === "user"
                      ? "bg-[#FF922E] text-white rounded-tr-xs"
                      : isDark
                      ? "bg-white/[0.06] border border-white/10 text-stone-200 rounded-tl-xs"
                      : "bg-stone-100 border border-stone-200 text-stone-800 rounded-tl-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex gap-2.5 items-center text-xs text-stone-400 italic">
              <Sparkles className="w-4 h-4 text-[#FF922E] animate-pulse" />
              <span>Analyzing product label with CookVerse AI...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] bg-stone-50/50 dark:bg-white/[0.02]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask about this product's ingredients or nutrition..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF922E]/50"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="p-2.5 rounded-xl bg-[#FF922E] hover:bg-[#e88022] text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
