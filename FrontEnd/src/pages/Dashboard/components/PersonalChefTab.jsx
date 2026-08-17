import React, { useState } from "react";

export default function PersonalChefTab({ onOpenCookingModal }) {
  const [ingredients, setIngredients] = useState("");
  const [dietary, setDietary] = useState(["high_protein"]);
  const [cookingTime, setCookingTime] = useState("20");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState(null);

  const toggleDiet = (id) => {
    setDietary((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const handleGenerate = (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedRecipe(null);

    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedRecipe({
        title: "Quantum Garlic Spinach Paneer Sauté",
        prepTime: `${cookingTime} MIN`,
        calories: 380,
        protein: 36,
        carbs: 12,
        fats: 22,
        purity: "99.8%",
        ingredients: [
          "200g Fresh Paneer (cubed)",
          "150g Organic Baby Spinach",
          "4 cloves Garlic (thinly sliced)",
          "2 tbsp Extra Virgin Olive Oil",
          "15g Toasted Pine Nuts",
          "Pinch of Himalayan Pink Salt & Black Pepper",
        ],
        steps: [
          "Heat olive oil in a skillet over medium heat. Sauté sliced garlic until fragrant and golden.",
          "Add paneer cubes and sear for 3-4 minutes until lightly browned on all sides.",
          "Toss in fresh baby spinach and cover for 2 minutes until wilted.",
          "Garnish with toasted pine nuts, cracked black pepper, and serve hot.",
        ],
      });
    }, 1500);
  };

  return (
    <div className="p-6 md:p-12 space-y-8 max-w-[1600px] mx-auto animate-fadeIn">
      {/* Header */}
      <div>
        <div className="hud-text text-vivid mb-2 font-black flex items-center space-x-2">
          <i className="fa-solid fa-wand-magic-sparkles text-xs"></i>
          <span>AI RECIPE LAB & KITCHEN SYNTHESIS</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-black font-unbounded text-white tracking-tight">
          Personal Chef Generator
        </h2>
        <p className="text-white/50 text-sm md:text-base font-light mt-2 max-w-2xl">
          Enter what you have in your kitchen or your cravings, and our Neural Culinary Engine will synthesize an optimized recipe for your exact biocode.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Controls */}
        <div className="lg:col-span-5 glass-morphism p-8 rounded-[2.5rem] border border-white/10 space-y-6">
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <label className="hud-text text-xs text-white/60 font-bold block mb-2">
                Available Ingredients / Cravings:
              </label>
              <textarea
                rows="4"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="e.g. Tofu, broccoli, sesame oil, chili flakes, chickpeas..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs md:text-sm text-white focus:border-accent outline-none font-mono"
              ></textarea>
            </div>

            <div>
              <label className="hud-text text-xs text-white/60 font-bold block mb-2">
                Dietary Requirements:
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "high_protein", label: "High Protein" },
                  { id: "keto", label: "Keto / Low Carb" },
                  { id: "vegan", label: "Vegan" },
                  { id: "gluten_free", label: "Gluten Free" },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDiet(d.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      dietary.includes(d.id)
                        ? "bg-vivid text-white shadow-md border border-vivid"
                        : "bg-white/5 text-white/50 border border-white/10"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="hud-text text-xs text-white/60 font-bold block mb-2">
                Max Prep Time: <span className="text-accent">{cookingTime} mins</span>
              </label>
              <input
                type="range"
                min="10"
                max="60"
                step="5"
                value={cookingTime}
                onChange={(e) => setCookingTime(e.target.value)}
                className="w-full accent-accent cursor-pointer"
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-accent via-coral to-vivid text-white py-4 rounded-2xl font-black hud-text text-xs hover:brightness-125 transition-all shadow-xl shadow-accent/20 flex items-center justify-center space-x-3 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Synthesizing Bio-Recipe...</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-bolt-lightning text-sm"></i>
                  <span>SYNTHESIZE RECIPE</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Output Display */}
        <div className="lg:col-span-7 glass-morphism p-8 rounded-[2.5rem] border border-white/10 min-h-[450px] flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-vivid/10 border-2 border-vivid/30 flex items-center justify-center text-vivid text-3xl shadow-[0_0_25px_rgba(180,60,255,0.2)]">
            <i className="fa-solid fa-wand-magic-sparkles"></i>
          </div>
          <div className="space-y-2 max-w-md">
            <span className="hud-text text-vivid text-xs font-black tracking-widest bg-vivid/10 px-4 py-1.5 rounded-full border border-vivid/20">
              AI ENGINE ROADMAP
            </span>
            <h3 className="text-2xl md:text-3xl font-black font-unbounded text-white pt-2">
              Feature to be integrated soon
            </h3>
            <p className="text-white/50 text-xs md:text-sm leading-relaxed font-light">
              Our live AI Personal Chef engine will synthesize personalized recipes based on your pantry stock, dietary targets, and biometric biocode.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
