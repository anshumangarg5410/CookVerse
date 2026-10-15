import React, { useState, useEffect } from "react";
import {
  Calendar,
  Plus,
  Sparkles,
  Trash2,
  Clock,
  Flame,
  CheckCircle2,
  ShoppingCart,
  ArrowRight,
  Edit2,
  Check,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import { fetchSyncData, syncMealPlan, addShoppingItem } from "../services/syncService";

export default function MealPlannerPage() {
  const { isDark } = useTheme();

  const [meals, setMeals] = useState({
    Mon: {
      breakfast: "Avocado & Poached Egg Toast",
      lunch: "Mediterranean Salmon Bowl",
      dinner: "Creamy Tomato & Basil Penne",
    },
    Tue: {
      breakfast: "Greek Yogurt Berry Parfait",
      lunch: "Quinoa Harvest Salad",
      dinner: "Grilled Herb Chicken Breast",
    },
    Wed: {
      breakfast: "Golden Oats with Chia & Honey",
      lunch: "Asian Sesame Tofu Stir-Fry",
      dinner: "Steamed Sea Bass with Veggies",
    },
    Thu: {
      breakfast: "Protein Banana Smoothie",
      lunch: "Turkey Avocado Wrap",
      dinner: "Vegetable Lentil Curry",
    },
    Fri: {
      breakfast: "Scrambled Eggs & Sourdough",
      lunch: "Chicken Caesar Power Bowl",
      dinner: "Wood-Fired Veggie Pizza",
    },
    Sat: {
      breakfast: "Buttermilk Protein Pancakes",
      lunch: "Salmon Poke Bowl",
      dinner: "Herb Crusted Lamb Chops",
    },
    Sun: {
      breakfast: "Berry Acai Breakfast Bowl",
      lunch: "Mediterranean Mezze Platter",
      dinner: "Slow-Cooked Beef Stew",
    },
  });

  const [editingSlot, setEditingSlot] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [syncToast, setSyncToast] = useState("");

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [selectedDay, setSelectedDay] = useState("Mon");

  useEffect(() => {
    let isMounted = true;
    fetchSyncData().then((res) => {
      if (isMounted && res.success && res.data?.mealPlan && Object.keys(res.data.mealPlan).length > 0) {
        setMeals(res.data.mealPlan);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleStartEdit = (mealType) => {
    setEditingSlot(mealType);
    setEditingText(meals[selectedDay]?.[mealType] || "");
  };

  const handleSaveEdit = async (mealType) => {
    if (!editingText.trim()) {
      setEditingSlot(null);
      return;
    }
    const updatedMeals = {
      ...meals,
      [selectedDay]: {
        ...(meals[selectedDay] || {}),
        [mealType]: editingText.trim(),
      },
    };
    setMeals(updatedMeals);
    setEditingSlot(null);
    await syncMealPlan(updatedMeals);
    showToast("Meal plan updated & synced!");
  };

  const handleGenerateGroceryList = async () => {
    const currentMeals = meals[selectedDay];
    if (!currentMeals) return;
    const itemsToAdd = [
      currentMeals.breakfast,
      currentMeals.lunch,
      currentMeals.dinner,
    ].filter(Boolean);

    for (const item of itemsToAdd) {
      await addShoppingItem({ name: `${item} Ingredients`, category: "Produce" });
    }
    showToast("Planned meals added to your Smart Shopping List!");
  };

  const showToast = (msg) => {
    setSyncToast(msg);
    setTimeout(() => setSyncToast(""), 3500);
  };

  return (
    <FeatureLayout
      title="Weekly Meal Planner"
      subtitle="Organize your weekly breakfast, lunch, and dinner to save time, reduce food waste, and hit nutritional goals."
      badgeText="AI Smart Planner"
      badgeColor="text-[#22C55E] bg-[#22C55E]/15"
    >
      {/* Toast alert */}
      {syncToast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-500 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" /> {syncToast}
        </div>
      )}

      {/* ── Day Selector Pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              selectedDay === day
                ? "bg-[#22C55E] text-white shadow-lg shadow-emerald-500/25 scale-105"
                : isDark
                ? "bg-white/[0.08] hover:bg-white/[0.14] text-white/80"
                : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* ── Day Plan Overview Card ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {["breakfast", "lunch", "dinner"].map((mealType) => {
          const isEditing = editingSlot === mealType;
          return (
            <div
              key={mealType}
              className={`rounded-3xl p-6 border flex flex-col justify-between transition-all ${
                isDark
                  ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                  : "bg-white border-slate-200 shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#22C55E]">
                    {mealType}
                  </span>
                  <span className="text-xs opacity-60">~450 kcal</span>
                </div>

                {isEditing ? (
                  <div className="space-y-3 mb-4">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl text-sm border outline-none ${
                        isDark
                          ? "bg-black/30 border-emerald-500 text-white"
                          : "bg-slate-50 border-emerald-500 text-slate-900"
                      }`}
                      placeholder="Enter recipe or dish..."
                      autoFocus
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(mealType)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSlot(null)}
                        className="px-3 py-1.5 rounded-lg bg-black/20 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg font-bold mb-2 capitalize">
                      {meals[selectedDay]?.[mealType] || "No meal scheduled"}
                    </h3>
                    <p className="text-xs opacity-70 mb-6">
                      Fresh ingredients prepped and optimized for balanced energy and nutrition.
                    </p>
                  </>
                )}
              </div>

              {!isEditing && (
                <div className="flex items-center justify-between pt-4 border-t border-black/5 dark:border-white/5">
                  <span className="text-xs font-medium text-emerald-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Planned
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(mealType)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" /> Edit Meal
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Auto-Generate Shopping List Bar ── */}
      <div
        className={`rounded-3xl p-6 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isDark
            ? "bg-gradient-to-r from-emerald-950/40 to-[#161A24] border-emerald-500/20 text-white"
            : "bg-gradient-to-r from-emerald-50 to-white border-emerald-200 text-slate-900 shadow-sm"
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#22C55E] flex items-center justify-center text-white shrink-0 shadow-md">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold">Sync with Smart Grocery List</h4>
            <p className="text-xs opacity-75">
              Automatically calculate ingredients for your planned meals and create a shopping checklist.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateGroceryList}
          className="px-6 py-3 rounded-full font-bold text-xs sm:text-sm bg-[#22C55E] hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 transition-all cursor-pointer whitespace-nowrap"
        >
          Generate Grocery List →
        </button>
      </div>
    </FeatureLayout>
  );
}
