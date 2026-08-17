import React, { useState, useEffect } from "react";
import NutritionDonutChart from "./NutritionDonutChart";
import { useAuth } from "../../../context/AuthContext";
import { getDashboardOverview } from "../../../services/dashboard.service";

export default function KitchenHomeTab({ setActiveTab, onOpenCookingModal, onOpenRecipeGenModal }) {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const firstName = user?.fullName ? user.fullName.split(" ")[0] : user?.username || "Chef";

  useEffect(() => {
    let isMounted = true;
    const fetchOverview = async () => {
      try {
        const response = await getDashboardOverview();
        if (isMounted && response?.data) {
          setOverview(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard overview:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOverview();
    return () => {
      isMounted = false;
    };
  }, []);

  const stats = overview?.stats || {};
  const nutrition = overview?.nutrition || { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };
  const todayPlan = overview?.todayPlan?.schedule || [];
  const activeSession = overview?.activeCookingSession || null;
  const pantryAlerts = overview?.smartPantryAlerts?.items || [];
  const recipeExperiments = overview?.recipeExperiments || [];

  return (
    <div className="p-6 md:p-12 space-y-12 max-w-[1600px] mx-auto animate-fadeIn">
      {/* Hero Welcome Banner */}
      <section id="welcome" className="relative group">
        <div className="glass-morphism rounded-[3rem] p-8 md:p-12 border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-center gap-12 bg-forest/40">
          <div className="card-wood-overlay absolute inset-0"></div>
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-accent/20 blur-[100px] rounded-full group-hover:bg-accent/30 transition-all duration-1000"></div>

          <div className="flex-1 relative z-10">
            <div className="hud-text text-accent mb-4 font-black flex items-center space-x-2">
              <span className="w-2 h-2 bg-accent rounded-full animate-pulse"></span>
              <span>Chef's Note</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-black mb-6 font-unbounded tracking-tighter leading-tight text-white">
              Welcome back, {firstName}! <br />
              <span className="vibrant-gradient-text">
                {overview?.expiringNotice || "Welcome to your smart culinary workspace."}
              </span>
            </h1>
            <p className="text-white/50 text-base md:text-lg max-w-xl leading-relaxed mb-10 font-light">
              Track your nutrition, manage your smart pantry, and discover custom recipes tailored to your taste.
            </p>

            <div className="flex flex-wrap gap-4 md:gap-6">
              <div className="marble-accent px-5 py-4 rounded-2xl flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent shadow-[0_0_15px_rgba(240,100,24,0.3)]">
                  <i className="fa-solid fa-fire-flame-curved"></i>
                </div>
                <div>
                  <div className="hud-text text-white/40 text-[8px]">Cooking Streak</div>
                  <div className="text-base md:text-lg font-black font-unbounded text-white">
                    {stats.cookingStreakDays ?? 0} Days
                  </div>
                </div>
              </div>

              <div className="marble-accent px-5 py-4 rounded-2xl flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-fresh/20 flex items-center justify-center text-fresh shadow-[0_0_15px_rgba(0,255,102,0.2)]">
                  <i className="fa-solid fa-leaf"></i>
                </div>
                <div>
                  <div className="hud-text text-white/40 text-[8px]">Protein Target Left</div>
                  <div className="text-base md:text-lg font-black font-unbounded text-white">
                    {stats.proteinLeftGrams ?? 0}g Left
                  </div>
                </div>
              </div>

              <div className="marble-accent px-5 py-4 rounded-2xl flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold shadow-[0_0_15px_rgba(255,215,0,0.2)]">
                  <i className="fa-solid fa-trophy"></i>
                </div>
                <div>
                  <div className="hud-text text-white/40 text-[8px]">Achievement</div>
                  <div className="text-sm md:text-base font-black font-unbounded text-white">
                    {stats.achievementBadge || "Novice Chef"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Generate Feature Card */}
          <div className="w-full md:w-[450px] relative">
            <div className="relative glass-morphism p-6 md:p-8 rounded-[3rem] border-white/10 card-hover-lift group shadow-2xl">
              <div className="absolute -top-4 -left-4 bg-accent text-white px-4 py-2 rounded-xl hud-text text-[9px] font-black z-20 shadow-xl shadow-accent/40">
                PERSONAL_CHEF
              </div>
              <div className="h-[250px] md:h-[300px] w-full rounded-[2.5rem] overflow-hidden relative mb-6 md:mb-8 bg-charcoal/60 flex flex-col justify-center items-center p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-4 text-2xl">
                  <i className="fa-solid fa-wand-magic-sparkles"></i>
                </div>
                <h3 className="text-xl font-black font-unbounded text-white mb-2">
                  AI Recipe Generator
                </h3>
                <p className="text-xs text-white/50">
                  Generate instant gourmet recipes based on your available pantry ingredients.
                </p>
              </div>
              <button
                onClick={onOpenRecipeGenModal}
                className="w-full bg-white text-charcoal py-4 md:py-5 rounded-[1.8rem] hud-text font-black text-xs hover:bg-accent hover:text-white transition-all flex items-center justify-center space-x-3 group/btn cursor-pointer"
              >
                <span>Generate Recipe</span>
                <i className="fa-solid fa-arrow-right group-hover/btn:translate-x-2 transition-transform"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Plan Timeline */}
      <section id="timeline" className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Today's Plan</h3>
            <p className="hud-text text-white/40 mt-1 font-bold">Your scheduled culinary journey</p>
          </div>
          <button
            onClick={() => setActiveTab("diet_planner")}
            className="text-accent hud-text font-black text-[10px] flex items-center gap-2 hover:underline cursor-pointer"
          >
            <span>EDIT SCHEDULE</span>
            <i className="fa-solid fa-pen-to-square"></i>
          </button>
        </div>

        {todayPlan.length === 0 ? (
          <div className="glass-morphism p-8 rounded-[2.5rem] border-white/5 text-center space-y-3">
            <p className="text-white/50 text-sm">No meal scheduled for today.</p>
            <button
              onClick={() => setActiveTab("diet_planner")}
              className="bg-white/10 hover:bg-white/20 text-white text-xs hud-text font-bold px-4 py-2 rounded-xl transition-all"
            >
              + Create Meal Plan
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {todayPlan.map((item, idx) => (
              <div key={idx} className="glass-morphism p-6 rounded-[2.5rem] border-white/5 relative overflow-hidden group">
                <div className="hud-text text-[9px] text-white/30 mb-2">
                  {item.time || "Scheduled"} // {item.type || "Meal"}
                </div>
                <h4 className="font-black text-lg mb-4 text-white">{item.title}</h4>
                <div className="flex items-center gap-3">
                  <span className="hud-text text-[8px] text-white/40">{item.kcal ? `${item.kcal} KCAL` : "0 KCAL"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quick Actions Grid */}
      <section id="quick-actions" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        <button
          onClick={onOpenRecipeGenModal}
          className="glass-morphism p-6 rounded-[2rem] border-white/5 hover:border-accent/40 group transition-all text-center cursor-pointer"
        >
          <div className="w-14 h-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent mx-auto mb-4 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-wand-magic-sparkles text-xl"></i>
          </div>
          <span className="hud-text text-[10px] font-black block text-white">Generate Recipe</span>
        </button>

        <button
          onClick={onOpenCookingModal}
          className="glass-morphism p-6 rounded-[2rem] border-white/5 hover:border-fresh/40 group transition-all text-center cursor-pointer"
        >
          <div className="w-14 h-14 bg-fresh/10 rounded-2xl flex items-center justify-center text-fresh mx-auto mb-4 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-fire-burner text-xl"></i>
          </div>
          <span className="hud-text text-[10px] font-black block text-white">Start Cooking</span>
        </button>

        <button
          onClick={() => setActiveTab("food_scanner")}
          className="glass-morphism p-6 rounded-[2rem] border-white/5 hover:border-cyan/40 group transition-all text-center cursor-pointer"
        >
          <div className="w-14 h-14 bg-cyan/10 rounded-2xl flex items-center justify-center text-cyan mx-auto mb-4 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-camera-retro text-xl"></i>
          </div>
          <span className="hud-text text-[10px] font-black block text-white">Scan Food</span>
        </button>

        <button
          onClick={onOpenRecipeGenModal}
          className="glass-morphism p-6 rounded-[2rem] border-white/5 hover:border-vivid/40 group transition-all text-center cursor-pointer"
        >
          <div className="w-14 h-14 bg-vivid/10 rounded-2xl flex items-center justify-center text-vivid mx-auto mb-4 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-plus-circle text-xl"></i>
          </div>
          <span className="hud-text text-[10px] font-black block text-white">Add Recipe</span>
        </button>

        <button
          onClick={() => setActiveTab("smart_pantry")}
          className="glass-morphism p-6 rounded-[2rem] border-white/5 hover:border-gold/40 group transition-all text-center cursor-pointer"
        >
          <div className="w-14 h-14 bg-gold/10 rounded-2xl flex items-center justify-center text-gold mx-auto mb-4 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-door-open text-xl"></i>
          </div>
          <span className="hud-text text-[10px] font-black block text-white">Open Pantry</span>
        </button>

        <button
          onClick={() => setActiveTab("diet_planner")}
          className="glass-morphism p-6 rounded-[2rem] border-white/5 hover:border-coral/40 group transition-all text-center cursor-pointer"
        >
          <div className="w-14 h-14 bg-coral/10 rounded-2xl flex items-center justify-center text-coral mx-auto mb-4 group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-calendar-check text-xl"></i>
          </div>
          <span className="hud-text text-[10px] font-black block text-white">Meal Planner</span>
        </button>
      </section>

      {/* Widgets Grid */}
      <section id="widgets" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Continue Cooking */}
        <div className="lg:col-span-8 glass-morphism rounded-[3rem] p-6 md:p-10 border-white/5 relative overflow-hidden min-h-[300px]">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent"></div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Continue Cooking</h3>
              <p className="hud-text text-white/40 mt-1 font-bold">Pick up right where you left off</p>
            </div>
          </div>

          {activeSession ? (
            <div className="glass-morphism p-6 rounded-3xl border-white/10 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8 group hover:bg-white/[0.04] transition-all relative overflow-hidden">
              <div className="flex-1 w-full">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg md:text-xl font-black font-unbounded text-white">
                    {activeSession.recipeTitle || "Cooking Session"}
                  </h4>
                  <span className="text-accent hud-text text-[9px] font-black px-3 py-1 bg-accent/10 rounded-lg">
                    STEP {activeSession.currentStep || 1}/{activeSession.totalSteps || 1}
                  </span>
                </div>
                <p className="text-xs md:text-sm text-white italic mb-4">
                  "{activeSession.task || "Follow the step-by-step instructions..."}"
                </p>
                <button
                  onClick={onOpenCookingModal}
                  className="bg-white text-charcoal px-5 py-3 rounded-xl hud-text font-black text-[10px] hover:bg-accent hover:text-white transition-all shadow-lg cursor-pointer"
                >
                  RESUME COOKING
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-morphism p-8 rounded-3xl border-white/5 text-center space-y-3">
              <p className="text-white/50 text-sm">No active cooking session.</p>
              <button
                onClick={onOpenCookingModal}
                className="bg-white/10 hover:bg-white/20 text-white text-xs hud-text font-bold px-4 py-2 rounded-xl transition-all"
              >
                Explore Recipes
              </button>
            </div>
          )}
        </div>

        {/* Nutrition Overview */}
        <div className="lg:col-span-4 glass-morphism rounded-[3rem] p-6 md:p-10 border-white/5 flex flex-col relative overflow-hidden">
          <div className="flex justify-between items-center mb-6 relative z-10">
            <div>
              <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Today's Nutrition</h3>
              <p className="hud-text text-white/40 mt-1 font-bold">Health_Insight</p>
            </div>
            <div className="w-10 h-10 bg-fresh/10 rounded-xl flex items-center justify-center text-fresh border border-fresh/20">
              <i className="fa-solid fa-apple-whole"></i>
            </div>
          </div>

          <NutritionDonutChart
            kcal={nutrition.calories || 0}
            protein={nutrition.protein || 0}
            carbs={nutrition.carbs || 0}
            fats={nutrition.fats || 0}
            fiber={nutrition.fiber || 0}
          />

          <div className="mt-6 grid grid-cols-2 gap-4 relative z-10">
            <div className="marble-accent p-3 rounded-xl flex items-center gap-3">
              <i className="fa-solid fa-drumstick-bite text-accent"></i>
              <div>
                <div className="text-[10px] font-black leading-none text-white">PROTEIN</div>
                <div className="text-[8px] text-white/40 hud-text">{nutrition.protein || 0}G LOGGED</div>
              </div>
            </div>

            <div className="marble-accent p-3 rounded-xl flex items-center gap-3">
              <i className="fa-solid fa-seedling text-fresh"></i>
              <div>
                <div className="text-[10px] font-black leading-none text-white">CALORIES</div>
                <div className="text-[8px] text-white/40 hud-text">{nutrition.calories || 0} KCAL</div>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Pantry Widget */}
        <div className="lg:col-span-4 glass-morphism rounded-[3rem] p-6 md:p-10 border-white/5 group overflow-hidden relative">
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Smart Pantry</h3>
            <span className="bg-accent/20 text-accent hud-text text-[9px] font-black px-3 py-1 rounded-lg border border-accent/20">
              ALERTS
            </span>
          </div>

          {pantryAlerts.length === 0 ? (
            <div className="text-center py-6 text-white/40 text-xs font-mono">
              All items healthy. No low stock or expiring alerts.
            </div>
          ) : (
            <div className="space-y-3 relative z-10">
              {pantryAlerts.map((item, idx) => (
                <div key={idx} className="marble-accent p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">{item.name}</p>
                    <p className="hud-text text-[8px] text-red-400">{item.alert} ({item.qty})</p>
                  </div>
                  <i className="fa-solid fa-circle-exclamation text-red-500 animate-pulse"></i>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setActiveTab("smart_pantry")}
            className="w-full mt-8 py-5 border border-white/10 rounded-2xl hud-text text-[10px] font-black text-white/40 hover:text-white hover:bg-white/5 transition-all relative z-10 shadow-lg cursor-pointer"
          >
            MANAGE PANTRY
          </button>
        </div>

        {/* Recipe Experiments Grid */}
        <div className="lg:col-span-8 glass-morphism rounded-[3rem] p-6 md:p-10 border-white/5 relative overflow-hidden bg-forest/20">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Public Recipes</h3>
              <p className="hud-text text-white/40 mt-1 font-bold">Community culinary creations</p>
            </div>
          </div>

          {recipeExperiments.length === 0 ? (
            <div className="text-center py-8 text-white/40 text-xs">
              No public recipes available yet. Create and publish your own!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {recipeExperiments.map((recipe, idx) => (
                <div
                  key={idx}
                  onClick={onOpenCookingModal}
                  className="group/card cursor-pointer card-hover-lift"
                >
                  <div className="h-48 rounded-[2rem] overflow-hidden mb-4 relative bg-charcoal/50 flex items-center justify-center">
                    {recipe.image ? (
                      <img
                        className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700"
                        src={recipe.image}
                        alt={recipe.title}
                      />
                    ) : (
                      <i className="fa-solid fa-utensils text-white/20 text-3xl"></i>
                    )}
                  </div>
                  <h4 className="text-sm font-black font-unbounded mb-2 text-white">{recipe.title}</h4>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Decorative Footer Info */}
      <div className="flex flex-col xl:flex-row items-center justify-between pt-12 border-t border-white/5 opacity-40 gap-6">
        <div className="hud-text text-[9px] font-black tracking-[0.4em] text-white">
          © 2026 COOKVERSE // PERSONAL KITCHEN
        </div>
      </div>
    </div>
  );
}
