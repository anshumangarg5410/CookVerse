import { Link } from "react-router-dom";
import {
  Star,
  ArrowRight,
  Play,
  Sparkles,
  Bell,
  Check,
  Pause,
} from "lucide-react";
import { useState, useEffect } from "react";
import { PANTRY_ITEMS, QUICK_ACTIONS } from "../../../constants/landingData";

const USER_AVATAR_COLORS = ["#f59e0b", "#ef4444", "#22c55e", "#8b5cf6"];

const NUTRITION_METRICS = [
  { label: "Protein", amount: "28g", dotColorClass: "bg-amber-500" },
  { label: "Carbs", amount: "54g", dotColorClass: "bg-emerald-500" },
  { label: "Fats", amount: "18g", dotColorClass: "bg-rose-500" },
];

export default function HeroSection() {
  const userName = "Guest";
  const [seconds, setSeconds] = useState(599);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 pt-8 pb-20 grid lg:grid-cols-2 gap-12 items-center">
      <div className="relative z-20">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-full px-4 py-1.5 mb-7 backdrop-blur-md">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          Your Personal AI Cooking Companion
        </div>

        <h1 className="text-5xl sm:text-6xl xl:text-7xl font-black leading-[1.05] tracking-tight mb-6 text-white">
          Cook{" "}
          <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
            Smarter.
          </span>
          <br />
          Eat{" "}
          <span className="bg-gradient-to-r from-rose-500 to-orange-500 bg-clip-text text-transparent">
            Better.
          </span>
          <br />
          Live{" "}
          <span className="relative inline-block text-emerald-400">
            Healthier.
            <svg
              className="absolute left-0 -bottom-2 w-full"
              height="10"
              viewBox="0 0 300 10"
              preserveAspectRatio="none"
            >
              <path
                d="M2 7 Q150 -2 298 7"
                stroke="#10b981"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>

        <p className="text-neutral-400 text-lg max-w-md mb-9 leading-relaxed">
          AI-powered recipes, real-time cooking guidance, food scanner, diet
          planner and more — all in one place.
        </p>

        <div className="flex flex-wrap items-center gap-4 mb-9">
          <Link
            to="/signup"
            className="group flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 transition-all font-semibold px-7 py-3.5 rounded-full shadow-xl shadow-orange-900/40 text-white hover:scale-[1.02]"
          >
            Start Cooking Free
            <ArrowRight
              size={17}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
          <button className="flex items-center gap-3 border border-white/20 hover:bg-white/5 transition-all font-semibold pl-6 pr-2 py-2 rounded-full text-white">
            Watch Demo
            <span className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center">
              <Play size={13} className="fill-black ml-0.5" />
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            {USER_AVATAR_COLORS.map((colorHex, index) => {
              const letter = String.fromCharCode(65 + index);
              return (
                <div
                  key={index}
                  className="w-9 h-9 rounded-full border-2 border-[#0b0a09] flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ backgroundColor: colorHex }}
                >
                  {letter}
                </div>
              );
            })}
          </div>
          <span className="text-sm text-neutral-400">
            Loved by <span className="text-white font-semibold">50,000+</span>{" "}
            food lovers
          </span>
        </div>
      </div>

      <div className="relative hidden md:flex items-center justify-center">
        <div className="w-full max-w-[560px] bg-[#14100e]/95 border border-white/10 rounded-3xl p-7 md:p-8 shadow-2xl backdrop-blur-2xl relative">
          <div className="flex items-center justify-between pb-5 mb-5 border-b border-white/10">
            <div>
              <p className="text-xs font-medium text-neutral-400">
                Good Morning,
              </p>
              <h2 className="text-xl font-bold text-white flex items-center gap-2 mt-0.5">
                Chef {userName} 👋
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/25 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-300">
                <Sparkles size={13} className="text-amber-400" />
                AI Assistant Active
              </div>
              <div className="p-2.5 rounded-full bg-white/5 border border-white/10 text-neutral-400">
                <Bell size={15} />
              </div>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden mb-5 bg-gradient-to-br from-orange-950/40 via-[#1c140e] to-[#120d0a] border border-amber-500/20 p-5">
            <div className="flex justify-between items-start mb-2.5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Today's Special ✨
                </span>
                <h3 className="text-xl font-black text-white mt-1">
                  Butter Paneer Tikka
                </h3>
              </div>
              <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
                8.6 / 10 Health
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-neutral-300 mb-4">
              <span>⏱ 30 min</span>
              <span>📊 Medium</span>
              <span>🔥 450 kcal</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 text-xs font-bold px-5 py-2.5 rounded-full text-white hover:brightness-110 transition shadow-md shrink-0 whitespace-nowrap"
              >
                Start Cooking <ArrowRight size={13} />
              </Link>
              <div className="flex items-center gap-3">
                {NUTRITION_METRICS.map((m) => (
                  <span key={m.label} className="text-xs text-neutral-400">
                    <strong className="text-white font-semibold">
                      {m.amount}
                    </strong>{" "}
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-amber-300 font-semibold mb-0.5">
                  Live Cooking
                </p>
                <p className="text-xl font-black text-white tabular-nums">
                  {mins}:{secs}
                </p>
              </div>
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center hover:bg-amber-400 transition"
              >
                {isTimerRunning ? (
                  <Pause size={14} className="fill-black text-black" />
                ) : (
                  <Play size={14} className="fill-black text-black ml-0.5" />
                )}
              </button>
            </div>

            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
              <p className="text-xs text-emerald-400 font-semibold mb-1.5">
                Pantry Ingredients
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PANTRY_ITEMS.slice(0, 3).map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 text-xs bg-emerald-500/10 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/20"
                  >
                    <Check size={10} /> {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-neutral-400 mb-2.5">
              Quick Actions
            </p>
            <div className="grid grid-cols-4 gap-2.5">
              {QUICK_ACTIONS.map((action) => {
                const IconComponent = action.icon;
                return (
                  <Link
                    key={action.label}
                    to="/login"
                    className="flex flex-col items-center gap-1.5 bg-white/5 border border-white/10 rounded-2xl py-3 cursor-pointer hover:bg-white/10 transition text-center"
                  >
                    <IconComponent size={17} className="text-amber-400" />
                    <span className="text-xs text-neutral-300 font-medium">
                      {action.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
