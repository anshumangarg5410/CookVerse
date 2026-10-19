import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  ChefHat,
  Flame,
  AlertCircle,
  Search,
} from "lucide-react";
import { searchMealDb } from "../../services/mealDbService";
import { generateAiRecipes } from "../../services/aiRecipeService";
import { useAuth } from "../../context/AuthContext";
import { useAuthModal } from "../../context/AuthModalContext";
import { useTheme } from "../../context/ThemeContext";
import RecipeDetailModal from "../recipes/RecipeDetailModal";

export default function InteractiveAIDemo() {
  const { isDark } = useTheme();
  const { isAuthenticated } = useAuth();
  const { openSignUp } = useAuthModal();

  const [inputVal, setInputVal] = useState("tomatoes, pasta, cheese");
  const [dietary, setDietary] = useState("Any");
  const [loading, setLoading] = useState(false);
  const [resultRecipe, setResultRecipe] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    const query = inputVal.trim();
    if (!query) return;

    setLoading(true);
    setErrorMsg(null);
    setResultRecipe(null);

    try {
      if (isAuthenticated) {
        // Authenticated user: use AI Recipe service
        const ingredientsArr = query.split(",").map((s) => s.trim()).filter(Boolean);
        const res = await generateAiRecipes({
          ingredients: ingredientsArr,
          mealType: dietary === "Any" ? "Dinner" : dietary,
        });

        if (res.success && res.recipes && res.recipes.length > 0) {
          setResultRecipe(res.recipes[0]);
        } else {
          // Graceful fallback to ingredient search
          const searchResults = await searchMealDb(ingredientsArr[0] || query);
          if (searchResults && searchResults.length > 0) {
            setResultRecipe(searchResults[0]);
          } else {
            setErrorMsg("No matching recipe found for these specific ingredients. Try adjusting them!");
          }
        }
      } else {
        // Public demo: Search real meal database for match
        const firstIngredient = query.split(",")[0].trim();
        const searchResults = await searchMealDb(firstIngredient);

        if (searchResults && searchResults.length > 0) {
          setResultRecipe(searchResults[0]);
        } else {
          // If search by first ingredient yields none, search generic query
          const fallbackResults = await searchMealDb("pasta");
          if (fallbackResults && fallbackResults.length > 0) {
            setResultRecipe(fallbackResults[0]);
          } else {
            setErrorMsg("No exact recipes found. Try common ingredients like 'pasta', 'chicken', or 'rice'.");
          }
        }
      }
    } catch (err) {
      setErrorMsg("We could not complete the search. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="demo"
      className={`relative w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-12 select-none transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17]" : "bg-[#FAF7F2]"
      }`}
    >
      {/* Background ambient lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute top-[35%] left-[15%] w-[450px] h-[450px] rounded-full blur-[140px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/12" : "bg-[#FF8A24]/8"
          }`}
        />
        <div
          className={`absolute bottom-[20%] right-[10%] w-[500px] h-[500px] rounded-full blur-[160px] transition-colors duration-500 ${
            isDark ? "bg-[#FFAD45]/8" : "bg-[#FFAD45]/6"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-3"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
              SEE IT IN ACTION
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight transition-colors duration-500 ${
              isDark ? "text-[#F8F7F4]" : "text-stone-900"
            }`}
          >
            Try <span className="text-[#FF8A24]">CookVerse</span> Live
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className={`text-sm sm:text-base mt-3 transition-colors duration-500 ${
              isDark ? "text-[#A7A9B1]" : "text-stone-600"
            }`}
          >
            Enter a few ingredients and see real AI-powered recipe suggestions.
          </motion.p>
        </div>

        {/* 2-Column Interactive Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          
          {/* ══════════════════════════════════════════════════════════
              LEFT: Mobile Mockup + Robot Mascot Illustration
              ══════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[380px] sm:min-h-[460px]">
            
            {/* Handwritten Script Top-Left */}
            <div
              className="absolute top-2 left-4 sm:left-10 z-20 pointer-events-none -rotate-6"
            >
              <span className="font-['Caveat',cursive] text-2xl sm:text-3xl text-[#FFAD45] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                Try it<br />Yourself ♡
              </span>
            </div>

            {/* Mobile Screen Mockup from sticker pack */}
            <div
              className="relative z-10 w-[200px] sm:w-[240px] drop-shadow-[0_25px_50px_rgba(0,0,0,0.4)]"
            >
              <img
                src="/assets/cookverse/landing/mobile/mobile_app_screen.png"
                alt="CookVerse App Recipe Screen"
                className="w-full h-auto object-contain rounded-[28px] border-2 border-white/10"
              />
            </div>

            {/* Cute Robot Chef Assistant Mascot */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-2 sm:right-6 bottom-4 z-20 w-[140px] sm:w-[170px]"
            >
              <img
                src="/assets/cookverse/landing/robots/robot_phone_waving.png"
                alt="CookVerse Robot Assistant"
                className="w-full h-auto object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)]"
              />
            </motion.div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              RIGHT: Live Generator Form & Instant Recipe Preview
              ══════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            
            <div
              className={`rounded-3xl border p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-all duration-300 ${
                isDark ? "bg-[#151A23] border-white/[0.08]" : "bg-white border-[#E8DCCF] shadow-xl"
              }`}
            >
              {/* Subtle top amber glow edge */}
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#FF8A24]/50 to-transparent pointer-events-none" />

              <h3
                className={`text-xl sm:text-2xl font-bold font-heading mb-2 ${
                  isDark ? "text-[#F8F7F4]" : "text-stone-900"
                }`}
              >
                What's in your pantry?
              </h3>
              <p className={`text-xs sm:text-sm mb-6 ${isDark ? "text-[#A7A9B1]" : "text-stone-600"}`}>
                Type ingredients or click one of the quick suggestions below.
              </p>

              {/* Form Input */}
              <form onSubmit={handleGenerate} className="flex flex-col gap-4">
                <div
                  className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl border transition-all ${
                    isDark
                      ? "bg-[#0B0F17] border-white/[0.12] focus-within:border-[#FF8A24] focus-within:ring-2 focus-within:ring-[#FF8A24]/20"
                      : "bg-[#FAF7F2] border-[#E5DAC6] focus-within:bg-white focus-within:border-[#FF8A24] focus-within:ring-2 focus-within:ring-[#FF8A24]/20"
                  }`}
                >
                  <div className="flex items-center gap-2 pl-4 py-2 flex-1">
                    <Search className="w-4 h-4 text-[#FF8A24] shrink-0" />
                    <input
                      type="text"
                      value={inputVal}
                      onChange={(e) => setInputVal(e.target.value)}
                      placeholder="e.g. tomatoes, pasta, cheese..."
                      className={`w-full bg-transparent text-xs sm:text-sm outline-none ${
                        isDark ? "text-white placeholder:text-[#A7A9B1]" : "text-stone-900 placeholder:text-stone-400"
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF8A24] to-[#FFAD45] hover:from-[#FFA033] hover:to-[#FFBD63] text-black font-bold text-xs sm:text-sm transition-all shadow-md shadow-[#FF8A24]/30 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <ChefHat className="w-4 h-4 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <span>Generate Recipe</span>
                        <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                      </>
                    )}
                  </button>
                </div>

                {/* Dietary preference chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className={`text-[11px] font-medium mr-1 ${isDark ? "text-[#A7A9B1]" : "text-stone-500"}`}>
                    Dietary:
                  </span>
                  {["Any", "Vegetarian", "High Protein"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDietary(d)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                        dietary === d
                          ? "bg-[#FF8A24]/20 text-[#FFAD45] border border-[#FF8A24]/50"
                          : isDark
                            ? "bg-white/[0.04] text-[#A7A9B1] border border-white/[0.08] hover:text-white"
                            : "bg-stone-100 text-stone-600 border border-stone-200 hover:text-stone-900 hover:bg-stone-200"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </form>

              {/* Error Message */}
              {errorMsg && (
                <div className="mt-4 p-3 rounded-xl bg-[#FF8A24]/10 border border-[#FF8A24]/30 text-xs text-[#FFAD45] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Recipe Result Card Preview */}
              <AnimatePresence>
                {resultRecipe && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`mt-6 rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 shadow-xl ${
                      isDark ? "bg-[#0B0F17] border-[#FF8A24]/40" : "bg-[#FAF7F2] border-[#FF8A24]/50 shadow-md"
                    }`}
                  >
                    <img
                      src={resultRecipe.image || resultRecipe.thumbnail || "/assets/cookverse/landing/food/creamy_tomato_pasta.png"}
                      alt={resultRecipe.title || resultRecipe.name}
                      className="w-full sm:w-28 h-28 object-cover rounded-xl border border-white/10 shrink-0"
                    />
                    <div className="flex-1 text-left w-full">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FF8A24]/15 text-[#FFAD45] text-[10px] font-bold uppercase mb-1">
                        <Sparkles className="w-3 h-3" />
                        <span>AI Matched Recipe</span>
                      </div>
                      <h4 className={`text-base sm:text-lg font-bold line-clamp-1 ${isDark ? "text-white" : "text-stone-900"}`}>
                        {resultRecipe.title || resultRecipe.name}
                      </h4>
                      <p className={`text-xs line-clamp-2 mt-1 ${isDark ? "text-[#A7A9B1]" : "text-stone-600"}`}>
                        {resultRecipe.description || "A mouthwatering dish made using your ingredients with balanced culinary seasonings."}
                      </p>
                      <div
                        className={`flex items-center gap-4 mt-3 pt-2 border-t text-[11px] ${
                          isDark ? "border-white/[0.06] text-[#A7A9B1]" : "border-stone-200 text-stone-600"
                        }`}
                      >
                        <span className="flex items-center gap-1 text-[#FF8A24]">
                          <Clock className="w-3.5 h-3.5" />
                          {resultRecipe.prepTime || resultRecipe.cookTime || "25 min"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (isAuthenticated) {
                              setIsModalOpen(true);
                            } else {
                              openSignUp();
                            }
                          }}
                          className="font-bold text-[#FF8A24] hover:underline ml-auto flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isAuthenticated ? "View Full Recipe →" : "Sign Up for Steps →"}</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 3 Value Perks */}
              <div
                className={`grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t ${
                  isDark ? "border-white/[0.06]" : "border-stone-200"
                }`}
              >
                <div className={`flex items-center gap-2 text-[11px] ${isDark ? "text-[#A7A9B1]" : "text-stone-600"}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF8A24] shrink-0" />
                  <span>No account needed</span>
                </div>
                <div className={`flex items-center gap-2 text-[11px] ${isDark ? "text-[#A7A9B1]" : "text-stone-600"}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF8A24] shrink-0" />
                  <span>Real culinary recipes</span>
                </div>
                <div className={`flex items-center gap-2 text-[11px] ${isDark ? "text-[#A7A9B1]" : "text-stone-600"}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF8A24] shrink-0" />
                  <span>Instant step guidance</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Modal Integration */}
      <RecipeDetailModal
        recipe={resultRecipe}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isSaved={false}
        onToggleSave={() => {}}
      />
    </section>
  );
}
