import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ShoppingCart,
  Plus,
  Trash2,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Calendar,
  Zap,
  Lightbulb,
  ArrowRight,
  ShoppingBag,
  Grid,
  Leaf,
  ScanLine,
  CookingPot,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import {
  fetchSyncData,
  syncShoppingList,
} from "../services/syncService";

// Standard categories matching CookVerse supermarket aisles
const CATEGORIES = [
  "Vegetables & Fruits",
  "Dairy & Eggs",
  "Pantry & Spices",
  "Bakery & Grains",
  "Meat & Seafood",
  "Other",
];

// Reference items matching the CookVerse shopping list design
const INITIAL_DEMO_ITEMS = [
  { id: "s1", name: "Tomatoes", category: "Vegetables & Fruits", quantity: "4 pcs", checked: true },
  { id: "s2", name: "Onions", category: "Vegetables & Fruits", quantity: "2 pcs", checked: false },
  { id: "s3", name: "Spinach", category: "Vegetables & Fruits", quantity: "1 bunch", checked: false },
  { id: "s4", name: "Milk", category: "Dairy & Eggs", quantity: "1 L", checked: false },
  { id: "s5", name: "Paneer", category: "Dairy & Eggs", quantity: "200 g", checked: false },
  { id: "s6", name: "Eggs", category: "Dairy & Eggs", quantity: "6 pcs", checked: false },
  { id: "s7", name: "Olive oil", category: "Pantry & Spices", quantity: "1 bottle", checked: false },
  { id: "s8", name: "Turmeric powder", category: "Pantry & Spices", quantity: "1 pack", checked: false },
  { id: "s9", name: "Basmati rice", category: "Pantry & Spices", quantity: "1 kg", checked: false },
];

// Helper to assign a fitting emoji icon based on ingredient name
function getIngredientEmoji(name = "") {
  const n = name.toLowerCase();
  if (n.includes("tomato")) return "🍅";
  if (n.includes("onion")) return "🧅";
  if (n.includes("spinach") || n.includes("lettuce") || n.includes("kale")) return "🥬";
  if (n.includes("garlic")) return "🧄";
  if (n.includes("potato")) return "🥔";
  if (n.includes("carrot")) return "🥕";
  if (n.includes("broccoli")) return "🥦";
  if (n.includes("avocado")) return "🥑";
  if (n.includes("milk")) return "🥛";
  if (n.includes("paneer") || n.includes("cheese")) return "🧀";
  if (n.includes("egg")) return "🥚";
  if (n.includes("yogurt") || n.includes("curd")) return "🥣";
  if (n.includes("butter")) return "🧈";
  if (n.includes("oil")) return "🫒";
  if (n.includes("turmeric") || n.includes("spice") || n.includes("pepper") || n.includes("salt")) return "🧂";
  if (n.includes("rice")) return "🍚";
  if (n.includes("pasta") || n.includes("noodle") || n.includes("spaghetti")) return "🍝";
  if (n.includes("bread") || n.includes("baguette") || n.includes("flour")) return "🥖";
  if (n.includes("chicken") || n.includes("meat") || n.includes("salmon") || n.includes("fish")) return "🥩";
  if (n.includes("apple") || n.includes("banana") || n.includes("berry") || n.includes("fruit")) return "🍎";
  return "🥗";
}

// Helper to auto-categorize ingredients if not explicitly chosen
function guessCategory(name = "") {
  const n = name.toLowerCase();
  if (
    n.includes("tomato") ||
    n.includes("onion") ||
    n.includes("spinach") ||
    n.includes("garlic") ||
    n.includes("potato") ||
    n.includes("carrot") ||
    n.includes("broccoli") ||
    n.includes("avocado") ||
    n.includes("apple") ||
    n.includes("banana") ||
    n.includes("fruit") ||
    n.includes("veg")
  ) {
    return "Vegetables & Fruits";
  }
  if (
    n.includes("milk") ||
    n.includes("paneer") ||
    n.includes("cheese") ||
    n.includes("egg") ||
    n.includes("yogurt") ||
    n.includes("butter") ||
    n.includes("cream")
  ) {
    return "Dairy & Eggs";
  }
  if (
    n.includes("rice") ||
    n.includes("bread") ||
    n.includes("pasta") ||
    n.includes("flour") ||
    n.includes("oat") ||
    n.includes("noodle")
  ) {
    return "Bakery & Grains";
  }
  if (
    n.includes("chicken") ||
    n.includes("meat") ||
    n.includes("fish") ||
    n.includes("salmon") ||
    n.includes("prawn") ||
    n.includes("beef")
  ) {
    return "Meat & Seafood";
  }
  return "Pantry & Spices";
}

export default function ShoppingListPage() {
  const { isDark } = useTheme();

  // State management: Seed with reference items to match initial design
  const [items, setItems] = useState(INITIAL_DEMO_ITEMS);
  const [newItemName, setNewItemName] = useState("");
  const [newQuantity, setNewQuantity] = useState("1");
  const [newUnit, setNewUnit] = useState("pcs");
  const [newCategory, setNewCategory] = useState("Vegetables & Fruits");
  const [collapsedCategories, setCollapsedCategories] = useState({});

  // 1. Initial Load: Fetch from shared backend sync API
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const res = await fetchSyncData();
        if (isMounted && res?.success && Array.isArray(res.data?.shoppingList) && res.data.shoppingList.length > 0) {
          setItems(res.data.shoppingList);
        }
      } catch (_err) {
        // Silently preserve demo items on network failure
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Helper to persist list to backend
  const persistItems = async (updatedItems) => {
    setItems(updatedItems);
    try {
      await syncShoppingList(updatedItems);
    } catch (_err) {
      // Silently fall back to local state
    }
  };

  // Group items by category
  const groupedItems = useMemo(() => {
    const map = {};
    CATEGORIES.forEach((cat) => {
      map[cat] = [];
    });

    items.forEach((item) => {
      const cat = item.category && CATEGORIES.includes(item.category) ? item.category : "Other";
      if (!map[cat]) map[cat] = [];
      map[cat].push(item);
    });

    return map;
  }, [items]);

  // Total and completed calculations
  const totalItems = items.length;
  const completedItems = items.filter((i) => i.checked).length;
  const activeCategoriesCount = Object.keys(groupedItems).filter(
    (cat) => groupedItems[cat].length > 0
  ).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Toggle item checkbox
  const handleToggleItem = (id) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    persistItems(updated);
  };

  // Delete single item
  const handleDeleteItem = (id, name) => {
    const updated = items.filter((item) => item.id !== id);
    persistItems(updated);
    toast.success(`Removed "${name}" from shopping list`);
  };

  // Add new item
  const handleAddItem = (e) => {
    if (e) e.preventDefault();
    const trimmed = newItemName.trim();
    if (!trimmed) {
      toast.error("Please enter an ingredient name");
      return;
    }

    const assignedCategory =
      newCategory !== "Auto" ? newCategory : guessCategory(trimmed);
    const quantityDisplay = `${newQuantity} ${newUnit}`.trim();

    const newItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: trimmed,
      category: assignedCategory,
      quantity: quantityDisplay,
      checked: false,
    };

    const updated = [newItem, ...items];
    persistItems(updated);
    setNewItemName("");
    toast.success(`Added "${trimmed}" to ${assignedCategory}`);
  };

  // Clear completed items
  const handleClearCompleted = () => {
    if (completedItems === 0) {
      toast.info("No completed items to clear");
      return;
    }
    const updated = items.filter((item) => !item.checked);
    persistItems(updated);
    toast.success(`Cleared ${completedItems} completed item${completedItems > 1 ? "s" : ""}`);
  };

  // Reset / Seed sample items
  const handleResetSample = () => {
    persistItems(INITIAL_DEMO_ITEMS);
    toast.success("Loaded sample supermarket list");
  };

  // Toggle category collapse
  const toggleCategoryCollapse = (cat) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  return (
    <DashboardLayout>
      {() => (
        <div className="space-y-6 pb-12">
          {/* ── Main Layout: Left Shopping List (8 cols), Right Companion Cards (4 cols) ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start">
            {/* ══════════════════════════════════════════════════════════════
                LEFT WORKSPACE: SHOPPING LIST (lg:col-span-8)
               ══════════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-8 space-y-6">
              {/* 1. Header Section */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shadow-sm ${
                      isDark
                        ? "bg-[#251D17] text-[#FF7A38] border border-[#3E3024]"
                        : "bg-[#FFF4EC] text-[#FF6422] border border-[#FFE1CF]"
                    }`}
                  >
                    <ShoppingCart className="w-6 h-6" />
                  </div>
                  <div>
                    <h1
                      className={`text-2xl sm:text-3xl font-extrabold font-heading tracking-tight ${
                        isDark ? "text-[#FFF8EF]" : "text-stone-900"
                      }`}
                    >
                      Shopping List
                    </h1>
                    <p
                      className={`text-xs sm:text-sm mt-0.5 ${
                        isDark ? "text-stone-400" : "text-stone-500"
                      }`}
                    >
                      Everything you need for your next delicious meal.
                    </p>
                  </div>
                </div>

                {/* Reset demo action if needed */}
                {totalItems === 0 && (
                  <button
                    type="button"
                    onClick={handleResetSample}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isDark
                        ? "bg-[#1E1813] border-[#382F26] text-stone-300 hover:text-white"
                        : "bg-white border-stone-200 text-stone-600 hover:text-stone-900 shadow-sm"
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#FF6422]" />
                    Load Sample List
                  </button>
                )}
              </div>

              {/* 2. Top Summary & Actions Bar */}
              <div
                className={`p-3.5 sm:p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 shadow-xs transition-colors ${
                  isDark
                    ? "bg-[#1A1511] border-[#332A22]"
                    : "bg-white border-[#EFE5D8]"
                }`}
              >
                <div className="flex items-center gap-4 sm:gap-6 divide-x divide-stone-200 dark:divide-stone-800">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                    <ShoppingBag className="w-4 h-4 text-[#FF6422]" />
                    <span className={isDark ? "text-white" : "text-stone-900"}>
                      <strong className="font-bold">{totalItems}</strong> items
                    </span>
                  </div>

                  <div className="pl-4 sm:pl-6 flex items-center gap-2 text-xs sm:text-sm font-semibold">
                    <Grid className="w-4 h-4 text-emerald-500" />
                    <span className={isDark ? "text-white" : "text-stone-900"}>
                      <strong className="font-bold">{activeCategoriesCount}</strong> categories
                    </span>
                  </div>
                </div>

                {/* Clear Completed Action */}
                <button
                  type="button"
                  onClick={handleClearCompleted}
                  disabled={completedItems === 0}
                  className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    completedItems > 0
                      ? "text-[#FF6422] hover:text-[#E05315]"
                      : isDark
                      ? "text-stone-500"
                      : "text-stone-400"
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear completed</span>
                </button>
              </div>

              {/* 3. Add Item Form Card */}
              <form
                onSubmit={handleAddItem}
                className={`p-2.5 sm:p-3 rounded-2xl border flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shadow-xs transition-colors ${
                  isDark
                    ? "bg-[#1E1813] border-[#382F26]"
                    : "bg-white border-[#EFE5D8]"
                }`}
              >
                {/* Input with Leaf Icon */}
                <div className="relative flex-1 flex items-center min-w-0">
                  <Leaf className="w-4 h-4 text-emerald-500 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Add an ingredient (e.g. tomatoes)"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all focus:outline-none ${
                      isDark
                        ? "bg-[#16120E] text-white placeholder-stone-500 focus:ring-1 focus:ring-[#FF6422]"
                        : "bg-[#FAF7F2] text-stone-900 placeholder-stone-400 focus:ring-1 focus:ring-[#FF6422]"
                    }`}
                  />
                </div>

                {/* Quantity & Unit Selectors */}
                <div className="flex items-center gap-2">
                  <select
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value)}
                    className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer focus:outline-none ${
                      isDark
                        ? "bg-[#16120E] border-[#382F26] text-white"
                        : "bg-[#FAF7F2] border-stone-200 text-stone-800"
                    }`}
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                      <option key={num} value={num}>
                        {num}
                      </option>
                    ))}
                  </select>

                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer focus:outline-none ${
                      isDark
                        ? "bg-[#16120E] border-[#382F26] text-white"
                        : "bg-[#FAF7F2] border-stone-200 text-stone-800"
                    }`}
                  >
                    <option value="pcs">pcs</option>
                    <option value="pack">pack</option>
                    <option value="bunch">bunch</option>
                    <option value="g">g</option>
                    <option value="kg">kg</option>
                    <option value="L">L</option>
                    <option value="bottle">bottle</option>
                  </select>

                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className={`hidden md:block px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer focus:outline-none ${
                      isDark
                        ? "bg-[#16120E] border-[#382F26] text-white"
                        : "bg-[#FAF7F2] border-stone-200 text-stone-800"
                    }`}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  {/* Add Button */}
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-[#FF5E1A] to-[#FF7E3D] hover:from-[#F05310] hover:to-[#FF6F2B] shadow-md shadow-orange-500/25 transition-all cursor-pointer flex-shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add item</span>
                  </button>
                </div>
              </form>

              {/* 4. Category Lists / Empty State */}
              {totalItems === 0 ? (
                /* ── Empty State View featuring the shopping list clipart ── */
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-8 sm:p-12 rounded-3xl border text-center flex flex-col items-center justify-center transition-all ${
                    isDark
                      ? "bg-[#1A1511] border-[#332A22]"
                      : "bg-white border-[#EFE5D8] shadow-xs"
                  }`}
                >
                  <div className="relative mb-4 max-w-[260px] sm:max-w-[300px]">
                    <img
                      src="/shoppingListpngList.png"
                      alt="CookVerse Shopping Cart Clipart"
                      className="w-full h-auto object-contain drop-shadow-md select-none"
                    />
                  </div>

                  <h3
                    className={`text-xl sm:text-2xl font-extrabold font-heading ${
                      isDark ? "text-white" : "text-stone-900"
                    }`}
                  >
                    Your Shopping List is Empty
                  </h3>

                  <p
                    className={`text-xs sm:text-sm max-w-md mt-1.5 mb-6 ${
                      isDark ? "text-stone-400" : "text-stone-500"
                    }`}
                  >
                    Add ingredients from your favorite recipes, meal plans, or enter your grocery items manually above.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetSample}
                      className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-[#FF5E1A] to-[#FF7E3D] hover:from-[#F05310] hover:to-[#FF6F2B] shadow-md shadow-orange-500/25 transition-all cursor-pointer"
                    >
                      Load Sample Items
                    </button>
                    <Link
                      to="/recipes"
                      className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm border transition-all cursor-pointer ${
                        isDark
                          ? "bg-[#251E17] border-[#3D3125] text-stone-200 hover:text-white"
                          : "bg-stone-100 border-stone-200 text-stone-700 hover:text-stone-900"
                      }`}
                    >
                      Explore Recipes
                    </Link>
                  </div>
                </motion.div>
              ) : (
                /* ── Category Accordions ── */
                <div className="space-y-4">
                  {CATEGORIES.map((category) => {
                    const categoryItems = groupedItems[category] || [];
                    if (categoryItems.length === 0) return null;

                    const isCollapsed = !!collapsedCategories[category];

                    return (
                      <div
                        key={category}
                        className={`rounded-2xl border overflow-hidden shadow-xs transition-colors ${
                          isDark
                            ? "bg-[#1A1511] border-[#332A22]"
                            : "bg-white border-[#EFE5D8]"
                        }`}
                      >
                        {/* Category Header Row */}
                        <button
                          type="button"
                          onClick={() => toggleCategoryCollapse(category)}
                          className={`w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                            isDark ? "hover:bg-[#221B15]" : "hover:bg-[#FAF7F2]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-base sm:text-lg">
                              {category === "Vegetables & Fruits"
                                ? "🥬"
                                : category === "Dairy & Eggs"
                                ? "🥛"
                                : category === "Pantry & Spices"
                                ? "🧂"
                                : category === "Bakery & Grains"
                                ? "🥖"
                                : category === "Meat & Seafood"
                                ? "🥩"
                                : "📦"}
                            </span>
                            <span
                              className={`text-sm sm:text-base font-bold font-heading ${
                                isDark ? "text-white" : "text-stone-900"
                              }`}
                            >
                              {category}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                isDark
                                  ? "bg-[#183424] text-[#4ADE80]"
                                  : "bg-[#EAF5E9] text-[#2E8B57]"
                              }`}
                            >
                              {categoryItems.length} item{categoryItems.length > 1 ? "s" : ""}
                            </span>
                          </div>

                          <div className={isDark ? "text-stone-400" : "text-stone-500"}>
                            {isCollapsed ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronUp className="w-4 h-4" />
                            )}
                          </div>
                        </button>

                        {/* Category Items List */}
                        {!isCollapsed && (
                          <div className="divide-y divide-stone-100 dark:divide-stone-800/60 px-4 sm:px-5 pb-2">
                            {categoryItems.map((item) => {
                              const emoji = getIngredientEmoji(item.name);

                              return (
                                <div
                                  key={item.id}
                                  className={`py-3 flex items-center justify-between gap-3 group transition-colors ${
                                    item.checked ? "opacity-60" : ""
                                  }`}
                                >
                                  {/* Checkbox and Item Name */}
                                  <div
                                    onClick={() => handleToggleItem(item.id)}
                                    className="flex items-center gap-3 cursor-pointer select-none min-w-0 flex-1"
                                  >
                                    {/* Custom Checkbox */}
                                    <div
                                      className={`w-5 h-5 rounded-md flex items-center justify-center transition-all ${
                                        item.checked
                                          ? "bg-[#FF6422] text-white shadow-xs"
                                          : isDark
                                          ? "border-2 border-stone-600 hover:border-[#FF6422]"
                                          : "border-2 border-stone-300 hover:border-[#FF6422]"
                                      }`}
                                    >
                                      {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                    </div>

                                    {/* Food Emoji */}
                                    <span className="text-base sm:text-lg flex-shrink-0">
                                      {emoji}
                                    </span>

                                    {/* Ingredient Name */}
                                    <span
                                      className={`text-xs sm:text-sm font-semibold truncate ${
                                        item.checked
                                          ? isDark
                                            ? "text-stone-500 line-through"
                                            : "text-stone-400 line-through"
                                          : isDark
                                          ? "text-stone-200"
                                          : "text-stone-800"
                                      }`}
                                    >
                                      {item.name}
                                    </span>
                                  </div>

                                  {/* Quantity Badge & Delete Button */}
                                  <div className="flex items-center gap-2.5 flex-shrink-0">
                                    {item.quantity && (
                                      <span
                                        className={`text-xs font-semibold ${
                                          isDark ? "text-stone-400" : "text-stone-500"
                                        }`}
                                      >
                                        {item.quantity}
                                      </span>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => handleDeleteItem(item.id, item.name)}
                                      className="p-1 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-500/10 transition-all cursor-pointer opacity-70 group-hover:opacity-100"
                                      title="Remove item"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ══════════════════════════════════════════════════════════════
                RIGHT WORKSPACE: COMPANION CARDS (lg:col-span-4)
               ══════════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-4 space-y-5">
              {/* ── CARD 1: SHOPPING PROGRESS ── */}
              <div
                className={`p-5 rounded-2xl border shadow-xs transition-colors ${
                  isDark
                    ? "bg-[#1A1511] border-[#332A22]"
                    : "bg-white border-[#EFE5D8]"
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  {/* Progress percentage pill */}
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-sm border-2 ${
                      progressPercent === 100
                        ? "border-emerald-500 text-emerald-500 bg-emerald-500/10"
                        : "border-[#FF6422] text-[#FF6422] bg-[#FF6422]/10"
                    }`}
                  >
                    {progressPercent}%
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-xs sm:text-sm font-bold ${
                        isDark ? "text-white" : "text-stone-900"
                      }`}
                    >
                      {completedItems} of {totalItems} items collected
                    </p>
                    <p className={`text-[11px] ${isDark ? "text-stone-400" : "text-stone-500"}`}>
                      {progressPercent === 100
                        ? "All groceries collected! 🎉"
                        : `${totalItems - completedItems} remaining on list`}
                    </p>
                  </div>
                </div>

                {/* Smooth Progress Bar */}
                <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* ── CARD 2: MEAL PLAN CONNECTION (FEATURING SHOPPING LIST CLIPART) ── */}
              <div
                className={`p-5 rounded-2xl border shadow-xs transition-colors flex flex-col items-center text-center ${
                  isDark
                    ? "bg-[#1A1511] border-[#332A22]"
                    : "bg-white border-[#EFE5D8]"
                }`}
              >
                {/* Header title */}
                <div className="w-full flex items-center justify-start gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-[#FF6422]" />
                  <h3
                    className={`text-sm sm:text-base font-bold font-heading ${
                      isDark ? "text-white" : "text-stone-900"
                    }`}
                  >
                    Meal plan connection
                  </h3>
                </div>

                {/* 3D Clipart Illustration (shoppingListpngList.png) */}
                <div className="py-2 w-full flex items-center justify-center">
                  <img
                    src="/shoppingListpngList.png"
                    alt="CookVerse Shopping Cart Illustration"
                    className="w-full max-w-[210px] sm:max-w-[230px] h-auto object-contain drop-shadow-sm transition-transform duration-300 hover:scale-105 select-none"
                  />
                </div>

                <p
                  className={`text-xs leading-relaxed mt-1 mb-4 ${
                    isDark ? "text-stone-300" : "text-stone-600"
                  }`}
                >
                  Ingredients from your planned recipes appear here automatically.
                </p>

                <Link
                  to="/meal-planner"
                  className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-[#FF6422] border border-[#FF6422]/30 hover:bg-[#FF6422]/10 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer group"
                >
                  <span>View meal planner</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              {/* ── CARD 3: QUICK ACTIONS ── */}
              <div
                className={`p-5 rounded-2xl border shadow-xs transition-colors ${
                  isDark
                    ? "bg-[#1A1511] border-[#332A22]"
                    : "bg-white border-[#EFE5D8]"
                }`}
              >
                <div className="flex items-center gap-2 mb-3.5">
                  <Zap className="w-4 h-4 text-[#FF6422]" />
                  <h3
                    className={`text-sm sm:text-base font-bold font-heading ${
                      isDark ? "text-white" : "text-stone-900"
                    }`}
                  >
                    Quick actions
                  </h3>
                </div>

                <div className="space-y-2">
                  <Link
                    to="/recipes"
                    className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isDark
                        ? "bg-[#221B16] border-[#382F26] text-stone-200 hover:text-white hover:border-[#FF6422]/50"
                        : "bg-[#FAF7F2] border-stone-200/80 text-stone-800 hover:text-stone-900 hover:border-[#FF6422]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <CookingPot className="w-4 h-4 text-emerald-500" />
                      <span>Add from a recipe</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                  </Link>

                  <Link
                    to="/ingredient-scanner"
                    className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isDark
                        ? "bg-[#221B16] border-[#382F26] text-stone-200 hover:text-white hover:border-[#FF6422]/50"
                        : "bg-[#FAF7F2] border-stone-200/80 text-stone-800 hover:text-stone-900 hover:border-[#FF6422]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ScanLine className="w-4 h-4 text-blue-500" />
                      <span>Scan a product</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                  </Link>

                  <Link
                    to="/meal-planner"
                    className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isDark
                        ? "bg-[#221B16] border-[#382F26] text-stone-200 hover:text-white hover:border-[#FF6422]/50"
                        : "bg-[#FAF7F2] border-stone-200/80 text-stone-800 hover:text-stone-900 hover:border-[#FF6422]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-amber-500" />
                      <span>Import from meal plan</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                  </Link>
                </div>
              </div>

              {/* ── CARD 4: PANTRY TIP ── */}
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3 transition-colors ${
                  isDark
                    ? "bg-[#16291C] border-[#22452D] text-emerald-300"
                    : "bg-[#EAF5E9] border-[#D1EBD0] text-emerald-900"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isDark ? "bg-[#1B3E26] text-emerald-400" : "bg-white text-emerald-600 shadow-xs"
                  }`}
                >
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold font-heading mb-0.5">
                    Tip
                  </h4>
                  <p className="text-xs leading-relaxed opacity-90">
                    Check your pantry before shopping to avoid buying duplicates.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
