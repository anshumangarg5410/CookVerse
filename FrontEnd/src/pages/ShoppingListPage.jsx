import React, { useState, useEffect } from "react";
import {
  ShoppingCart,
  Plus,
  Check,
  Trash2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import FeatureLayout from "../components/layout/FeatureLayout";
import { fetchSyncData, syncShoppingList } from "../services/syncService";

export default function ShoppingListPage() {
  const { isDark } = useTheme();

  const [items, setItems] = useState([
    { id: "1", name: "Fresh Italian Basil", category: "Produce", checked: false },
    { id: "2", name: "Cherry Tomatoes (1 punnet)", category: "Produce", checked: true },
    { id: "3", name: "Extra Virgin Olive Oil (500ml)", category: "Pantry", checked: false },
    { id: "4", name: "Rigatoni or Penne Pasta (500g)", category: "Pantry", checked: false },
    { id: "5", name: "Fresh Atlantic Salmon Fillets (2 pcs)", category: "Meat & Seafood", checked: true },
    { id: "6", name: "Organic Hass Avocados (2 pcs)", category: "Produce", checked: false },
    { id: "7", name: "Greek Whole Milk Yogurt", category: "Dairy", checked: false },
    { id: "8", name: "Aged Parmigiano Reggiano", category: "Dairy", checked: true },
  ]);

  const [newItemName, setNewItemName] = useState("");
  const [selectedCat, setSelectedCat] = useState("Produce");

  useEffect(() => {
    let isMounted = true;
    fetchSyncData().then((res) => {
      if (isMounted && res.success && res.data?.shoppingList && res.data.shoppingList.length > 0) {
        setItems(res.data.shoppingList);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleItem = (id) => {
    setItems((prev) => {
      const next = prev.map((it) => (String(it.id) === String(id) ? { ...it, checked: !it.checked } : it));
      syncShoppingList(next);
      return next;
    });
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const next = prev.filter((it) => String(it.id) !== String(id));
      syncShoppingList(next);
      return next;
    });
  };

  const addItem = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const newItem = {
      id: String(Date.now()),
      name: newItemName.trim(),
      category: selectedCat,
      checked: false,
    };
    setItems((prev) => {
      const next = [...prev, newItem];
      syncShoppingList(next);
      return next;
    });
    setNewItemName("");
  };

  const clearCompleted = () => {
    setItems((prev) => {
      const next = prev.filter((it) => !it.checked);
      syncShoppingList(next);
      return next;
    });
  };

  const categories = ["Produce", "Dairy", "Meat & Seafood", "Pantry"];

  return (
    <FeatureLayout
      title="Interactive Grocery & Shopping List"
      subtitle="Organized automatically by supermarket aisle so you can breeze through grocery shopping without forgetting anything."
      badgeText="Smart Grocery Assistant"
      badgeColor="text-[#F59E0B] bg-[#F59E0B]/15"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ── Left: Add Item Card ── */}
        <div className="lg:col-span-4">
          <div
            className={`rounded-3xl p-6 border ${
              isDark
                ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <h3 className="text-base font-bold mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#F59E0B]" /> Add Custom Grocery Item
            </h3>

            <form onSubmit={addItem} className="space-y-4">
              <div>
                <label className="text-xs font-semibold opacity-75 mb-1.5 block">Item Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sourdough loaf, almond milk..."
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-xs font-medium border outline-none transition-colors ${
                    isDark
                      ? "bg-white/[0.05] border-white/10 text-white placeholder:text-white/40 focus:border-[#F59E0B]"
                      : "bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400 focus:border-[#F59E0B]"
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-semibold opacity-75 mb-1.5 block">Category / Aisle</label>
                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-xs font-medium border outline-none cursor-pointer ${
                    isDark
                      ? "bg-[#1c2230] border-white/10 text-white"
                      : "bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-[#F59E0B] hover:bg-amber-600 text-white shadow-md shadow-amber-500/20 transition-all cursor-pointer"
              >
                + Add to Shopping List
              </button>
            </form>
          </div>
        </div>

        {/* ── Right: Grocery Checklist ── */}
        <div className="lg:col-span-8">
          <div
            className={`rounded-3xl p-6 sm:p-7 border ${
              isDark
                ? "bg-[#161A24]/90 border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.5)]"
                : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-black/5 dark:border-white/5">
              <div>
                <h3 className="text-lg font-bold">Today's Grocery Checklist</h3>
                <p className="text-xs opacity-60">
                  {items.filter((i) => i.checked).length} of {items.length} items purchased
                </p>
              </div>

              <button
                type="button"
                onClick={clearCompleted}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                Clear Completed
              </button>
            </div>

            {/* Items by Category */}
            <div className="space-y-6">
              {categories.map((cat) => {
                const catItems = items.filter((i) => i.category === cat);
                if (catItems.length === 0) return null;

                return (
                  <div key={cat}>
                    <h4 className="text-xs font-bold text-[#F59E0B] uppercase tracking-wider mb-2">
                      {cat}
                    </h4>
                    <div className="space-y-2">
                      {catItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => toggleItem(item.id)}
                          className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                            item.checked
                              ? isDark
                                ? "bg-white/[0.02] border-white/5 opacity-50 line-through"
                                : "bg-slate-50 border-slate-100 opacity-50 line-through"
                              : isDark
                              ? "bg-white/[0.04] hover:bg-white/[0.08] border-white/10"
                              : "bg-white hover:bg-amber-50/50 border-slate-200 shadow-sm"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                                item.checked
                                  ? "bg-[#F59E0B] border-[#F59E0B] text-white"
                                  : isDark
                                  ? "border-white/20"
                                  : "border-slate-300"
                              }`}
                            >
                              {item.checked && <Check className="w-3.5 h-3.5" />}
                            </div>
                            <span className="text-xs sm:text-sm font-medium">{item.name}</span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeItem(item.id);
                            }}
                            className="p-1 rounded text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
}
