import React from "react";
import NutritionDonutChart from "./NutritionDonutChart";
import { useAuth } from "../../../context/AuthContext";

export default function KitchenHomeTab({ setActiveTab, onOpenCookingModal, onOpenRecipeGenModal }) {
  const { user } = useAuth();
  const firstName = user?.fullName ? user.fullName.split(" ")[0] : "Sarah";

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
              Good evening {firstName}! <br />
              <span className="vibrant-gradient-text">Your spinach expires tomorrow.</span>
            </h1>
            <p className="text-white/50 text-base md:text-lg max-w-xl leading-relaxed mb-10 font-light">
              Let's make a creamy spinach pasta. I can guide you through it. Ready in 20 minutes with 42g protein.
            </p>

            <div className="flex flex-wrap gap-4 md:gap-6">
              <div className="marble-accent px-5 py-4 rounded-2xl flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent shadow-[0_0_15px_rgba(240,100,24,0.3)]">
                  <i className="fa-solid fa-fire-flame-curved"></i>
                </div>
                <div>
                  <div className="hud-text text-white/40 text-[8px]">Cooking Streak</div>
                  <div className="text-base md:text-lg font-black font-unbounded text-white">12 Days</div>
                </div>
              </div>

              <div className="marble-accent px-5 py-4 rounded-2xl flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-fresh/20 flex items-center justify-center text-fresh shadow-[0_0_15px_rgba(0,255,102,0.2)]">
                  <i className="fa-solid fa-leaf"></i>
                </div>
                <div>
                  <div className="hud-text text-white/40 text-[8px]">Protein Goal</div>
                  <div className="text-base md:text-lg font-black font-unbounded text-white">42g Left</div>
                </div>
              </div>

              <div className="marble-accent px-5 py-4 rounded-2xl flex items-center space-x-4">
                <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold shadow-[0_0_15px_rgba(255,215,0,0.2)]">
                  <i className="fa-solid fa-trophy"></i>
                </div>
                <div>
                  <div className="hud-text text-white/40 text-[8px]">Achievement</div>
                  <div className="text-sm md:text-base font-black font-unbounded text-white">Protein Master</div>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Chef Pick Feature Card */}
          <div className="w-full md:w-[450px] relative">
            <div className="relative glass-morphism p-6 md:p-8 rounded-[3rem] border-white/10 card-hover-lift group shadow-2xl">
              <div className="absolute -top-4 -left-4 bg-accent text-white px-4 py-2 rounded-xl hud-text text-[9px] font-black z-20 shadow-xl shadow-accent/40">
                PERSONAL_CHEF_PICK
              </div>
              <div className="h-[300px] md:h-[380px] w-full rounded-[2.5rem] overflow-hidden relative mb-6 md:mb-8">
                <div className="steam opacity-30"></div>
                <img
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_26723ba6ee_9d22f77bdbac2018.png"
                  alt="gourmet creamy spinach pasta with toasted pine nuts"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal to-transparent opacity-80"></div>
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex gap-2 mb-3">
                    <span className="hud-text text-[8px] bg-white/10 backdrop-blur px-2 py-1 rounded">20 MIN</span>
                    <span className="hud-text text-[8px] bg-accent/20 backdrop-blur px-2 py-1 rounded text-accent">42G PROTEIN</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black font-unbounded text-white">
                    Spinach & Nut Cream Pasta
                  </h3>
                </div>
              </div>
              <button
                onClick={onOpenCookingModal}
                className="w-full bg-white text-charcoal py-4 md:py-5 rounded-[1.8rem] hud-text font-black text-xs hover:bg-accent hover:text-white transition-all flex items-center justify-center space-x-3 group/btn cursor-pointer"
              >
                <span>Cook Now</span>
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
            <h3 class="text-2xl font-black font-unbounded text-white tracking-tight">Today's Plan</h3>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="glass-morphism p-6 rounded-[2.5rem] border-white/5 relative overflow-hidden group">
            <div className="absolute top-4 right-6 text-fresh opacity-40">
              <i className="fa-solid fa-circle-check"></i>
            </div>
            <div className="hud-text text-[9px] text-white/30 mb-2">08:30 AM // Breakfast</div>
            <h4 className="font-black text-lg mb-4 text-white">Protein Oats</h4>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_e2d24f7a64_e74eb92f84d315d1.png"
                  alt="bowl of oatmeal with berries"
                />
              </div>
              <span className="hud-text text-[8px] text-white/40">340 KCAL</span>
            </div>
          </div>

          <div className="glass-morphism p-6 rounded-[2.5rem] border-accent/20 bg-accent/5 relative overflow-hidden group border-2">
            <div className="absolute top-4 right-6 text-accent animate-pulse">
              <i className="fa-solid fa-clock"></i>
            </div>
            <div className="hud-text text-[9px] text-accent mb-2">01:00 PM // Lunch</div>
            <h4 className="font-black text-lg mb-4 text-white">Butter Paneer</h4>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_9896e34038_b5385a028b9b9b90.png"
                  alt="creamy butter paneer curry"
                />
              </div>
              <span className="hud-text text-[8px] text-accent font-bold">CURRENT</span>
            </div>
          </div>

          <div className="glass-morphism p-6 rounded-[2.5rem] border-white/5 relative overflow-hidden group">
            <div className="hud-text text-[9px] text-white/30 mb-2">04:30 PM // Snack</div>
            <h4 className="font-black text-lg mb-4 text-white">Greek Yogurt</h4>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_ecdfa1ccf1_293b600b0792c843.png"
                  alt="greek yogurt with honey"
                />
              </div>
              <span className="hud-text text-[8px] text-white/40">180 KCAL</span>
            </div>
          </div>

          <div className="glass-morphism p-6 rounded-[2.5rem] border-white/5 relative overflow-hidden group">
            <div className="hud-text text-[9px] text-white/30 mb-2">08:00 PM // Dinner</div>
            <h4 className="font-black text-lg mb-4 text-white">Spinach Pasta</h4>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden">
                <img
                  className="w-full h-full object-cover"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_14677e3c95_b79343e769851cc7.png"
                  alt="spinach pasta"
                />
              </div>
              <span className="hud-text text-[8px] text-white/40">520 KCAL</span>
            </div>
          </div>
        </div>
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
        <div className="lg:col-span-8 glass-morphism rounded-[3rem] p-6 md:p-10 border-white/5 relative overflow-hidden min-h-[400px]">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent"></div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Continue Cooking</h3>
              <p className="hud-text text-white/40 mt-1 font-bold">Pick up right where you left off</p>
            </div>
            <div className="flex gap-2">
              <span className="bg-fresh/10 text-fresh text-[8px] hud-text font-black px-3 py-1.5 rounded-full border border-fresh/20 flex items-center gap-2">
                <i className="fa-solid fa-stopwatch"></i>
                <span>KITCHEN TIMER: 12:40</span>
              </span>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-morphism p-6 rounded-3xl border-white/10 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8 group hover:bg-white/[0.04] transition-all relative overflow-hidden">
              <div className="steam opacity-20"></div>
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden relative shrink-0 shadow-xl">
                <img
                  className="w-full h-full object-cover"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_d633a49b9d_727dbba95d37080e.png"
                  alt="pesto pasta"
                />
              </div>
              <div className="flex-1 w-full">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg md:text-xl font-black font-unbounded text-white">Pesto Gnocchi</h4>
                  <span className="text-accent hud-text text-[9px] font-black px-3 py-1 bg-accent/10 rounded-lg">
                    STEP 4/12
                  </span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-4">
                  <div className="w-[33%] h-full bg-accent shadow-[0_0_10px_#F06418]"></div>
                </div>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <p className="text-xs text-white/60 mb-1 font-bold">Current Task:</p>
                    <p className="text-xs md:text-sm text-white italic">"Sauté minced garlic until golden brown..."</p>
                  </div>
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between">
                    <span className="hud-text text-[8px] text-white/40">
                      <i className="fa-solid fa-clock mr-1"></i>8 MIN LEFT
                    </span>
                    <button
                      onClick={onOpenCookingModal}
                      className="bg-white text-charcoal px-5 py-3 rounded-xl hud-text font-black text-[10px] hover:bg-accent hover:text-white transition-all shadow-lg cursor-pointer"
                    >
                      RESUME COOKING
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-morphism p-6 rounded-3xl border-white/5 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8 group hover:bg-white/[0.02] transition-all opacity-60">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden relative shrink-0">
                <img
                  className="w-full h-full object-cover"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_764661d9c6_a6c9793887aaa98c.png"
                  alt="quinoa bowl"
                />
              </div>
              <div className="flex-1 w-full">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg md:text-xl font-black font-unbounded text-white">Quinoa Bowl</h4>
                  <span className="text-white/40 hud-text text-[9px] font-black px-3 py-1 bg-white/5 rounded-lg">
                    PAUSED
                  </span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-4">
                  <div className="w-[85%] h-full bg-white/20"></div>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-white/40 italic">Ingredients completed: 14/16</p>
                  <button
                    onClick={onOpenCookingModal}
                    className="bg-white/10 text-white/40 px-5 py-2 rounded-xl hud-text font-black text-[9px] border border-white/5 hover:text-white hover:bg-white/20 transition-all cursor-pointer"
                  >
                    RESTART SESSION
                  </button>
                </div>
              </div>
            </div>
          </div>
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

          <NutritionDonutChart kcal={1840} protein={142} carbs={185} fats={45} fiber={12} />

          <div className="mt-6 grid grid-cols-2 gap-4 relative z-10">
            <div className="marble-accent p-3 rounded-xl flex items-center gap-3">
              <i className="fa-solid fa-drumstick-bite text-accent"></i>
              <div>
                <div className="text-[10px] font-black leading-none text-white">PROTEIN</div>
                <div className="text-[8px] text-white/40 hud-text">142G / 150G</div>
              </div>
            </div>

            <div className="marble-accent p-3 rounded-xl flex items-center gap-3">
              <i className="fa-solid fa-seedling text-fresh"></i>
              <div>
                <div className="text-[10px] font-black leading-none text-white">VEGGIES</div>
                <div className="text-[8px] text-white/40 hud-text">5 SERVINGS</div>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Pantry Widget */}
        <div className="lg:col-span-4 glass-morphism rounded-[3rem] p-6 md:p-10 border-white/5 group overflow-hidden relative">
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Smart Pantry</h3>
            <span className="bg-accent/20 text-accent hud-text text-[9px] font-black px-3 py-1 rounded-lg border border-accent/20">
              CABINET
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 relative z-10 mb-8">
            <div className="pantry-jar p-4 flex flex-col items-center text-center">
              <div className="w-12 h-16 relative mb-3 opacity-80">
                <img
                  className="w-full h-full object-contain"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_73a958865f_811fb1d16c1770ca.png"
                  alt="olive oil"
                />
              </div>
              <p className="text-[10px] font-bold mb-1 text-white">Olive Oil</p>
              <div className="w-full h-1 bg-white/10 rounded-full mt-auto">
                <div className="w-[15%] h-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
              </div>
            </div>

            <div className="pantry-jar p-4 flex flex-col items-center text-center">
              <div className="w-12 h-16 relative mb-3 opacity-80">
                <img
                  className="w-full h-full object-contain"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_9200f492ce_2819c2d179d71a12.png"
                  alt="pink salt"
                />
              </div>
              <p className="text-[10px] font-bold mb-1 text-white">Pink Salt</p>
              <div className="w-full h-1 bg-white/10 rounded-full mt-auto">
                <div className="w-[85%] h-full bg-fresh"></div>
              </div>
            </div>
          </div>

          <div className="space-y-4 relative z-10">
            <div className="marble-accent p-4 rounded-2xl flex items-center justify-between group-hover:border-accent/20 transition-all">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-xl overflow-hidden shadow-inner">
                  <img
                    className="w-full h-full object-cover"
                    src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_fbda60dc98_143c013111e93367.png"
                    alt="baby spinach"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Baby Spinach</p>
                  <p className="hud-text text-[8px] text-red-400">Expires Tomorrow</p>
                </div>
              </div>
              <i className="fa-solid fa-circle-exclamation text-red-500 animate-pulse"></i>
            </div>
          </div>

          <button
            onClick={() => setActiveTab("smart_pantry")}
            className="w-full mt-8 py-5 border border-white/10 rounded-2xl hud-text text-[10px] font-black text-white/40 hover:text-white hover:bg-white/5 transition-all relative z-10 shadow-lg cursor-pointer"
          >
            AUTO-RESTOCK
          </button>
        </div>

        {/* Recipe Experiments Grid */}
        <div className="lg:col-span-8 glass-morphism rounded-[3rem] p-6 md:p-10 border-white/5 relative overflow-hidden bg-forest/20">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-2xl font-black font-unbounded text-white tracking-tight">Recipe Experiments</h3>
              <p className="hud-text text-white/40 mt-1 font-bold">New flavors to explore this week</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div
              onClick={onOpenCookingModal}
              className="group/card cursor-pointer card-hover-lift"
            >
              <div className="h-48 rounded-[2rem] overflow-hidden mb-4 relative">
                <img
                  className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_2b5ef0f956_ba2493578e60eea5.png"
                  alt="butter paneer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal to-transparent opacity-60"></div>
                <div className="absolute top-4 right-4 bg-white/10 backdrop-blur px-3 py-1 rounded-full hud-text text-[8px] font-bold text-white">
                  EASY
                </div>
              </div>
              <h4 className="text-sm font-black font-unbounded mb-2 text-white">Butter Paneer</h4>
              <div className="flex items-center justify-between text-[8px] hud-text text-white/40 font-bold">
                <span>420 KCAL</span>
                <span>18G PROTEIN</span>
                <span>25 MIN</span>
              </div>
            </div>

            <div
              onClick={onOpenCookingModal}
              className="group/card cursor-pointer card-hover-lift"
            >
              <div className="h-48 rounded-[2rem] overflow-hidden mb-4 relative">
                <img
                  className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_afc6c6070e_3e5e4ae36dd7a4a3.png"
                  alt="thai red curry"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal to-transparent opacity-60"></div>
                <div className="absolute top-4 right-4 bg-white/10 backdrop-blur px-3 py-1 rounded-full hud-text text-[8px] font-bold text-white">
                  MEDIUM
                </div>
              </div>
              <h4 className="text-sm font-black font-unbounded mb-2 text-white">Thai Red Curry</h4>
              <div className="flex items-center justify-between text-[8px] hud-text text-white/40 font-bold">
                <span>580 KCAL</span>
                <span>24G PROTEIN</span>
                <span>35 MIN</span>
              </div>
            </div>

            <div
              onClick={onOpenCookingModal}
              className="group/card cursor-pointer card-hover-lift"
            >
              <div className="h-48 rounded-[2rem] overflow-hidden mb-4 relative">
                <img
                  className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-700"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_bb4d4f6421_986aa6b5b5cae002.png"
                  alt="mushroom risotto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal to-transparent opacity-60"></div>
                <div className="absolute top-4 right-4 bg-white/10 backdrop-blur px-3 py-1 rounded-full hud-text text-[8px] font-bold text-white">
                  HARD
                </div>
              </div>
              <h4 className="text-sm font-black font-unbounded mb-2 text-white">Mushroom Risotto</h4>
              <div className="flex items-center justify-between text-[8px] hud-text text-white/40 font-bold">
                <span>450 KCAL</span>
                <span>12G PROTEIN</span>
                <span>45 MIN</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Decorative Footer Info */}
      <div className="flex flex-col xl:flex-row items-center justify-between pt-12 border-t border-white/5 opacity-40 gap-6">
        <div className="flex flex-wrap items-center space-x-6 md:space-x-12">
          <div className="flex items-center space-x-3 hud-text text-[9px] font-black text-white">
            <i className="fa-solid fa-leaf"></i>
            <span>Pantry: Healthy</span>
          </div>
          <div className="flex items-center space-x-3 hud-text text-[9px] font-black text-white">
            <i className="fa-solid fa-utensils"></i>
            <span>1 Meal Remaining</span>
          </div>
          <div className="flex items-center space-x-3 hud-text text-[9px] font-black text-white">
            <i className="fa-solid fa-heart"></i>
            <span>Great job today!</span>
          </div>
        </div>
        <div className="hud-text text-[9px] font-black tracking-[0.4em] text-white">
          © 2026 COOKVERSE // PERSONAL KITCHEN
        </div>
      </div>
    </div>
  );
}
