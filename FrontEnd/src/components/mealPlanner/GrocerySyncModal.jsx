import React, { useState } from "react";
import { X, ShoppingBasket, Check, CheckSquare, Square } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

const INITIAL_GROCERY_ITEMS = [
  { id: "g-1", category: "Produce", name: "Fresh Baby Spinach", amount: "200g", checked: true },
  { id: "g-2", category: "Produce", name: "Avocados (Hass)", amount: "4 pieces", checked: true },
  { id: "g-3", category: "Produce", name: "Mixed Berries (Blueberry, Raspberry)", amount: "300g", checked: true },
  { id: "g-4", category: "Produce", name: "Fresh Asparagus spears", amount: "1 bunch", checked: true },
  { id: "g-5", category: "Dairy & Eggs", name: "Organic Free-Range Eggs", amount: "1 dozen", checked: true },
  { id: "g-6", category: "Dairy & Eggs", name: "Plain Greek Yogurt (0% fat)", amount: "500g tub", checked: true },
  { id: "g-7", category: "Proteins", name: "Boneless Chicken Breast", amount: "800g", checked: true },
  { id: "g-8", category: "Proteins", name: "Wild Alaskan Salmon Fillets", amount: "400g", checked: true },
  { id: "g-9", category: "Pantry & Grains", name: "Organic Rolled Oats", amount: "1 kg", checked: true },
  { id: "g-10", category: "Pantry & Grains", name: "White Quinoa", amount: "500g", checked: true },
  { id: "g-11", category: "Pantry & Grains", name: "Chia Seeds", amount: "250g bag", checked: true },
  { id: "g-12", category: "Pantry & Grains", name: "Raw Unfiltered Honey", amount: "1 jar", checked: true },
];

export default function GrocerySyncModal({ isOpen, onClose }) {
  const { isDark } = useTheme();
  const [items, setItems] = useState(INITIAL_GROCERY_ITEMS);
  const [isSyncing, setIsSyncing] = useState(false);

  if (!isOpen) return null;

  const toggleItem = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  };

  const selectedCount = items.filter((i) => i.checked).length;

  const handleSyncToShoppingList = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      toast.success(`${selectedCount} ingredients synced to your Shopping List! 🛒`, {
        description: "You can view and cross them off while grocery shopping.",
        duration: 3500,
      });
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-lg rounded-3xl border p-6 shadow-2xl transition-all max-h-[85vh] flex flex-col ${
          isDark
            ? "bg-[#18130E] border-white/15 text-[#FFF8EF]"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <ShoppingBasket className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Auto Grocery Sync</h3>
              <p className="text-xs text-stone-400">
                Ingredients compiled from this week's meal plan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-stone-400 hover:text-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable checklist */}
        <div className="flex-1 overflow-y-auto space-y-2 py-3">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`flex items-center justify-between p-2.5 rounded-xl border transition-colors cursor-pointer ${
                item.checked
                  ? isDark
                    ? "bg-white/4 border-[#FF922E]/30"
                    : "bg-amber-50/50 border-[#FF922E]/30"
                  : isDark
                  ? "bg-white/2 border-white/5 opacity-50"
                  : "bg-stone-50 border-stone-200 opacity-50"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                    item.checked
                      ? "bg-[#FF922E] border-[#FF922E] text-white"
                      : "border-stone-400"
                  }`}
                >
                  {item.checked && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <div>
                  <span className="text-xs font-bold block">{item.name}</span>
                  <span className="text-[10px] text-stone-400">{item.category}</span>
                </div>
              </div>

              <span className="text-xs font-semibold text-[#FF922E]">{item.amount}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-stone-200/60 dark:border-white/10 flex items-center justify-between shrink-0">
          <span className="text-xs text-stone-400">
            {selectedCount} of {items.length} items selected
          </span>
          <button
            type="button"
            onClick={handleSyncToShoppingList}
            disabled={isSyncing || selectedCount === 0}
            className="px-5 py-2.5 rounded-xl bg-[#FF922E] hover:bg-[#E67E22] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
          >
            {isSyncing ? "Syncing..." : "Add to Shopping List"}
          </button>
        </div>
      </div>
    </div>
  );
}
