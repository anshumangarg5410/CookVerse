import React, { useState } from "react";

export default function PersonalChefTab({ onOpenCookingModal }) {
  const [ingredients, setIngredients] = useState("Spinach, Paneer, Garlic, Olive Oil, Pine Nuts");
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
                placeholder="e.g. Chicken breast, broccoli, sesame oil, chili flakes..."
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
        <div className="lg:col-span-7 glass-morphism p-8 rounded-[2.5rem] border border-white/10 min-h-[450px] flex flex-col justify-center">
          {isGenerating && (
            <div className="text-center space-y-4 py-12">
              <div className="w-16 h-16 bg-vivid/20 border-2 border-vivid rounded-full flex items-center justify-center mx-auto animate-spin">
                <i className="fa-solid fa-atom text-vivid text-2xl"></i>
              </div>
              <p className="hud-text text-vivid text-sm font-bold animate-pulse">
                Cross-referencing metabolic chemistry nodes...
              </p>
            </div>
          )}

          {!isGenerating && !generatedRecipe && (
            <div className="text-center py-12 space-y-4 opacity-40">
              <i className="fa-solid fa-flask text-5xl text-white"></i>
              <p className="hud-text text-xs text-white">
                Enter ingredients above and click "SYNTHESIZE RECIPE" to build your custom meal.
              </p>
            </div>
          )}

          {!isGenerating && generatedRecipe && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div>
                  <span className="hud-text text-[9px] text-fresh font-bold">
                    NEURAL SYNTHESIS COMPLETE // PURITY {generatedRecipe.purity}
                  </span>
                  <h3 className="text-2xl md:text-3xl font-black font-unbounded text-white mt-1">
                    {generatedRecipe.title}
                  </h3>
                </div>
                <span className="bg-accent/20 text-accent hud-text text-[10px] font-black px-3 py-1.5 rounded-xl border border-accent/30">
                  {generatedRecipe.prepTime}
                </span>
              </div>

              {/* Macro Bar */}
              <div className="grid grid-cols-4 gap-3 bg-white/5 p-4 rounded-2xl border border-white/10 text-center">
                <div>
                  <div className="text-xs text-white/40 hud-text">KCAL</div>
                  <div className="text-base font-black font-unbounded text-white">{generatedRecipe.calories}</div>
                </div>
                <div>
                  <div className="text-xs text-accent hud-text">PROTEIN</div>
                  <div className="text-base font-black font-unbounded text-accent">{generatedRecipe.protein}g</div>
                </div>
                <div>
                  <div className="text-xs text-cyan hud-text">CARBS</div>
                  <div className="text-base font-black font-unbounded text-cyan">{generatedRecipe.carbs}g</div>
                </div>
                <div>
                  <div className="text-xs text-vivid hud-text">FATS</div>
                  <div className="text-base font-black font-unbounded text-vivid">{generatedRecipe.fats}g</div>
                </div>
              </div>

              {/* Ingredients & Steps */}
              <div className="space-y-4">
                <div>
                  <h4 className="hud-text text-xs text-white/60 font-bold mb-2">Ingredients:</h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/80 font-mono">
                    {generatedRecipe.ingredients.map((ing, i) => (
                      <li key={i} className="flex items-center space-x-2">
                        <span className="text-accent">•</span>
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="hud-text text-xs text-white/60 font-bold mb-2">Step-by-Step Instructions:</h4>
                  <ol className="space-y-2 text-xs text-white/80 font-mono">
                    {generatedRecipe.steps.map((st, i) => (
                      <li key={i} className="flex items-start space-x-3 bg-white/5 p-2.5 rounded-xl">
                        <span className="text-accent font-bold">{i + 1}.</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4 border-t border-white/10">
                <button
                  onClick={onOpenCookingModal}
                  className="flex-1 bg-accent hover:bg-accent/90 text-white py-3.5 rounded-2xl hud-text font-black text-xs transition-all shadow-lg flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <i className="fa-solid fa-fire-burner"></i>
                  <span>Start Live Cooking</span>
                </button>
                <button
                  onClick={() => alert("Recipe saved to your cookbook!")}
                  className="bg-white/10 hover:bg-white/20 text-white px-6 py-3.5 rounded-2xl hud-text font-black text-xs transition-all border border-white/10 cursor-pointer"
                >
                  <i className="fa-solid fa-bookmark mr-2"></i> Save Recipe
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
