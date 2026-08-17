import React from "react";

export default function NutritionDonutChart({ kcal = 1840, protein = 142, carbs = 185, fats = 45, fiber = 12 }) {
  const total = protein + carbs + fats + fiber;
  const radius = 70;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  const data = [
    { label: "Protein", value: protein, color: "#F06418" }, // accent
    { label: "Carbs", value: carbs, color: "#00F0FF" },     // cyan
    { label: "Fats", value: fats, color: "#7000FF" },      // vivid
    { label: "Fiber", value: fiber, color: "#00FF66" },     // fresh
  ];

  let accumulatedPercent = 0;

  return (
    <div className="relative w-full h-[280px] flex items-center justify-center">
      <svg className="w-64 h-64 transform -rotate-90" viewBox="0 0 180 180">
        {/* Background Track */}
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth={strokeWidth}
        />

        {/* Segments */}
        {data.map((item, index) => {
          const strokeDasharray = `${(item.value / total) * circumference} ${circumference}`;
          const strokeDashoffset = -accumulatedPercent * circumference;
          accumulatedPercent += item.value / total;

          return (
            <circle
              key={index}
              cx="90"
              cy="90"
              r={radius}
              fill="transparent"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out hover:opacity-90 cursor-pointer"
            >
              <title>{`${item.label}: ${item.value}g`}</title>
            </circle>
          );
        })}
      </svg>

      {/* Center Label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
        <span className="text-2xl md:text-3xl font-black font-unbounded text-white tracking-tight">
          {kcal.toLocaleString()}
        </span>
        <span className="hud-text text-[9px] text-white/40 font-bold tracking-widest uppercase">
          KCAL TOTAL
        </span>
      </div>
    </div>
  );
}
