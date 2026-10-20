import React from "react";

export default function UnderDevelopment() {
  return (
    <main
      className="relative min-h-screen w-full bg-[#04060B] text-white flex flex-col justify-between items-center px-4 sm:px-8 py-5 overflow-hidden select-none"
      style={{ minHeight: "100dvh" }}
    >
      <h1 className="sr-only">CookVerse is cooking under cold heat</h1>

      {/* ── Layer 1: Ambient Blueprint & Astronomy Grid (Centered on Energy Core) ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {/* Deep space radial vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_65%,rgba(6,12,24,0)_0%,#04060B_85%)]" />

        {/* Global cold atmospheric glow on the right */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[550px] sm:w-[750px] h-[550px] sm:h-[750px] rounded-full bg-cyan-600/8 blur-[140px] pointer-events-none" />

        {/* Global heat atmospheric glow on the left */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[550px] sm:w-[750px] h-[550px] sm:h-[750px] rounded-full bg-orange-600/8 blur-[140px] pointer-events-none" />

        {/* Subtle Stardust Field */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff12_1px,transparent_1px)] [background-size:40px_40px] opacity-45" />

        {/* Blueprint Axis Lines centered on core (offset towards lower-middle) */}
        <div className="absolute top-[62%] sm:top-[63%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] sm:w-[1100px] h-[850px] sm:h-[1100px] pointer-events-none">
          {/* Vertical axis line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-[1px] -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-400/15 to-transparent" />
          {/* Horizontal axis line */}
          <div className="absolute top-1/2 left-0 right-0 h-[1px] -translate-y-1/2 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent" />

          {/* Coordinate axis cross marks */}
          <span className="absolute top-1/2 left-[12%] -translate-y-1/2 text-cyan-400/30 text-[10px] font-mono">+</span>
          <span className="absolute top-1/2 right-[12%] -translate-y-1/2 text-cyan-400/30 text-[10px] font-mono">+</span>
          <span className="absolute left-1/2 top-[12%] -translate-x-1/2 text-cyan-400/30 text-[10px] font-mono">+</span>
          <span className="absolute left-1/2 bottom-[12%] -translate-x-1/2 text-cyan-400/30 text-[10px] font-mono">+</span>

          {/* Concentric Astronomical Orbital Rings */}
          {/* Outer Ring 1 */}
          <div className="absolute inset-0 rounded-full border border-dashed border-cyan-400/10 animate-spin-extremely-slow" />
          {/* Outer Ring 2 */}
          <div className="absolute inset-[10%] rounded-full border border-cyan-400/12 animate-pulse-subtle" />
          {/* Mid Ring 3 */}
          <div className="absolute inset-[22%] rounded-full border border-sky-400/15 animate-spin-reverse-slow" />
          {/* Inner Ring 4 */}
          <div className="absolute inset-[32%] rounded-full border border-orange-400/15" />

          {/* Orbiting Satellite Node: Amber planetoid (upper-left, ~10:30) */}
          <div className="absolute top-[28%] left-[24%] w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 shadow-[0_0_16px_#ff8a1c] animate-float-satellite-amber">
            <div className="absolute -inset-1 rounded-full border border-orange-400/30 animate-ping opacity-60" />
          </div>

          {/* Orbiting Satellite Node: Small Amber spark (lower-left, ~7:30) */}
          <div className="absolute bottom-[28%] left-[32%] w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-orange-400 shadow-[0_0_12px_#ff6b00]" />

          {/* Orbiting Satellite Node: Electric Cyan planetoid (lower-right, ~4:30) */}
          <div className="absolute bottom-[24%] right-[28%] w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-gradient-to-br from-cyan-200 to-sky-500 shadow-[0_0_16px_#00f0ff] animate-float-satellite-cyan">
            <div className="absolute -inset-1 rounded-full border border-cyan-400/40 animate-ping opacity-60" />
          </div>
        </div>
      </div>

      {/* ── Top Header ── */}
      <header className="relative z-20 w-full max-w-6xl mx-auto flex items-center justify-between pt-1 sm:pt-2">
        {/* Left: Brand Logo & Wordmark */}
        <div className="flex items-center gap-3">
          <img
            src="/logo1.png"
            alt="CookVerse"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain drop-shadow-[0_0_14px_rgba(255,140,0,0.85)] transform transition-transform hover:scale-105"
          />
          <span className="text-xs sm:text-sm tracking-[0.28em] uppercase font-medium text-stone-200">
            CookVerse
          </span>
        </div>

        {/* Right: "Cold Heat Lab" Outlined Pill */}
        <div className="px-3.5 sm:px-4 py-1.5 rounded-full border border-cyan-500/35 bg-cyan-950/25 text-cyan-200/90 text-[11px] sm:text-xs tracking-wider font-light shadow-[0_0_20px_rgba(6,182,212,0.18)] backdrop-blur-md">
          Cold Heat Lab
        </div>
      </header>

      {/* ── Main Center Content Section ── */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center max-w-3xl mx-auto my-auto px-4 w-full">
        {/* ── Center Typography (Text UP) ── */}
        <div className="flex flex-col items-center mt-2 sm:mt-4 mb-4 sm:mb-6">
          {/* "WORK IN PROGRESS" Outlined Badge */}
          <div className="inline-flex items-center px-4 py-1.5 rounded-full border border-amber-500/40 bg-amber-950/25 text-amber-200/90 text-[10px] sm:text-[11px] tracking-[0.28em] font-medium uppercase shadow-[0_0_16px_rgba(245,158,11,0.2)] backdrop-blur-md mb-4 sm:mb-5">
            Work in Progress
          </div>

          {/* Headline: "CookVerse is cooking" with #ColdHeat Orange-to-Cyan Gradient */}
          <h2 className="text-3xl sm:text-5xl md:text-[56px] font-light tracking-tight leading-tight sm:leading-none">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7A1A] via-[#FFA447] to-[#FFC278] drop-shadow-[0_0_35px_rgba(255,122,26,0.5)] font-normal">
              CookVerse{" "}
            </span>
            <span className="text-stone-100 font-light">is </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A5F3FC] via-[#38BDF8] to-[#0284C7] drop-shadow-[0_0_35px_rgba(56,189,248,0.5)] font-normal">
              cooking
            </span>
          </h2>

          {/* Supporting Text */}
          <p className="mt-3.5 sm:mt-4 text-xs sm:text-sm text-stone-300/80 font-light tracking-wide max-w-md leading-relaxed">
            Where culinary craft meets quiet precision.
            <br className="hidden sm:inline" />
            {" "}A fresh recipe experience is being brought to life.
          </p>
        </div>

        {/* ── The Living #ColdHeat Energy Core (Center Hero) ── */}
        <div className="relative flex items-center justify-center w-full max-w-[340px] sm:max-w-[460px] md:max-w-[520px] aspect-square my-2 sm:my-3">
          {/* Asymmetric Dual Plasma Nebula Wings */}
          {/* Left Wing: Swirling Incandescent Fiery Plasma */}
          <div className="plasma-wing-left absolute -left-12 sm:-left-20 top-0 bottom-0 w-[240px] sm:w-[340px] pointer-events-none" />

          {/* Right Wing: Swirling Electric Cold Cyan/Blue Plasma */}
          <div className="plasma-wing-right absolute -right-12 sm:-right-20 top-0 bottom-0 w-[240px] sm:w-[340px] pointer-events-none" />

          {/* Fiery Solar Corona & Plasma Flare Ring (Turbulent Heat Eruption) */}
          <div className="absolute inset-4 sm:inset-6 rounded-full solar-corona pointer-events-none animate-corona-swirl" />

          {/* Intense Radiating Heat Waves (Concentric expanding waves) */}
          <div className="absolute inset-8 sm:inset-10 rounded-full border border-orange-500/35 animate-heat-wave-1 pointer-events-none" />
          <div className="absolute inset-12 sm:inset-14 rounded-full border border-amber-400/25 animate-heat-wave-2 pointer-events-none" />

          {/* The Inner Scorched Metal Induction Core Well */}
          <div className="relative w-36 h-36 sm:w-48 sm:h-48 md:w-56 md:h-56 rounded-full p-[3px] bg-gradient-to-b from-[#FFA53B] via-[#E8590C] to-[#7A1D00] shadow-[0_0_50px_rgba(255,107,0,0.65),0_0_100px_rgba(255,70,0,0.45)] animate-core-pulse">
            {/* Core Dark Well Background */}
            <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_50%_50%,#2D1305_0%,#190802_55%,#090301_100%)] flex items-center justify-center relative overflow-hidden shadow-[inset_0_0_40px_rgba(255,115,0,0.7),inset_0_0_80px_rgba(180,45,0,0.8)] border border-orange-500/40">
              {/* Internal Incandescent Amber Shimmer */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-400/12 to-orange-500/20 animate-pulse-glow pointer-events-none" />

              {/* Sweeping Light Sheen */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent -translate-x-full animate-sheen pointer-events-none" />

              {/* Glowing CookVerse Logo (Incandescent Golden Flame) */}
              <div className="relative z-10 w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 flex items-center justify-center animate-logo-breathe">
                <img
                  src="/logo1.png"
                  alt="CookVerse Energy Core"
                  className="w-full h-full object-contain filter drop-shadow-[0_0_20px_rgba(255,170,50,0.95)] drop-shadow-[0_0_40px_rgba(255,90,0,0.7)]"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer with Blueprint Divider Line & Amber Core Bead ── */}
      <footer className="relative z-20 w-full max-w-5xl mx-auto pt-2 pb-1">
        {/* Horizontal Precision Line with Center Glowing Bead */}
        <div className="relative w-full flex items-center justify-center mb-3">
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_12px_#ff9900]" />
        </div>

        {/* Footer Labels Row */}
        <div className="flex flex-row items-center justify-between text-[11px] sm:text-xs text-stone-400/70 font-light tracking-wide px-1">
          <span>CookVerse &copy; 2026</span>
          <span className="text-stone-300/80 font-normal tracking-wider">Infusing flavor with code</span>
          <span>Coming Soon</span>
        </div>
      </footer>

      {/* ── Scoped Cinematic Styling & #ColdHeat Animations ── */}
      <style>{`
        /* Asymmetric Fiery Left Plasma Wing */
        .plasma-wing-left {
          background: 
            radial-gradient(ellipse at 40% 50%, rgba(255, 110, 0, 0.45) 0%, rgba(255, 60, 0, 0.25) 45%, transparent 75%),
            radial-gradient(circle at 20% 30%, rgba(255, 170, 40, 0.35) 0%, transparent 60%);
          filter: blur(28px);
          opacity: 0.85;
          animation: plasmaSwirlLeft 8s ease-in-out infinite alternate;
        }

        /* Asymmetric Cold Cyan Right Plasma Wing */
        .plasma-wing-right {
          background: 
            radial-gradient(ellipse at 60% 50%, rgba(0, 220, 255, 0.45) 0%, rgba(0, 100, 255, 0.25) 50%, transparent 75%),
            radial-gradient(circle at 80% 70%, rgba(56, 189, 248, 0.35) 0%, transparent 60%);
          filter: blur(28px);
          opacity: 0.85;
          animation: plasmaSwirlRight 8s ease-in-out infinite alternate;
        }

        /* Solar Corona / Flaming Filament Ring */
        .solar-corona {
          background: conic-gradient(
            from 180deg at 50% 50%,
            #ff4500 0deg,
            #ff8c00 60deg,
            #ffa500 120deg,
            #ff3300 180deg,
            #ff9900 240deg,
            #ff5500 300deg,
            #ff4500 360deg
          );
          filter: blur(14px);
          opacity: 0.75;
          mix-blend-mode: screen;
        }

        /* Keyframes: Core & Flare Dynamics */
        @keyframes coronaSwirl {
          0% {
            transform: rotate(0deg) scale(0.97);
            opacity: 0.65;
          }
          50% {
            transform: rotate(180deg) scale(1.04);
            opacity: 0.88;
          }
          100% {
            transform: rotate(360deg) scale(0.97);
            opacity: 0.65;
          }
        }

        @keyframes corePulse {
          0%, 100% {
            transform: scale(0.98);
            box-shadow: 0 0 45px rgba(255, 107, 0, 0.6), 0 0 90px rgba(255, 70, 0, 0.4);
          }
          50% {
            transform: scale(1.02);
            box-shadow: 0 0 65px rgba(255, 140, 20, 0.85), 0 0 120px rgba(255, 80, 0, 0.55);
          }
        }

        @keyframes logoBreathe {
          0%, 100% {
            transform: scale(0.98);
            filter: drop-shadow(0 0 18px rgba(255, 170, 50, 0.9)) drop-shadow(0 0 35px rgba(255, 90, 0, 0.65));
          }
          50% {
            transform: scale(1.03);
            filter: drop-shadow(0 0 26px rgba(255, 200, 80, 1)) drop-shadow(0 0 50px rgba(255, 110, 0, 0.85));
          }
        }

        @keyframes plasmaSwirlLeft {
          0% {
            transform: translateY(-8px) scale(0.95);
            opacity: 0.75;
          }
          100% {
            transform: translateY(12px) scale(1.06);
            opacity: 0.95;
          }
        }

        @keyframes plasmaSwirlRight {
          0% {
            transform: translateY(10px) scale(1.05);
            opacity: 0.95;
          }
          100% {
            transform: translateY(-10px) scale(0.95);
            opacity: 0.75;
          }
        }

        @keyframes heatWave {
          0% {
            transform: scale(0.92);
            opacity: 0.6;
          }
          50% {
            opacity: 0.25;
          }
          100% {
            transform: scale(1.18);
            opacity: 0;
          }
        }

        @keyframes spinSlow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes spinReverseSlow {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }

        @keyframes sheenSwipe {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        @keyframes satelliteAmber {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-4px, -6px) scale(1.12); }
        }

        @keyframes satelliteCyan {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(5px, 4px) scale(1.12); }
        }

        .animate-corona-swirl {
          animation: coronaSwirl 14s linear infinite;
        }

        .animate-core-pulse {
          animation: corePulse 5s ease-in-out infinite;
        }

        .animate-logo-breathe {
          animation: logoBreathe 5s ease-in-out infinite;
        }

        .animate-heat-wave-1 {
          animation: heatWave 6s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
        }

        .animate-heat-wave-2 {
          animation: heatWave 6s cubic-bezier(0.2, 0.8, 0.2, 1) infinite 3s;
        }

        .animate-spin-extremely-slow {
          animation: spinSlow 90s linear infinite;
        }

        .animate-spin-reverse-slow {
          animation: spinReverseSlow 60s linear infinite;
        }

        .animate-sheen {
          animation: sheenSwipe 4s ease-in-out infinite;
        }

        .animate-float-satellite-amber {
          animation: satelliteAmber 6s ease-in-out infinite;
        }

        .animate-float-satellite-cyan {
          animation: satelliteCyan 7s ease-in-out infinite;
        }

        .animate-pulse-subtle {
          animation: corePulse 8s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-corona-swirl,
          .animate-core-pulse,
          .animate-logo-breathe,
          .animate-heat-wave-1,
          .animate-heat-wave-2,
          .animate-spin-extremely-slow,
          .animate-spin-reverse-slow,
          .animate-sheen,
          .animate-float-satellite-amber,
          .animate-float-satellite-cyan,
          .plasma-wing-left,
          .plasma-wing-right {
            animation: none !important;
            opacity: 0.8 !important;
          }
        }
      `}</style>
    </main>
  );
}
