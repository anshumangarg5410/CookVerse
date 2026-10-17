import React, { useState } from "react";
import {
  X,
  Download,
  Link as LinkIcon,
  FileText,
  Loader2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";
import { importRecipe } from "../../services/syncService";

export default function ImportRecipeModal({
  isOpen,
  onClose,
  onRecipeImported,
}) {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState("url"); // 'url' | 'text'
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Manual text import state
  const [rawText, setRawText] = useState("");
  const [recipeTitle, setRecipeTitle] = useState("");

  if (!isOpen) return null;

  const handleUrlImport = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      toast.warning("Please enter a valid recipe URL.");
      return;
    }

    setIsLoading(true);
    toast.loading("Fetching and parsing recipe from web...", { id: "import-toast" });

    try {
      const res = await importRecipe(url.trim());
      if (res.success && res.recipe) {
        toast.success(`Successfully imported "${res.recipe.title}"!`, {
          id: "import-toast",
        });
        onRecipeImported(res.recipe);
        onClose();
        setUrl("");
      } else {
        toast.error(res.message || "Could not extract recipe from this page.", {
          id: "import-toast",
        });
      }
    } catch (err) {
      toast.error("Failed to fetch recipe from URL.", { id: "import-toast" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextImport = (e) => {
    e.preventDefault();
    if (!recipeTitle.trim()) {
      toast.warning("Please enter a recipe title.");
      return;
    }
    if (!rawText.trim()) {
      toast.warning("Please paste ingredients or instructions.");
      return;
    }

    // Split text into ingredients and instructions
    const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const ingredients = [];
    const instructions = [];
    let isInstructionsMode = false;

    lines.forEach((line) => {
      const lower = line.toLowerCase();
      if (lower.includes("instruction") || lower.includes("directions") || lower.includes("method") || lower.includes("steps")) {
        isInstructionsMode = true;
        return;
      }
      if (lower.includes("ingredient")) {
        isInstructionsMode = false;
        return;
      }

      if (isInstructionsMode) {
        instructions.push({
          stepNumber: instructions.length + 1,
          instruction: line.replace(/^\d+[\.\)]\s*/, ""),
        });
      } else {
        ingredients.push({
          name: line.replace(/^[-•*]\s*/, ""),
          measure: "To taste",
        });
      }
    });

    const parsedRecipe = {
      title: recipeTitle.trim(),
      description: "Imported from custom text note.",
      ingredients: ingredients.length > 0 ? ingredients : [{ name: "Ingredients as noted", measure: "As required" }],
      instructions: instructions.length > 0 ? instructions : [{ stepNumber: 1, instruction: rawText }],
      imageUrl: "/assets/my-recipes/dish_creamy_pasta.png",
      isImported: true,
      category: "Homemade",
      cookTime: "25 mins",
      servings: 2,
    };

    toast.success(`Recipe "${recipeTitle.trim()}" formatted!`);
    onRecipeImported(parsedRecipe);
    onClose();
    setRecipeTitle("");
    setRawText("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div
        className={`w-full max-w-lg rounded-3xl p-6 sm:p-7 border shadow-2xl transition-all ${
          isDark
            ? "bg-[#1A140F] border-white/15 text-[#FFF8EF]"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200/60 dark:border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E]">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Import Recipe</h2>
              <p className="text-xs text-stone-400">
                Save from a web link or paste recipe text
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center p-1 rounded-2xl bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 mb-5">
          <button
            type="button"
            onClick={() => setActiveTab("url")}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "url"
                ? "bg-[#FF922E] text-white shadow-xs"
                : "text-stone-500 dark:text-stone-400"
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>From URL</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("text")}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "text"
                ? "bg-[#FF922E] text-white shadow-xs"
                : "text-stone-500 dark:text-stone-400"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Paste Text</span>
          </button>
        </div>

        {/* Tab 1: From URL */}
        {activeTab === "url" ? (
          <form onSubmit={handleUrlImport} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                Recipe Page Link
              </label>
              <div
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border transition-all ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-[#FFF8EF] focus-within:border-[#FF922E]/60"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus-within:border-[#FF922E]/60 focus-within:bg-white"
                }`}
              >
                <LinkIcon className="w-4 h-4 text-stone-400 shrink-0" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/recipes/pasta-dish"
                  className="bg-transparent border-none outline-none text-xs sm:text-sm w-full text-inherit placeholder-stone-400"
                  required
                />
              </div>
              <p className="text-[11px] text-stone-400 mt-2">
                Supports popular cooking sites and food blogs with standard JSON-LD schema or OpenGraph data.
              </p>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl border border-stone-200 dark:border-white/10 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !url.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all shadow-md disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Fetch & Import</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Tab 2: Paste Text */
          <form onSubmit={handleTextImport} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                Recipe Title
              </label>
              <input
                type="text"
                value={recipeTitle}
                onChange={(e) => setRecipeTitle(e.target.value)}
                placeholder="e.g. Grandma's Secret Apple Pie"
                className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm outline-none ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-[#FFF8EF] focus:border-[#FF922E]/60"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]/60 focus:bg-white"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
                Recipe Content (Ingredients & Steps)
              </label>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste ingredients and instructions here..."
                rows={6}
                className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm outline-none resize-none ${
                  isDark
                    ? "bg-[#100D08] border-white/10 text-[#FFF8EF] focus:border-[#FF922E]/60"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#FF922E]/60 focus:bg-white"
                }`}
                required
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl border border-stone-200 dark:border-white/10 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FF922E] hover:bg-[#E67E22] text-white font-bold text-xs sm:text-sm transition-all shadow-md"
              >
                <span>Format & Save</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
