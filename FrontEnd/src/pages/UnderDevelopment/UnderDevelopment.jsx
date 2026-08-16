import { useState } from "react";
import { Link } from "react-router-dom";
import { notifyMe, verifyEmail } from "../../services/email.service.js";
import { COMPLETION_PROGRESS } from "../../constants.js";
import {
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Sparkles,
  ArrowLeft,
  Utensils,
  ChefHat,
  Flame,
  BrainCircuit,
} from "lucide-react";

export default function UnderDevelopment() {
  const [emailAddress, setEmailAddress] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [sent, setSent] = useState(0);
  const completeStatus = COMPLETION_PROGRESS;

  const handleEmailInputChange = (event) => {
    setEmailAddress(event.target.value);
  };

  const handleSubscribeFormSubmit = (event) => {
    event.preventDefault();
    if (emailAddress.trim().length > 0) {
      setIsSubscribed(true);
    }
  };

  const handleNotify = async () => {
    try {
      setSent(0);
      await verifyEmail(emailAddress);
      await notifyMe(emailAddress);
      setSent(1);
    } catch (error) {
      console.log("ERROR SENDING MESSAGE", error);
      setSent(-1);
    }
  };

  return (
    <div className="min-h-screen w-full hero-mesh-bg text-ink font-sans flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Top & Bottom Animated Scanlines */}
      <div className="scanline top-0 left-0"></div>
      <div className="scanline bottom-0 left-0"></div>

      {/* Background Liquid Blobs matching HeroSection */}
      <div className="liquid-blob w-[450px] md:w-[650px] h-[450px] md:h-[650px] bg-accent -top-20 -left-20 opacity-30"></div>
      <div className="liquid-blob w-[400px] md:w-[550px] h-[400px] md:h-[550px] bg-vivid -bottom-20 -right-20 animate-[blob-float_12s_infinite_alternate-reverse] opacity-25"></div>
      {/* 🥄 4-WAY SYMMETRICAL HANGING COOKING UTENSILS */}
      {/* 1. Far Left Utensils */}
      {/* <div className="absolute top-6 left-8 hidden lg:flex flex-col items-center pointer-events-none z-10 animate-swing">
        <div className="w-0.5 h-12 bg-gradient-to-b from-white/20 to-accent"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-accent/40 bg-bg-surface/90 text-accent shadow-lg">
          <Utensils className="w-5 h-5 text-accent" />
        </div>
      </div> */}

      {/* 2. Center Left Chef Hat */}
      {/* <div className="absolute top-6 left-[28%] hidden xl:flex flex-col items-center pointer-events-none z-10 animate-swing-slow">
        <div className="w-0.5 h-10 bg-gradient-to-b from-white/20 to-amber-400"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-amber-500/40 bg-bg-surface/90 text-amber-300 shadow-lg">
          <ChefHat className="w-5 h-5 text-amber-300" />
        </div>
      </div> */}

      {/* 3. Center Right Flame */}
      {/* <div className="absolute top-6 right-[28%] hidden xl:flex flex-col items-center pointer-events-none z-10 animate-swing">
        <div className="w-0.5 h-12 bg-gradient-to-b from-white/20 to-orange-400"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-orange-500/40 bg-bg-surface/90 text-orange-400 shadow-lg">
          <Flame className="w-5 h-5 text-orange-400" />
        </div>
      </div> */}

      {/* 4. Far Right Culinary Magic Wand / Sparkles */}
      {/* <div className="absolute top-6 right-8 hidden lg:flex flex-col items-center pointer-events-none z-10 animate-swing-slow">
        <div className="w-0.5 h-10 bg-gradient-to-b from-white/20 to-emerald-400"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-emerald-400/40 bg-bg-surface/90 text-emerald-400 shadow-lg">
          <Sparkles className="w-5 h-5 text-emerald-400" />
        </div>
      </div> */}
      {/* FLOATING HUD BADGES (Centered Vertically on Left & Right Margins) */}
      {/* Middle Left Floating HUD Card */}
      {/* <div className="absolute top-1/2 -translate-y-1/2 left-10 hidden 2xl:flex items-center gap-3 glass-morphism p-4 rounded-2xl border border-cyan/40 z-20 shadow-xl animate-[float_8s_infinite_ease-in-out]">
        <BrainCircuit className="w-5 h-5 text-cyan animate-pulse" />
        <div className="text-left font-mono">
          <div className="text-[10px] text-cyan font-bold tracking-wider">SYSTEM_STATUS</div>
          <div className="text-xs font-extrabold text-white">AI Kitchen Compiler Active</div>
        </div>
      </div> */}

      {/* Middle Right Floating HUD Card */}
      {/* <div className="absolute top-1/2 -translate-y-1/2 right-10 hidden 2xl:flex items-center gap-3 glass-morphism p-4 rounded-2xl border border-amber-500/40 z-20 shadow-xl animate-[float_10s_infinite_ease-in-out_1s]">
        <Sparkles className="w-5 h-5 text-amber-400 animate-spin-slow" />
        <div className="text-left font-mono">
          <div className="text-[10px] text-amber-300 font-bold tracking-wider">NEURAL_MATCH</div>
          <div className="text-xs font-extrabold text-white">99.4% Accuracy Expected</div>
        </div>
      </div> */}

      {/* CENTRAL MATRIX UNDER-DEVELOPMENT CARD */}
      <div className="relative z-20 max-w-2xl w-full bg-[#12100E]/90 backdrop-blur-3xl border border-white/15 rounded-[2.5rem] p-8 sm:p-14 text-center shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Top Active Status Badge */}
        <div className="inline-flex items-center space-x-3 bg-accent/15 border border-accent/40 px-5 py-2 rounded-full text-xs font-mono font-extrabold tracking-[0.2em] uppercase mb-8 text-amber-300 backdrop-blur-md shadow-md">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
          </span>
          <span>✦ UNDER ACTIVE DEVELOPMENT</span>
        </div>

        {/* CookVerse Logo Container with Roaming HUD Rings */}
        <div className="relative food-halo w-32 h-32 sm:w-40 sm:h-40 mx-auto mb-6 flex items-center justify-center">
          <img
            src="/logo1.png"
            alt="CookVerse Logo"
            className="w-full h-full object-contain drop-shadow-[0_0_50px_rgba(255,107,53,0.85)] relative z-20 hover:scale-105 transition-transform duration-300"
          />

          {/* 3 Concentric Roaming HUD Rings inside Logo Area */}
          <div className="absolute pointer-events-none top-1/2 left-1/2 w-[180px] sm:w-[220px] aspect-square animate-roam-orbit-1 z-10">
            <div className="w-full h-full border border-accent/60 border-dashed rounded-full flex items-start justify-center opacity-70">
              <div className="w-2 h-2 -mt-1 rounded-full bg-accent shadow-[0_0_10px_#FF6B35]"></div>
            </div>
          </div>
          <div className="absolute pointer-events-none top-1/2 left-1/2 w-[230px] sm:w-[280px] aspect-square animate-roam-orbit-2 z-10">
            <div className="w-full h-full border border-cyan/50 rounded-full flex items-end justify-center opacity-45">
              <div className="w-2 h-2 -mb-1 rounded-full bg-cyan shadow-[0_0_10px_#00D4FF]"></div>
            </div>
          </div>
          <div className="absolute pointer-events-none top-1/2 left-1/2 w-[280px] sm:w-[340px] aspect-square animate-roam-orbit-3 z-10">
            <div className="w-full h-full border border-emerald-400/40 border-dotted rounded-full flex items-center justify-start opacity-25">
              <div className="w-2 h-2 -ml-1 rounded-full bg-emerald-400 shadow-[0_0_10px_#10B981]"></div>
            </div>
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-2 font-ogg text-white">
          Cook<span className="text-accent">Verse</span>
        </h1>

        <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-200 mb-4">
          Something <span className="vibrant-gradient-text uppercase font-black">PROTEIN-rich</span> is Brewing 🍳
        </h2>

        <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-lg mx-auto mb-8 font-light">
          A smart culinary platform designed to store your favorite recipes and
          simplify your meal choices. The baking process is underway—expect
          delicious results when the timer runs off!
        </p>

        {/* Progress Telemetry Widget */}
        <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 mb-8 text-left backdrop-blur-xl shadow-lg">
          <div className="flex justify-between items-center text-xs font-bold mb-3">
            <span className="text-neutral-200 flex items-center gap-2 font-mono">
              <Clock size={15} className="text-accent animate-spin-slow" />
              Kitchen Preparation Status
            </span>

            <span className="text-amber-300 font-extrabold font-mono text-sm">
              {completeStatus}% Complete
            </span>
          </div>

          <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/10 p-0.5 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-1000 shadow-[0_0_12px_#FF6B35]"
              style={{ width: `${completeStatus}%` }}
            />
          </div>
        </div>

        {/* Early Access Notification Form & Cyber Status Popups */}
        <div className="max-w-md mx-auto mb-8">
          {isSubscribed && sent === 1 ? (
            <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-mono animate-fadeIn shadow-[0_10px_30px_rgba(16,185,129,0.2)] text-center space-y-3">
              <div className="flex items-center space-x-2 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                <CheckCircle2 size={12} />
                <span>✦ ACCESS_DISPATCHED // ENCRYPTION COMPLETE</span>
              </div>
              <p className="font-sans font-semibold text-neutral-200 text-xs sm:text-sm leading-relaxed">
                Thank you for subscribing! Your early access invitation has been dispatched to your inbox.
              </p>
            </div>
          ) : isSubscribed && sent === -1 ? (
            <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-rose-950/25 border border-rose-500/40 text-rose-300 text-xs sm:text-sm font-mono animate-fadeIn shadow-[0_10px_30px_rgba(244,63,94,0.25)] text-center space-y-3">
              <div className="flex items-center space-x-2 bg-rose-500/15 border border-rose-500/30 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest text-rose-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                </span>
                <span>⚡ GATEWAY_ERROR // BACKEND RESPONSE FAILED</span>
              </div>
              <p className="font-sans font-semibold text-neutral-200 text-xs sm:text-sm leading-relaxed">
                Backend server is unreachable or email address is invalid. Please check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsSubscribed(false);
                  setSent(0);
                }}
                className="mt-1 px-5 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 shadow-sm hover:scale-105 active:scale-95"
              >
                <RefreshCw size={12} />
                <span>⟳ Retry Transmission</span>
              </button>
            </div>
          ) : isSubscribed && sent === 0 ? (
            <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-amber-950/20 border border-amber-500/40 text-amber-300 text-xs sm:text-sm font-mono animate-fadeIn shadow-[0_10px_30px_rgba(245,158,11,0.2)] text-center space-y-3">
              <div className="flex items-center space-x-2 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                <RefreshCw size={12} className="animate-spin text-accent" />
                <span>⚡ TRANSMITTING // NEURAL GATEWAY</span>
              </div>
              <p className="font-sans font-semibold text-neutral-200 text-xs sm:text-sm">
                Baking your early access pass and dispatching backend confirmation...
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribeFormSubmit}
              className="flex flex-col sm:flex-row gap-3"
            >
              <input
                type="email"
                value={emailAddress}
                onChange={handleEmailInputChange}
                placeholder="Enter email for early access"
                required
                className="flex-1 bg-white/5 border border-white/15 focus:border-accent text-white placeholder:text-neutral-400 font-bold rounded-full px-6 py-3.5 outline-none shadow-inner transition-colors"
              />

              <button
                type="submit"
                onClick={handleNotify}
                className="bg-accent hover:bg-accent/90 text-white font-extrabold text-sm px-8 py-3.5 rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl shadow-accent/35 hover:scale-105 active:scale-95 shrink-0"
              >
                <span>Notify Me</span>
                <Send size={14} />
              </button>
            </form>
          )}
        </div>

        {/* Navigation & Copyright Footer */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-neutral-400 font-bold">
          <div className="flex items-center gap-6">
            <Link
              to="/home"
              className="inline-flex items-center gap-2 text-accent hover:text-amber-300 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Return to Home</span>
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-amber-300 hover:text-accent transition-colors cursor-pointer"
            >
              <span>Sign In</span>
            </Link>
          </div>
          <div>© 2026 CookVerse. All rights reserved. 🍳</div>
        </div>
      </div>
    </div>
  );
}

