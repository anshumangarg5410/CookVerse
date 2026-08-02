import React, { useState } from "react";
import {
  Star,
  ArrowRight,
  Play,
  Sparkles,
  ChevronRight,
  Check,
  Search,
  Bell,
  Heart,
} from "lucide-react";
import { PANTRY_ITEMS, QUICK_ACTIONS } from "../../../constants/landingData";
import LiveCookingTimer from "../../../components/common/LiveCookingTimer";

export default function HeroSection({ onOpenAuth }) {
  const [name, setName] = useState("Anshuman");

  return (
    <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 pt-8 pb-20 grid lg:grid-cols-2 gap-10 items-center">
      {/* Left Content */}
      <div className="relative z-20">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-full px-4 py-1.5 mb-7">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          Your Personal AI Cooking Companion
        </div>

        <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[1.05] tracking-tight mb-6">
          Cook{" "}
          <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
            Smarter.
          </span>
          <br />
          Eat{" "}
          <span className="bg-gradient-to-r from-rose-500 to-red-500 bg-clip-text text-transparent">
            Better.
          </span>
          <br />
          Live{" "}
          <span className="relative inline-block text-lime-400">
            Healthier.
            <svg
              className="absolute left-0 -bottom-2 w-full"
              height="10"
              viewBox="0 0 300 10"
              preserveAspectRatio="none"
            >
              <path
                d="M2 7 Q150 -2 298 7"
                stroke="#84cc16"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        <p className="text-neutral-400 text-lg max-w-md mb-9 leading-relaxed">
          AI-powered recipes, real-time cooking guidance, food scanner, diet planner and more — all in one place.
        </p>

        <div className="flex flex-wrap items-center gap-4 mb-9">
          <button
            onClick={() => onOpenAuth && onOpenAuth("signup")}
            className="group flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 transition-all font-semibold px-7 py-3.5 rounded-full shadow-xl shadow-orange-900/40"
          >
            Start Cooking Free
            <ArrowRight
              size={17}
              className="group-hover:translate-x-1 transition-transform"
            />
          </button>
          <button className="flex items-center gap-3 border border-white/20 hover:bg-white/5 transition-all font-semibold pl-6 pr-2 py-2 rounded-full">
            Watch Demo
            <span className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center">
              <Play size={13} className="fill-black ml-0.5" />
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            {["#f59e0b", "#ef4444", "#22c55e", "#8b5cf6"].map((c, i) => (
              <div
                key={i}
                className="w-9 h-9 rounded-full border-2 border-[#0b0a09] flex items-center justify-center text-[10px] font-bold"
                style={{ backgroundColor: c }}
              >
                {String.fromCharCode(65 + i)}
              </div>
            ))}
          </div>
          <span className="text-sm text-neutral-400">
            Loved by <span className="text-white font-semibold">50,000+</span> food lovers
          </span>
        </div>
      </div>

      {/* Right Visual Mockup */}
      <div className="relative h-[600px] hidden md:block">
        {/* AI bubble */}
        <div className="absolute top-0 left-2 w-60 bg-[#1a1512]/90 backdrop-blur-md border border-amber-500/20 rounded-2xl p-4 shadow-2xl z-20 animate-[float_6s_ease-in-out_infinite]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center">
              <Sparkles size={14} />
            </div>
            <span className="text-xs font-semibold text-amber-300">AI</span>
          </div>
          <p className="text-sm text-neutral-200 leading-snug">
            🍳 Need a quick high-protein dinner? I've got you! 💪
          </p>
        </div>

        {/* Pantry card */}
        <div className="absolute top-52 left-0 w-52 bg-[#131a10]/90 backdrop-blur-md border border-green-500/20 rounded-2xl p-4 shadow-2xl z-20">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-green-300">Pantry</span>
            <ChevronRight size={15} className="text-green-400" />
          </div>
          <div className="space-y-2">
            {PANTRY_ITEMS.map((item) => (
              <div
                key={item}
                className="flex items-center justify-between text-xs text-neutral-300"
              >
                <span className="flex items-center gap-1.5">
                  <Check size={12} className="text-green-400" />
                  {item}
                </span>
                <ChevronRight size={11} className="text-neutral-500" />
              </div>
            ))}
          </div>
        </div>

        {/* Phone mockup */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[280px] h-[580px] bg-[#0f0d1a] rounded-[2.5rem] border-4 border-neutral-800 shadow-2xl z-10 overflow-hidden">
          <div className="p-4 pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] text-neutral-400">Good Morning,</p>
                <p className="text-sm font-semibold">Chef {name} 👋</p>
              </div>
              <div className="flex items-center gap-2 text-neutral-400">
                <Search size={14} />
                <Bell size={14} />
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-full flex items-center gap-2 px-3 py-2 mb-4">
              <Search size={12} className="text-neutral-500" />
              <span className="text-[10px] text-neutral-500">
                Search recipes, ingredients...
              </span>
            </div>

            <div className="relative rounded-2xl overflow-hidden mb-4 bg-gradient-to-br from-orange-900/40 to-red-900/20 border border-white/10 p-4">
              <p className="text-[10px] text-amber-300 mb-1">Today's Special ✨</p>
              <p className="text-base font-bold mb-2">Butter Paneer</p>
              <div className="flex gap-3 text-[9px] text-neutral-300 mb-3">
                <span>⏱ 30 min</span>
                <span>📊 Medium</span>
              </div>
              <button
                onClick={() => onOpenAuth && onOpenAuth("login")}
                className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-amber-500 text-[10px] font-semibold px-3 py-1.5 rounded-full"
              >
                Start Cooking <ArrowRight size={10} />
              </button>
              <div className="absolute -right-2 -bottom-2 w-24 h-24 rounded-full bg-gradient-to-br from-orange-400/30 to-red-500/20 blur-sm" />
            </div>

            <p className="text-[10px] text-neutral-400 mb-3">Quick Actions</p>
            <div className="grid grid-cols-4 gap-2">
              {QUICK_ACTIONS.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  onClick={() => onOpenAuth && onOpenAuth("login")}
                  className="flex flex-col items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl py-3 cursor-pointer hover:bg-white/10 transition"
                >
                  <Icon size={15} className="text-amber-400" />
                  <span className="text-[8px] text-neutral-400">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Health score card */}
        <div className="absolute top-6 right-0 w-44 bg-[#0e1a10]/90 backdrop-blur-md border border-green-500/20 rounded-2xl p-4 shadow-2xl z-20">
          <div className="flex items-center gap-1.5 mb-2 text-green-300">
            <Heart size={12} className="fill-green-400 text-green-400" />
            <span className="text-[10px]">Health Score</span>
          </div>
          <p className="text-2xl font-bold">
            8.6<span className="text-xs text-neutral-400">/10</span>
          </p>
          <p className="text-[10px] text-green-400 mt-1">Very Good →</p>
        </div>

        {/* Nutrition card */}
        <div className="absolute top-64 right-0 w-48 bg-[#15111f]/90 backdrop-blur-md border border-violet-500/20 rounded-2xl p-4 shadow-2xl z-20">
          <p className="text-[10px] text-neutral-400 mb-2">Nutrition</p>
          <p className="text-xl font-bold mb-2">
            520 <span className="text-xs text-neutral-400">kcal</span>
          </p>
          {[
            ["Protein", "28g", "bg-orange-500"],
            ["Carbs", "54g", "bg-green-500"],
            ["Fats", "18g", "bg-yellow-500"],
            ["Fiber", "6g", "bg-red-500"],
          ].map(([label, val, dot]) => (
            <div
              key={label}
              className="flex items-center justify-between text-[10px] text-neutral-300 py-0.5"
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                {label}
              </span>
              <span>{val}</span>
            </div>
          ))}
        </div>

        {/* Live Cooking Timer Widget */}
        <LiveCookingTimer initialSeconds={600} />
      </div>
    </div>
  );
}
