import React, { useState } from "react";

export default function SmartPantryTab({ onOpenCookingModal }) {
  const [items, setItems] = useState([
    { id: 1, name: "Extra Virgin Olive Oil", qty: "15%", status: "LOW STOCK", alert: true, category: "Oils & Condiments", img: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_73a958865f_811fb1d16c1770ca.png" },
    { id: 2, name: "Himalayan Pink Salt", qty: "85%", status: "HEALTHY", alert: false, category: "Spices", img: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_9200f492ce_2819c2d179d71a12.png" },
    { id: 3, name: "Fresh Baby Spinach", qty: "1 Bag", status: "EXPIRES TOMORROW", alert: true, category: "Produce", img: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_fbda60dc98_143c013111e93367.png" },
    { id: 4, name: "Artisanal Paneer", qty: "400g", status: "HEALTHY", alert: false, category: "Dairy", img: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_2b5ef0f956_ba2493578e60eea5.png" },
  ]);

  const [newItemName, setNewItemName] = useState("");

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: newItemName.trim(),
        qty: "100%",
        status: "HEALTHY",
        alert: false,
        category: "Pantry",
        img: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_fbda60dc98_143c013111e93367.png",
      },
    ]);
    setNewItemName("");
  };

  return (
    <div className="p-6 md:p-12 space-y-8 max-w-[1600px] mx-auto animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="hud-text text-gold mb-2 font-black flex items-center space-x-2">
            <i className="fa-solid fa-boxes-stacked text-xs"></i>
            <span>SMART KITCHEN INVENTORY</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black font-unbounded text-white tracking-tight">
            Smart Pantry Manager
          </h2>
        </div>

        <button
          onClick={() => alert("Auto-Restock order placed for low-stock items!")}
          className="bg-accent text-white px-6 py-3.5 rounded-2xl hud-text font-black text-xs hover:brightness-125 transition-all shadow-lg shadow-accent/20 cursor-pointer flex items-center space-x-2"
        >
          <i className="fa-solid fa-cart-arrow-down"></i>
          <span>ONE-CLICK AUTO-RESTOCK</span>
        </button>
      </div>

      {/* Add New Item Input */}
      <form onSubmit={handleAddItem} className="flex gap-4 bg-white/5 border border-white/10 p-3 rounded-2xl">
        <input
          type="text"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="Add new pantry item (e.g. Almond Milk, Garlic, Oats)..."
          className="bg-transparent border-none outline-none text-xs md:text-sm text-white px-3 flex-1 hud-text"
        />
        <button
          type="submit"
          className="bg-white/10 hover:bg-white/20 text-white px-6 py-2.5 rounded-xl hud-text font-bold text-xs transition-all border border-white/10 cursor-pointer"
        >
          + ADD ITEM
        </button>
      </form>

      {/* Pantry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className={`pantry-jar p-6 flex flex-col justify-between glass-morphism border transition-all ${
              item.alert ? "border-red-500/40 bg-red-500/5" : "border-white/10"
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="hud-text text-[8px] text-white/40 font-bold">{item.category}</span>
                {item.alert && (
                  <span className="hud-text text-[8px] text-red-400 font-bold bg-red-500/20 px-2 py-0.5 rounded animate-pulse">
                    {item.status}
                  </span>
                )}
              </div>

              <div className="h-28 relative mb-4 flex items-center justify-center">
                <img className="max-h-full object-contain drop-shadow-md" src={item.img} alt={item.name} />
              </div>

              <h4 className="text-base font-black font-unbounded text-white mb-1">{item.name}</h4>
              <p className="hud-text text-xs text-white/50">{item.qty}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center">
              <button
                onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
                className="text-white/40 hover:text-red-400 hud-text text-[10px] cursor-pointer"
              >
                REMOVE
              </button>
              <button
                onClick={onOpenCookingModal}
                className="text-accent hover:underline hud-text text-[10px] font-bold cursor-pointer"
              >
                FIND RECIPES →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
