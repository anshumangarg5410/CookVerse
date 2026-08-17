import React, { useState } from "react";

export default function DietPlannerTab({ onOpenCookingModal }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [selectedDay, setSelectedDay] = useState("Mon");

  const schedule = {
    Mon: [
      { type: "Breakfast", title: "Protein Berry Oats", kcal: 340, time: "08:30 AM" },
      { type: "Lunch", title: "Butter Paneer & Rotis", kcal: 420, time: "01:00 PM" },
      { type: "Snack", title: "Greek Yogurt & Walnuts", kcal: 180, time: "04:30 PM" },
      { type: "Dinner", title: "Spinach & Nut Cream Pasta", kcal: 520, time: "08:00 PM" },
    ],
    Tue: [
      { type: "Breakfast", title: "Avocado Toast & Eggs", kcal: 390, time: "08:30 AM" },
      { type: "Lunch", title: "Quinoa Salad Bowl", kcal: 310, time: "01:00 PM" },
      { type: "Snack", title: "Almond Protein Shake", kcal: 220, time: "04:30 PM" },
      { type: "Dinner", title: "Thai Red Curry", kcal: 580, time: "08:00 PM" },
    ],
    Wed: [
      { type: "Breakfast", title: "Chia Seed Pudding", kcal: 290, time: "08:30 AM" },
      { type: "Lunch", title: "Mushroom Risotto", kcal: 450, time: "01:00 PM" },
      { type: "Snack", title: "Roasted Chickpeas", kcal: 160, time: "04:30 PM" },
      { type: "Dinner", title: "Garlic Spinach Paneer", kcal: 380, time: "08:00 PM" },
    ],
  };

  const dayMeals = schedule[selectedDay] || schedule["Mon"];

  return (
    <div className="p-6 md:p-12 space-y-8 max-w-[1600px] mx-auto animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="hud-text text-coral mb-2 font-black flex items-center space-x-2">
            <i className="fa-solid fa-calendar-day text-xs"></i>
            <span>BIOMETRIC MEAL SCHEDULE</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black font-unbounded text-white tracking-tight">
            Diet & Weekly Planner
          </h2>
        </div>

        <button
          onClick={() => alert("Grocery list synced to your mobile device!")}
          className="bg-coral text-white px-6 py-3.5 rounded-2xl hud-text font-black text-xs hover:brightness-125 transition-all shadow-lg cursor-pointer flex items-center space-x-2"
        >
          <i className="fa-solid fa-cart-shopping"></i>
          <span>SYNC GROCERY LIST</span>
        </button>
      </div>

      {/* Days Tabs */}
      <div className="flex flex-wrap gap-2 bg-white/5 p-2 rounded-2xl border border-white/10">
        {days.map((day) => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`flex-1 py-3 px-4 rounded-xl hud-text font-black text-xs transition-all cursor-pointer ${
              selectedDay === day
                ? "bg-accent text-white shadow-lg"
                : "text-white/50 hover:text-white"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Schedule Timeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dayMeals.map((meal, idx) => (
          <div
            key={idx}
            className="glass-morphism p-6 rounded-[2.5rem] border border-white/10 card-hover-lift flex flex-col justify-between"
          >
            <div>
              <div className="hud-text text-[9px] text-accent mb-2 font-bold">{meal.time} // {meal.type.toUpperCase()}</div>
              <h4 className="text-xl font-black font-unbounded text-white mb-4">{meal.title}</h4>
              <div className="hud-text text-xs text-white/40 mb-6">{meal.kcal} KCAL TARGET</div>
            </div>

            <button
              onClick={onOpenCookingModal}
              className="w-full bg-white/10 hover:bg-accent text-white py-3 rounded-xl hud-text font-black text-xs transition-all border border-white/10 cursor-pointer"
            >
              START COOKING
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
