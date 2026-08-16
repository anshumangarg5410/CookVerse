import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  ArrowRight,
  Sparkles,
  Clock,
  Flame,
  Zap,
  BrainCircuit,
  Heart,
  Leaf,
  Utensils,
  ChefHat,
} from "lucide-react";

export default function HeroSection() {
  const heroRef = useRef(null);
  const productRef = useRef(null);
  const { isAuthenticated } = useAuth();


  useEffect(() => {
    const heroSection = heroRef.current;
    const heroProduct = productRef.current;

    if (!heroSection || !heroProduct) return;

    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      const moveX = (clientX - innerWidth / 2) / 35;
      const moveY = (clientY - innerHeight / 2) / 35;
      heroProduct.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${-moveY / 3}deg) rotateY(${moveX / 3}deg)`;
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[850px] lg:min-h-[950px] flex items-center pt-36 md:pt-44 pb-20 overflow-hidden hero-mesh-bg"
    >
      {/* Background Liquid Blobs & Ambient Lighting */}
      <div className="liquid-blob w-[400px] md:w-[600px] h-[400px] md:h-[600px] bg-accent -top-20 -left-20"></div>
      <div className="liquid-blob w-[350px] md:w-[500px] h-[350px] md:h-[500px] bg-vivid -bottom-20 -right-20 animate-[blob-float_12s_infinite_alternate-reverse]"></div>
      {/* 🥄 4-WAY SYMMETRICAL HANGING COOKING UTENSILS */}
      {/* 1. Far Left Utensils */}
      <div className="absolute top-36 left-12 hidden xl:flex flex-col items-center pointer-events-none z-10 animate-swing">
        <div className="w-0.5 h-10 bg-gradient-to-b from-white/20 to-accent"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-accent/40 bg-bg-surface/90 text-accent shadow-lg">
          <Utensils className="w-5 h-5 text-accent" />
        </div>
      </div>

      {/* 2. Center Left Chef Hat */}
      <div className="absolute top-36 left-[30%] hidden xl:flex flex-col items-center pointer-events-none z-10 animate-swing-slow">
        <div className="w-0.5 h-12 bg-gradient-to-b from-white/20 to-amber-400"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-amber-500/40 bg-bg-surface/90 text-amber-300 shadow-lg">
          <ChefHat className="w-5 h-5 text-amber-300" />
        </div>
      </div>

      {/* 3. Center Right Flame */}
      <div className="absolute top-36 right-[30%] hidden xl:flex flex-col items-center pointer-events-none z-10 animate-swing">
        <div className="w-0.5 h-12 bg-gradient-to-b from-white/20 to-orange-400"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-orange-500/40 bg-bg-surface/90 text-orange-400 shadow-lg">
          <Flame className="w-5 h-5 text-orange-400" />
        </div>
      </div>

      {/* 4. Far Right Culinary Magic Sparkles */}
      <div className="absolute top-36 right-12 hidden xl:flex flex-col items-center pointer-events-none z-10 animate-swing-slow">
        <div className="w-0.5 h-10 bg-gradient-to-b from-white/20 to-emerald-400"></div>
        <div className="glass-morphism p-2.5 rounded-2xl border border-emerald-400/40 bg-bg-surface/90 text-emerald-400 shadow-lg">
          <Sparkles className="w-5 h-5 text-emerald-400" />
        </div>
      </div>
      {/* 🍎 FLOATING FRESH INGREDIENTS (Positioned Safely) */}
      {/* ============================================================ */}
      {/* Floating Apple (Top Right Margin) */}
      {/* <div className="absolute top-36 right-8 hidden xl:flex items-center gap-2.5 glass-morphism px-4 py-2.5 rounded-full border border-rose-500/40 bg-bg-surface/90 text-white shadow-xl z-10 animate-[float_7s_infinite_ease-in-out_1s]">
        <span className="text-xl">🍎</span>
        <div className="text-left font-mono">
          <div className="text-[10px] text-rose-300 font-bold uppercase tracking-wider">FRESH FRUIT</div>
          <div className="text-xs font-extrabold text-white">Crisp Apple</div>
        </div>
      </div> */}

      {/* Floating Avocado (Bottom Left Margin) */}
      {/* <div className="absolute bottom-16 left-6 hidden xl:flex items-center gap-2.5 glass-morphism px-4 py-2.5 rounded-full border border-emerald-500/40 bg-bg-surface/90 text-white shadow-xl z-10 animate-[float_9s_infinite_ease-in-out_2s]">
        <span className="text-xl">🥑</span>
        <div className="text-left font-mono">
          <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">HEALTHY FATS</div>
          <div className="text-xs font-extrabold text-white">Hass Avocado</div>
        </div>
      </div> */}

      {/* Floating Vine Tomato (Mid Left Margin) */}
      {/* <div className="absolute top-1/2 -translate-y-1/2 left-4 hidden 2xl:flex items-center gap-2.5 glass-morphism px-4 py-2.5 rounded-full border border-red-500/40 bg-bg-surface/90 text-white shadow-xl z-10 animate-[float_8s_infinite_ease-in-out_0.5s]">
        <span className="text-xl">🍅</span>
        <div className="text-left font-mono">
          <div className="text-[10px] text-red-400 font-bold uppercase tracking-wider">ANTIOXIDANT</div>
          <div className="text-xs font-extrabold text-white">Vine Tomato</div>
        </div>
      </div> */}

      {/* Floating Herbs (Bottom Center Margin) */}
      <div className="absolute bottom-8 left-1/3 hidden xl:flex items-center gap-2.5 glass-morphism px-4 py-2.5 rounded-full border border-emerald-400/40 bg-bg-surface/90 text-white shadow-xl z-10 animate-[float_10s_infinite_ease-in-out_3s]">
        <span className="text-xl">🌿</span>
        <div className="text-left font-mono">
          <div className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">SEASONING</div>
          <div className="text-xs font-extrabold text-white">Fresh Herbs</div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MAIN HERO CONTENT (Grid Column Layout) */}
      {/* ============================================================ */}
      <div className="container mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-20">
        <div className="space-y-8 md:space-y-10 text-left">
          <div className="inline-flex items-center space-x-3 bg-white/5 border border-white/10 px-5 py-2.5 rounded-2xl backdrop-blur-md">
            <div className="w-2.5 h-2.5 bg-fresh rounded-full animate-ping shadow-[0_0_8px_#00FF66]"></div>
            <span className="hud-text text-[11px] text-white/90 font-bold">
              ✦ AI-POWERED COOKING ECOSYSTEM
            </span>
          </div>

          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black leading-[0.9] tracking-tighter unbounded text-white">
            COOK SMARTER. <br />
            <span className="vibrant-gradient-text uppercase">EAT HEALTHIER.</span>
          </h1>

          <p className="text-lg md:text-xl text-white/70 max-w-xl leading-relaxed font-light">
            Your intelligent kitchen companion for instant recipe generation, smart food scanning, personalized meal planning, and live step-by-step cooking guidance.
          </p>

          <div className="flex flex-wrap gap-4 md:gap-6 pt-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={(e) => e.preventDefault()}
                className="bg-accent hover:bg-accent/90 text-white px-8 md:px-10 py-4 md:py-5 rounded-2xl font-bold text-base md:text-lg flex items-center gap-3 transition-all shadow-xl shadow-accent/30 cursor-default"
              >
                <Sparkles size={20} /> Generate Recipe <ArrowRight size={20} />
              </button>
            ) : (
              <Link
                to="/auth"
                className="bg-accent hover:bg-accent/90 text-white px-8 md:px-10 py-4 md:py-5 rounded-2xl font-bold text-base md:text-lg flex items-center gap-3 transition-all shadow-xl shadow-accent/30 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Sparkles size={20} /> Generate Recipe <ArrowRight size={20} />
              </Link>
            )}
            <a
              href="#features"
              className="glass-morphism text-white px-8 md:px-10 py-4 md:py-5 rounded-2xl font-semibold text-base md:text-lg hover:bg-white/10 transition-all border border-white/20 flex items-center cursor-pointer"
            >
              Explore Features
            </a>
          </div>

          <div className="flex items-center space-x-6 md:space-x-8 pt-4">
            <div className="flex -space-x-4">
              <img
                className="w-12 h-12 rounded-full border-2 border-charcoal object-cover"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg"
                alt="user avatar 1"
              />
              <img
                className="w-12 h-12 rounded-full border-2 border-charcoal object-cover"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg"
                alt="user avatar 2"
              />
              <img
                className="w-12 h-12 rounded-full border-2 border-charcoal object-cover"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg"
                alt="user avatar 3"
              />
            </div>
            <div className="hud-text text-[11px] text-white/50">
              <span className="text-white font-bold text-sm">20,000+</span> HOME CHEFS <br /> COOKING WITH AI
            </div>
          </div>
        </div>

        {/* 3D Interactive Hero Plate & Creative Floating HUD Badges */}
        <div className="relative h-[550px] md:h-[800px] hidden lg:block">
          <div className="absolute inset-0 bg-accent/20 blur-[150px] rounded-full scale-90 animate-pulse-slow"></div>

          <div className="absolute inset-0 flex items-center justify-center [perspective:2000px]">
            <div ref={productRef} id="hero-product" className="w-full max-w-xl transition-transform duration-300">
              <div className="relative">
                {/* 1. HUD Top-Right Card (Nutrition Score) */}
                <div className="absolute -top-10 -right-10 glass-morphism p-5 rounded-2xl border border-accent/50 z-30 shadow-[0_10px_30px_rgba(255,107,53,0.3)] backdrop-blur-3xl animate-[float_7s_infinite_ease-in-out]">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span className="hud-text text-accent font-extrabold text-[11px] tracking-widest">NUTRITION_SCORE</span>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  </div>
                  <div className="text-3xl font-black unbounded text-white">98%</div>
                  <div className="mt-2 text-[10px] hud-text text-neutral-300 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    HIGH PROTEIN • BALANCED
                  </div>
                </div>

                {/* 2. HUD Bottom-Left Card (Cook Time) */}
                <div className="absolute bottom-1/4 -left-12 glass-morphism p-5 rounded-2xl border border-cyan/50 z-30 shadow-[0_10px_30px_rgba(0,212,255,0.25)] backdrop-blur-3xl animate-[float_9s_infinite_ease-in-out_reverse]">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span className="hud-text text-cyan font-extrabold text-[11px] tracking-widest">COOK_TIME</span>
                    <Clock className="w-4 h-4 text-cyan animate-spin-slow" />
                  </div>
                  <div className="text-2xl font-black unbounded text-white">15 MIN</div>
                  <div className="mt-1 text-[10px] hud-text text-neutral-300 font-bold">CHEF QUALITY • EASY</div>
                </div>

                {/* 3. HUD Bottom-Right Card (AI Neural Synthesizer) */}
                <div className="absolute -bottom-8 right-4 glass-morphism px-5 py-4 rounded-2xl border border-emerald-500/50 z-30 shadow-[0_10px_30px_rgba(16,185,129,0.25)] backdrop-blur-3xl animate-[float_11s_infinite_ease-in-out]">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40">
                      <BrainCircuit className="w-5 h-5 text-emerald-400 animate-pulse" />
                    </div>
                    <div className="text-left">
                      <span className="hud-text text-emerald-400 font-extrabold text-[10px] tracking-wider block">NEURAL_MATCH</span>
                      <span className="text-lg font-black unbounded text-white">99.4% ACCURACY</span>
                    </div>
                  </div>
                </div>

                {/* 4. HUD Top-Left Card (Macros Breakdown) */}
                <div className="absolute -top-8 -left-8 glass-morphism p-4 rounded-2xl border border-amber-500/40 z-30 shadow-2xl backdrop-blur-3xl animate-[float_8s_infinite_ease-in-out_2s]">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span className="hud-text text-amber-400 font-extrabold text-[10px]">MACRO_RATIOS</span>
                  </div>
                  <div className="flex gap-3 text-left">
                    <div>
                      <div className="text-[10px] text-neutral-400 font-mono">PROT</div>
                      <div className="text-xs font-extrabold text-white">42g</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-neutral-400 font-mono">CARB</div>
                      <div className="text-xs font-extrabold text-white">35g</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-neutral-400 font-mono">FATS</div>
                      <div className="text-xs font-extrabold text-white">12g</div>
                    </div>
                  </div>
                </div>

                {/* 5. Creative Floating Mini Orbs */}
                {/* Mini Orb A: Calories */}
                <div className="absolute top-1/2 -right-16 -translate-y-1/2 glass-morphism p-3 rounded-full border border-orange-500/50 z-30 shadow-xl flex items-center gap-2 animate-[float_6s_infinite_ease-in-out_1s]">
                  <Flame className="w-4 h-4 text-orange-400 animate-bounce" />
                  <span className="text-xs font-bold text-white font-mono pr-2">450 Kcal</span>
                </div>

                {/* Mini Orb B: Organic Bio Shield */}
                <div className="absolute top-1/4 -left-16 glass-morphism p-3 rounded-full border border-emerald-400/50 z-30 shadow-xl flex items-center gap-2 animate-[float_8s_infinite_ease-in-out_3s]">
                  <Leaf className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white font-mono pr-2">100% Organic</span>
                </div>

                {/* Mini Orb C: Heart Rate Vitality */}
                {/* <div className="absolute -bottom-10 left-1/4 glass-morphism px-4 py-2.5 rounded-full border border-rose-500/50 z-30 shadow-xl flex items-center gap-2 animate-[float_10s_infinite_ease-in-out_1.5s]">
                  <Heart className="w-4 h-4 text-rose-400 animate-pulse" />
                  <span className="text-xs font-bold text-white font-mono">VITALITY: OPTIMAL</span>
                </div> */}

                {/* Main Logo Emblem Container */}
                <div className="relative food-halo transition-transform duration-700 hover:scale-105 flex items-center justify-center p-8 md:p-12 glass-morphism rounded-3xl border border-white/15 bg-white/[0.03] shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
                  <img
                    className="w-full max-w-md h-auto drop-shadow-[0_0_70px_rgba(255,107,53,0.8)] relative z-20 object-contain"
                    src="/logo1.png"
                    alt="CookVerse Website Logo"
                  />

                  {/* 3 Concentric Non-Overlapping Roaming Orbital HUD Rings */}
                  {/* Inner Orbital Track (High Opacity 0.75, Circular Roaming Path 1) */}
                  <div className="absolute pointer-events-none top-1/2 left-1/2 w-[440px] sm:w-[560px] aspect-square animate-roam-orbit-1 z-10">
                    <div className="w-full h-full border border-accent/60 border-dashed rounded-full flex items-start justify-center opacity-75">
                      <div className="w-3.5 h-3.5 -mt-1.75 rounded-full bg-accent shadow-[0_0_14px_#FF6B35]"></div>
                    </div>
                  </div>

                  {/* Middle Orbital Track (Mid Opacity 0.45, Circular Roaming Path 2) */}
                  <div className="absolute pointer-events-none top-1/2 left-1/2 w-[580px] sm:w-[740px] aspect-square animate-roam-orbit-2 z-10">
                    <div className="w-full h-full border border-cyan/50 rounded-full flex items-end justify-center opacity-45">
                      <div className="w-3.5 h-3.5 -mb-1.75 rounded-full bg-cyan shadow-[0_0_14px_#00D4FF]"></div>
                    </div>
                  </div>

                  {/* Outer Orbital Track (Subtle Opacity 0.25, Circular Roaming Path 3) */}
                  <div className="absolute pointer-events-none top-1/2 left-1/2 w-[720px] sm:w-[920px] aspect-square animate-roam-orbit-3 z-10">
                    <div className="w-full h-full border border-emerald-400/40 border-dotted rounded-full flex items-center justify-start opacity-25">
                      <div className="w-3.5 h-3.5 -ml-1.75 rounded-full bg-emerald-400 shadow-[0_0_14px_#10B981]"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
