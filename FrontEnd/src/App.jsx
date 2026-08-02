// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>

//     </>
//   )
// }

// export default App

import React, { useState, useEffect } from "react";
import {
  ChefHat,
  Search,
  ArrowRight,
  Play,
  Star,
  Sparkles,
  Bell,
  Mic,
  ScanLine,
  ClipboardList,
  FlaskConical,
  Heart,
  Pause,
  Check,
  ChevronRight,
} from "lucide-react";

export default function CookVerseLanding() {
  const [timer, setTimer] = useState(204); // 03:24 in seconds
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(timer / 60)).padStart(2, "0");
  const ss = String(timer % 60).padStart(2, "0");

  const navLinks = ["Home", "Features", "Recipes", "Diet Planner", "Blog", "About"];

  const pantryItems = ["Tomato", "Onion", "Paneer", "Capsicum"];

  const quickActions = [
    { label: "Recipes", icon: ClipboardList },
    { label: "AI Chef", icon: ChefHat },
    { label: "Scanner", icon: ScanLine },
    { label: "Diet Plan", icon: FlaskConical },
  ];

  const features = [
    {
      icon: ChefHat,
      title: "AI Recipe Generator",
      color: "from-orange-500 to-amber-600",
      glow: "shadow-orange-900/40",
    },
    {
      icon: Play,
      title: "Live Cooking Simulator",
      color: "from-fuchsia-600 to-pink-600",
      glow: "shadow-pink-900/40",
    },
    {
      icon: ScanLine,
      title: "Food Barcode Scanner",
      color: "from-emerald-500 to-green-600",
      glow: "shadow-emerald-900/40",
    },
    {
      icon: Heart,
      title: "Personalized Diet Plans",
      color: "from-lime-500 to-green-500",
      glow: "shadow-lime-900/40",
    },
    {
      icon: FlaskConical,
      title: "Recipe Experiment Lab",
      color: "from-violet-500 to-purple-600",
      glow: "shadow-violet-900/40",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans overflow-x-hidden">
      {/* Ambient background */}
      <div className="relative">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 10%, rgba(217,119,6,0.18), transparent 40%), radial-gradient(circle at 85% 30%, rgba(190,60,20,0.15), transparent 45%), linear-gradient(180deg, #0b0a09 0%, #120d0a 60%, #0b0a09 100%)",
          }}
        />

        <div className="relative z-10">
          {/* NAVBAR */}
          <nav className="flex items-center justify-between px-6 md:px-12 py-5 max-w-[1600px] mx-auto">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-900/40">
                <ChefHat size={20} className="text-white" strokeWidth={2.2} />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Cook<span className="text-amber-500">Verse</span>
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-sm">
              {navLinks.map((link, i) => (
                <a
                  key={link}
                  href="#"
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${i === 0
                      ? "bg-white/10 text-white"
                      : "text-neutral-400 hover:text-white"
                    }`}
                >
                  {link}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button className="hidden sm:flex w-10 h-10 rounded-full border border-white/15 items-center justify-center text-neutral-300 hover:bg-white/5 transition">
                <Search size={17} />
              </button>
              <button className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 transition-all text-sm font-semibold px-5 py-2.5 rounded-full shadow-lg shadow-orange-900/40">
                Start Cooking <ArrowRight size={15} />
              </button>
            </div>
          </nav>

          {/* HERO */}
          <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 pt-8 pb-20 grid lg:grid-cols-2 gap-10 items-center">
            {/* Left content */}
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
                AI-powered recipes, real-time cooking guidance, food scanner,
                diet planner and more — all in one place.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-9">
                <button className="group flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 transition-all font-semibold px-7 py-3.5 rounded-full shadow-xl shadow-orange-900/40">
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
                  Loved by <span className="text-white font-semibold">50,000+</span> food
                  lovers
                </span>
              </div>
            </div>

            {/* Right visual */}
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
                  {pantryItems.map((item) => (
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
                      <p className="text-sm font-semibold">Chef Anshuman 👋</p>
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
                    <p className="text-[10px] text-amber-300 mb-1">
                      Today's Special ✨
                    </p>
                    <p className="text-base font-bold mb-2">Butter Paneer</p>
                    <div className="flex gap-3 text-[9px] text-neutral-300 mb-3">
                      <span>⏱ 30 min</span>
                      <span>📊 Medium</span>
                    </div>
                    <button className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-amber-500 text-[10px] font-semibold px-3 py-1.5 rounded-full">
                      Start Cooking <ArrowRight size={10} />
                    </button>
                    <div className="absolute -right-2 -bottom-2 w-24 h-24 rounded-full bg-gradient-to-br from-orange-400/30 to-red-500/20 blur-sm" />
                  </div>

                  <p className="text-[10px] text-neutral-400 mb-3">Quick Actions</p>
                  <div className="grid grid-cols-4 gap-2">
                    {quickActions.map(({ label, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl py-3"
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

              {/* Live cooking timer */}
              <div className="absolute bottom-0 right-4 w-44 bg-[#1a1207]/90 backdrop-blur-md border border-amber-500/20 rounded-2xl p-4 shadow-2xl z-20">
                <p className="text-[10px] text-amber-300 mb-1">Live Cooking</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold tabular-nums">
                      {mm}:{ss}
                    </p>
                    <p className="text-[9px] text-neutral-400">min left</p>
                  </div>
                  <button
                    onClick={() => setRunning((r) => !r)}
                    className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center"
                  >
                    {running ? (
                      <Pause size={14} className="fill-black text-black" />
                    ) : (
                      <Play size={14} className="fill-black text-black ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* FEATURE STRIP */}
          <div className="max-w-[1600px] mx-auto px-6 md:px-12 pb-16">
            <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-4 md:p-6 backdrop-blur-sm grid grid-cols-2 md:grid-cols-5 gap-4">
              {features.map(({ icon: Icon, title, color, glow }) => (
                <div
                  key={title}
                  className="group flex flex-col items-center text-center gap-3 py-6 px-3 rounded-2xl hover:bg-white/5 transition-all cursor-pointer"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg ${glow} group-hover:scale-110 transition-transform`}
                  >
                    <Icon size={24} className="text-white" strokeWidth={2} />
                  </div>
                  <span className="text-sm font-medium text-neutral-200">
                    {title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
