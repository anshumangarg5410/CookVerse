import React, { useState } from "react";
import { TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext";

export default function NutritionTrendsCard() {
  const { isDark } = useTheme();
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Demo daily calories data: Mon to Sun
  const DATA = [
    { day: "Mon", cal: 1600 },
    { day: "Tue", cal: 1820 },
    { day: "Wed", cal: 1600 },
    { day: "Thu", cal: 1850 },
    { day: "Fri", cal: 1920 },
    { day: "Sat", cal: 1760 },
    { day: "Sun", cal: 1980 },
  ];

  // SVG Chart Dimensions
  const width = 560;
  const height = 180;
  const padLeft = 45;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 30;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const minCal = 1200;
  const maxCal = 2200;

  // Coordinate functions
  const getX = (idx) => padLeft + (idx / (DATA.length - 1)) * chartW;
  const getY = (val) => padTop + chartH - ((val - minCal) / (maxCal - minCal)) * chartH;

  const targetY = getY(2000);

  // Generate SVG path string for smooth line
  const points = DATA.map((d, i) => ({ x: getX(i), y: getY(d.cal), ...d }));

  // Polyline / Path
  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, "");

  // Area under line
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padTop + chartH} L ${points[0].x} ${padTop + chartH} Z`;

  const Y_TICKS = [2200, 2000, 1800, 1600, 1400, 1200];

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 transition-all duration-300 shadow-xl flex flex-col justify-between ${
        isDark
          ? "bg-[#18130E] border-white/10 shadow-black/30"
          : "bg-white border-[#EFE6D9] shadow-orange-950/5"
      }`}
    >
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FF922E]/15 border border-[#FF922E]/30 flex items-center justify-center text-[#FF922E] shrink-0 mt-0.5">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3
              className={`text-sm font-bold tracking-tight ${
                isDark ? "text-stone-100" : "text-stone-900"
              }`}
            >
              Nutrition Trends
            </h3>
            <p className={`text-[11px] mt-0.5 ${isDark ? "text-stone-400" : "text-stone-500"}`}>
              Your daily calorie intake over time
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-xs self-start sm:self-auto pt-1">
          <span className="flex items-center gap-1.5 font-semibold text-stone-400">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF922E]" />
            <span className={isDark ? "text-stone-300" : "text-stone-700"}>Calories</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-stone-400">
            <span className="w-4 h-0.5 border-t border-dashed border-stone-400" />
            <span className={isDark ? "text-stone-400" : "text-stone-500"}>Target (2,000 kcal)</span>
          </span>
        </div>
      </div>

      {/* ── Line Chart SVG ── */}
      <div className="relative w-full overflow-hidden pt-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
        >
          {/* Gradient definitions */}
          <defs>
            <linearGradient id="trendsAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF922E" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FF922E" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines & Y-Axis Labels */}
          {Y_TICKS.map((val) => {
            const yPos = getY(val);
            return (
              <g key={val}>
                <line
                  x1={padLeft}
                  y1={yPos}
                  x2={width - padRight}
                  y2={yPos}
                  stroke={isDark ? "rgba(255, 255, 255, 0.05)" : "#EAE0D2"}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={yPos + 3.5}
                  textAnchor="end"
                  className="text-[9.5px] fill-stone-400 font-mono font-medium"
                >
                  {val.toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Target Line at 2,000 kcal */}
          <line
            x1={padLeft}
            y1={targetY}
            x2={width - padRight}
            y2={targetY}
            stroke={isDark ? "rgba(255, 255, 255, 0.4)" : "#9CA3AF"}
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Area fill under curve */}
          <path d={areaD} fill="url(#trendsAreaGradient)" />

          {/* Trend line path */}
          <motion.path
            d={pathD}
            fill="none"
            stroke="#FF922E"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
          />

          {/* Data Points + Tooltip Hit Targets */}
          {points.map((p, idx) => (
            <g
              key={idx}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredPoint(p)}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill={isDark ? "#18130E" : "#FFFFFF"}
                stroke="#FF922E"
                strokeWidth="2.5"
                className="transition-transform duration-200 hover:scale-125"
              />
              <circle cx={p.x} cy={p.y} r="14" fill="transparent" />

              {/* Day Label on X Axis */}
              <text
                x={p.x}
                y={padTop + chartH + 16}
                textAnchor="middle"
                className={`text-[10px] font-bold ${
                  isDark ? "fill-stone-400" : "fill-stone-500"
                }`}
              >
                {p.day}
              </text>
            </g>
          ))}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredPoint && (
          <div
            className={`absolute z-30 pointer-events-none px-2.5 py-1 rounded-xl text-xs font-bold border shadow-xl backdrop-blur-md transition-all ${
              isDark
                ? "bg-[#201913]/95 border-white/20 text-white"
                : "bg-white/95 border-stone-200 text-stone-900"
            }`}
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 100}%`,
              transform: "translate(-50%, -125%)",
            }}
          >
            <span className="text-[#FF922E]">{hoveredPoint.cal} kcal</span> ({hoveredPoint.day})
          </div>
        )}
      </div>
    </div>
  );
}
