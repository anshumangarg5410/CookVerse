import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Send, X, Info, Loader2, ArrowRight, RotateCcw, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import productService from "../../services/productService";

const SUGGESTED_QUESTIONS = [
  "Is this product a good choice for my daily goals?",
  "What do the food additives in this ingredient list do?",
  "How much of my daily sugar does this serving represent?",
  "Is this suitable as a post-workout recovery food?",
  "What are healthier alternatives with similar taste?",
];

// In-memory cache to preserve ongoing conversations across modal toggles
const chatMemoryCache = new Map();

/**
 * Lightweight helper to format basic markdown (bold, lists, paragraphs)
 */
function FormattedMessage({ text }) {
  if (!text) return null;

  // Split into paragraphs
  const paragraphs = text.split("\n\n");

  return (
    <div className="space-y-2 text-xs leading-relaxed">
      {paragraphs.map((para, pIdx) => {
        // Bullet list check
        if (para.includes("\n•") || para.includes("\n- ") || para.startsWith("•") || para.startsWith("- ")) {
          const lines = para.split("\n");
          return (
            <ul key={pIdx} className="space-y-1 my-1 pl-1">
              {lines.map((line, lIdx) => {
                const cleaned = line.replace(/^[•\-\*]\s*/, "");
                return (
                  <li key={lIdx} className="flex items-start gap-1.5">
                    <span className="text-[#FF922E] shrink-0 leading-tight">•</span>
                    <span>{renderInlineMarkdown(cleaned)}</span>
                  </li>
                );
              })}
            </ul>
          );
        }

        return <p key={pIdx}>{renderInlineMarkdown(para)}</p>;
      })}
    </div>
  );
}

function renderInlineMarkdown(str) {
  // Regex to split **bold** segments
  const parts = str.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-white dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export default function NutritionAiAssistantModal({
  isOpen,
  onClose,
  product,
  assessment = null,
  healthGoals = [],
  isDark = true,
}) {
  const { user } = useAuth();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const activeProductKeyRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // When modal opens for a product, retrieve cached conversation or trigger initial overview
  useEffect(() => {
    if (!isOpen || !product) return;

    const currentKey = product.barcode || product.id || product.name || product.productName;
    activeProductKeyRef.current = currentKey;

    if (chatMemoryCache.has(currentKey)) {
      setMessages(chatMemoryCache.get(currentKey));
    } else {
      setMessages([]);
      handleInitialAutoAnalysis(currentKey);
    }
  }, [isOpen, product]);

  // Save conversation state to cache whenever messages change
  useEffect(() => {
    if (activeProductKeyRef.current && messages.length > 0) {
      chatMemoryCache.set(activeProductKeyRef.current, messages);
    }
  }, [messages]);

  const getEffectiveHealthGoals = () => {
    if (Array.isArray(healthGoals) && healthGoals.length > 0) return healthGoals;
    if (Array.isArray(user?.nutritionProfile?.healthGoals) && user.nutritionProfile.healthGoals.length > 0) {
      return user.nutritionProfile.healthGoals;
    }
    return ["General Healthy Eating"];
  };

  /**
   * Automatically analyzes the current product when the modal is first opened
   */
  const handleInitialAutoAnalysis = async (prodKey) => {
    setLoading(true);
    const goals = getEffectiveHealthGoals();
    const prodName = product.name || product.productName || "this food product";

    const autoPrompt = `Please give me a complete, personalized nutrition analysis for ${prodName}. Summarize its calories and macros per serving, check for additives or allergens, evaluate whether it aligns with my health goals (${goals.join(", ")}), and provide practical tips.`;

    try {
      const res = await productService.askProductNutrition({
        product,
        userQuestion: autoPrompt,
        healthGoals: goals,
        chatHistory: [],
      });

      const initialAiText =
        res && res.success && res.answer
          ? res.answer
          : `Hello! I've loaded all nutritional facts and packaging details for **${prodName}** (${product.brand || "Food Product"}).\n\nAsk me anything about its ingredients, calories, macros, or how it fits into your daily nutrition goals!`;

      const initialMsgs = [
        {
          sender: "ai",
          text: initialAiText,
          time: new Date(),
          isInitial: true,
        },
      ];

      setMessages(initialMsgs);
      if (prodKey) {
        chatMemoryCache.set(prodKey, initialMsgs);
      }
    } catch {
      const fallbackMsgs = [
        {
          sender: "ai",
          text: `Hello! I've loaded all nutritional facts for **${prodName}** (${product.brand || "Food Product"}).\n\nAsk me anything about its ingredients, calories, macros, or how it fits into your daily nutrition goals!`,
          time: new Date(),
          isInitial: true,
        },
      ];
      setMessages(fallbackMsgs);
      if (prodKey) {
        chatMemoryCache.set(prodKey, fallbackMsgs);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles user follow-up questions with full multi-turn conversational context
   */
  const handleAsk = async (textToAsk = question) => {
    const q = (textToAsk || "").trim();
    if (!q || loading) return;

    const userMessage = { sender: "user", text: q, time: new Date() };
    const currentHistory = [...messages];
    const updatedMessages = [...currentHistory, userMessage];

    setMessages(updatedMessages);
    setQuestion("");
    setLoading(true);

    try {
      const goals = getEffectiveHealthGoals();

      // Convert entire prior conversation into multi-turn chat format for Gemini
      const chatHistory = currentHistory.map((m) => ({
        role: m.sender === "user" ? "user" : "model",
        text: m.text,
      }));

      const res = await productService.askProductNutrition({
        product,
        userQuestion: q,
        healthGoals: goals,
        chatHistory,
      });

      if (res && res.success && res.answer) {
        const nextMessages = [
          ...updatedMessages,
          { sender: "ai", text: res.answer, time: new Date() },
        ];
        setMessages(nextMessages);
        if (activeProductKeyRef.current) {
          chatMemoryCache.set(activeProductKeyRef.current, nextMessages);
        }
      } else {
        toast.error(res?.message || "Could not retrieve answer from AI service.");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to communicate with AI assistant.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Resets the conversation for this product so the user can start a fresh chat
   */
  const handleResetChat = () => {
    if (activeProductKeyRef.current) {
      chatMemoryCache.delete(activeProductKeyRef.current);
    }
    setMessages([]);
    handleInitialAutoAnalysis(activeProductKeyRef.current);
    toast.success("Conversation cleared. Starting fresh chat.");
  };

  if (!isOpen || !product) return null;

  const displayName = product.name || product.productName || "Food Product";
  const displayBrand = product.brand || product.brands || "";
  const displayCals =
    product.nutritionPer100g?.calories ??
    product.nutriments?.energy ??
    product.nutriments?.["energy-kcal"] ??
    null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div
        className={`relative w-full max-w-xl rounded-3xl border shadow-2xl flex flex-col max-h-[88vh] overflow-hidden ${
          isDark
            ? "bg-[#140F0A] border-white/10 text-stone-100"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-black/[0.08] dark:border-white/[0.08] flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-3 min-w-0">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={displayName}
                className="w-10 h-10 object-contain rounded-xl bg-white/10 p-1 shrink-0 border border-white/10"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E] shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white truncate">
                  AI Nutrition Assistant
                </h3>
                {displayCals && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF922E]/15 text-[#FF922E] border border-[#FF922E]/25 shrink-0">
                    {displayCals} kcal/100g
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-400 truncate">
                Analyzing: <span className="font-semibold text-stone-200">{displayName}</span>
                {displayBrand && ` (${displayBrand})`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* New Chat / Reset Button */}
            <button
              type="button"
              onClick={handleResetChat}
              className="p-1.5 rounded-xl hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
              title="Start a fresh chat (clears old context)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Informational Disclaimer & Context Memory Status */}
        <div className="px-5 py-2 bg-[#FF922E]/5 border-b border-[#FF922E]/10 text-[11px] text-stone-400 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <Info className="w-3.5 h-3.5 text-[#FF922E] shrink-0" />
            <span className="truncate">
              Educational advice based on packaging facts & your profile.
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-semibold text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-full border border-[#10B981]/25">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
            <span>Context Memory Active</span>
          </div>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3.5 min-h-[260px]">
          {/* Initial automatic analysis loading indicator */}
          {messages.length === 0 && loading && (
            <div className="flex flex-col items-center justify-center py-10 space-y-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FF922E]/15 border border-[#FF922E]/30 text-[#FF922E] flex items-center justify-center">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="text-sm font-bold text-stone-200">
                  Analyzing {displayName}...
                </div>
                <p className="text-xs text-stone-400 max-w-sm mt-1">
                  CookVerse AI is examining calories, macros, additives, and your health goals to prepare a personalized breakdown.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF922E] pt-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating intelligent response...</span>
              </div>
            </div>
          )}

          {/* Render Conversation Messages */}
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.sender === "ai" && (
                <div className="w-7 h-7 rounded-xl bg-[#FF922E]/20 text-[#FF922E] border border-[#FF922E]/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`p-3.5 rounded-2xl max-w-[88%] text-xs shadow-sm ${
                  m.sender === "user"
                    ? "bg-[#FF922E] text-black font-semibold rounded-tr-xs"
                    : isDark
                    ? "bg-white/[0.06] border border-white/10 text-stone-200 rounded-tl-xs"
                    : "bg-stone-100 border border-stone-200 text-stone-800 rounded-tl-xs"
                }`}
              >
                <FormattedMessage text={m.text} />
              </div>
            </div>
          ))}

          {/* Follow-up question loading state */}
          {messages.length > 0 && loading && (
            <div className="flex gap-2.5 items-center text-xs text-stone-400 italic pt-1 pl-1">
              <Sparkles className="w-4 h-4 text-[#FF922E] animate-pulse" />
              <span>CookVerse AI is analyzing with full conversation context...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Questions */}
        <div className="px-4 py-2 border-t border-white/5 bg-black/10">
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center gap-1">
            <MessageSquare className="w-3 h-3 text-[#FF922E]" />
            <span>Suggested follow-up questions:</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((sq, i) => (
              <button
                key={i}
                type="button"
                disabled={loading}
                onClick={() => handleAsk(sq)}
                className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-[#FF922E]/40 text-[11px] text-stone-300 bg-white/5 hover:bg-[#FF922E]/10 transition-colors cursor-pointer disabled:opacity-50 text-left flex items-center gap-1"
              >
                <span>"{sq}"</span>
                <ArrowRight className="w-2.5 h-2.5 opacity-60" />
              </button>
            ))}
          </div>
        </div>

        {/* Freeform Question Input Bar */}
        <div className="p-3.5 border-t border-black/[0.08] dark:border-white/[0.08] bg-black/25">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={`Ask anything about ${displayName} (e.g. "what about its sodium?", "is it too high in fat?")...`}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs text-stone-900 dark:text-white placeholder:text-stone-500 focus:outline-none focus:border-[#FF922E]"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="p-2.5 rounded-xl bg-gradient-to-r from-[#FF7A1A] to-[#FF922E] text-black font-bold disabled:opacity-40 transition-all cursor-pointer shadow-sm shadow-[#FF7A1A]/30"
              title="Send question"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
