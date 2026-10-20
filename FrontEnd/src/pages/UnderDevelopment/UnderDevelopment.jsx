import React from "react";

export default function UnderDevelopment() {
  return (
    <main
      className="relative h-screen max-h-screen w-full bg-[#04060B] text-white flex flex-col justify-between items-center px-4 sm:px-8 py-3 sm:py-5 overflow-hidden select-none"
    >
      <h1 className="sr-only">CookVerse is cooking under cold heat</h1>

      {/* ── Layer 1: Ambient Blueprint & Astronomy Grid (Tightly Scaled to Viewport) ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {/* Deep space radial vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_62%,rgba(6,12,24,0)_0%,#04060B_80%)]" />

        {/* Global cold atmospheric glow on the right (restrained, no overflow) */}
        <div className="absolute right-[-10%] top-1/2 -translate-y-1/2 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-cyan-600/10 blur-[100px] pointer-events-none" />

        {/* Global heat atmospheric glow on the left (restrained, no overflow) */}
        <div className="absolute left-[-10%] top-1/2 -translate-y-1/2 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-orange-600/10 blur-[100px] pointer-events-none" />

        {/* Subtle Stardust Field */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff12_1px,transparent_1px)] [background-size:36px_36px] opacity-40" />

        {/* Blueprint Axis Lines & Orbital Rings — Centered on the Core Hero */}
        <div className="absolute top-[64%] sm:top-[65%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] sm:w-[540px] md:w-[620px] h-[420px] sm:h-[540px] md:h-[620px] pointer-events-none flex items-center justify-center">
          {/* Vertical axis line */}
          <div className="absolute top-0 bottom-0 left-1/2 w-[1px] -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent" />
          {/* Horizontal axis line */}
          <div className="absolute left-0 right-0 top-1/2 h-[1px] -translate-y-1/2 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />

          {/* Coordinate axis cross marks */}
          <span className="absolute top-1/2 left-[6%] -translate-y-1/2 text-cyan-400/35 text-[9px] font-mono">+</span>
          <span className="absolute top-1/2 right-[6%] -translate-y-1/2 text-cyan-400/35 text-[9px] font-mono">+</span>
          <span className="absolute left-1/2 top-[6%] -translate-x-1/2 text-cyan-400/35 text-[9px] font-mono">+</span>
          <span className="absolute left-1/2 bottom-[6%] -translate-x-1/2 text-cyan-400/35 text-[9px] font-mono">+</span>

          {/* Concentric Astronomical Orbital Rings */}
          {/* Outer Ring 1 (Dashed) */}
          <div className="absolute inset-0 rounded-full border border-dashed border-cyan-400/12 animate-spin-extremely-slow" />
          {/* Outer Ring 2 (Hairline) */}
          <div className="absolute inset-[10%] rounded-full border border-cyan-400/15" />
          {/* Mid Ring 3 */}
          <div className="absolute inset-[24%] rounded-full border border-sky-400/18 animate-spin-reverse-slow" />
          {/* Inner Ring 4 */}
          <div className="absolute inset-[36%] rounded-full border border-orange-400/20" />

          {/* Orbiting Satellite Node: Amber planetoid (upper-left, ~10:30) */}
          <div className="absolute top-[24%] left-[20%] w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-gradient-to-br from-amber-300 to-orange-500 shadow-[0_0_12px_#ff8a1c] animate-float-satellite-amber">
            <div className="absolute -inset-1 rounded-full border border-orange-400/40 animate-ping opacity-60" />
          </div>

          {/* Orbiting Satellite Node: Small Amber spark (lower-left, ~7:30) */}
          <div className="absolute bottom-[24%] left-[28%] w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-orange-400 shadow-[0_0_10px_#ff6b00]" />

          {/* Orbiting Satellite Node: Electric Cyan planetoid (lower-right, ~4:30) */}
          <div className="absolute bottom-[20%] right-[24%] w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full bg-gradient-to-br from-cyan-200 to-sky-500 shadow-[0_0_12px_#00f0ff] animate-float-satellite-cyan">
            <div className="absolute -inset-1 rounded-full border border-cyan-400/40 animate-ping opacity-60" />
          </div>
        </div>
      </div>

      {/* ── Top Header ── */}
      <header className="relative z-20 w-full max-w-5xl mx-auto flex items-center justify-between pt-1">
        {/* Left: Brand Logo & Wordmark */}
        <div className="flex items-center gap-2.5">
          <img
            src="/logo1.png"
            alt="CookVerse"
            className="w-7 h-7 sm:w-8 sm:h-8 object-contain drop-shadow-[0_0_10px_rgba(255,140,0,0.85)] transform transition-transform hover:scale-105"
          />
          <span className="text-xs sm:text-sm tracking-[0.25em] uppercase font-medium text-stone-200">
            CookVerse
          </span>
        </div>

        {/* Right: "Cold Heat Lab" Outlined Pill */}
        <div className="px-3 sm:px-3.5 py-1 rounded-full border border-cyan-500/35 bg-cyan-950/25 text-cyan-200/90 text-[10px] sm:text-xs tracking-wider font-light shadow-[0_0_15px_rgba(6,182,212,0.18)] backdrop-blur-md">
          Cold Heat Lab
        </div>
      </header>

      {/* ── Main Center Content Section (Fits comfortably without scrolling) ── */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center max-w-2xl mx-auto my-auto px-4 w-full">
        {/* ── Center Typography (Text UP) ── */}
        <div className="flex flex-col items-center mt-1 sm:mt-2 mb-3 sm:mb-4">
          {/* "WORK IN PROGRESS" Outlined Badge */}
          <div className="inline-flex items-center px-3.5 py-1 rounded-full border border-amber-500/40 bg-amber-950/25 text-amber-200/90 text-[10px] tracking-[0.25em] font-medium uppercase shadow-[0_0_12px_rgba(245,158,11,0.2)] backdrop-blur-md mb-2 sm:mb-3">
            Work in Progress
          </div>

          {/* Headline: "CookVerse is cooking" with #ColdHeat Orange-to-Cyan Gradient */}
          <h2 className="text-2xl sm:text-4xl md:text-[44px] font-light tracking-tight leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7A1A] via-[#FFA447] to-[#FFC278] drop-shadow-[0_0_25px_rgba(255,122,26,0.5)] font-normal">
              CookVerse{" "}
            </span>
            <span className="text-stone-100 font-light">is </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A5F3FC] via-[#38BDF8] to-[#0284C7] drop-shadow-[0_0_25px_rgba(56,189,248,0.5)] font-normal">
              cooking
            </span>
          </h2>

          {/* Supporting Text */}
          <p className="mt-2 text-xs sm:text-[13px] text-stone-300/80 font-light tracking-wide max-w-sm sm:max-w-md leading-relaxed">
            Where culinary craft meets quiet precision.
            <br className="hidden sm:inline" />
            {" "}A fresh recipe experience is being brought to life.
          </p>
        </div>

        {/* ── The Living #ColdHeat Energy Core (Proportionally Scaled Hero) ── */}
        <div className="relative flex items-center justify-center w-[240px] sm:w-[300px] md:w-[340px] aspect-square my-1 sm:my-2">
          {/* Asymmetric Dual Plasma Nebula Wings (Restrained, elegant feathering) */}
          {/* Left Wing: Fiery Orange Plasma */}
          <div className="plasma-wing-left absolute -left-8 sm:-left-12 top-0 bottom-0 w-[140px] sm:w-[190px] pointer-events-none" />

          {/* Right Wing: Electric Cyan Plasma */}
          <div className="plasma-wing-right absolute -right-8 sm:-right-12 top-0 bottom-0 w-[140px] sm:w-[190px] pointer-events-none" />

          {/* Fiery Solar Corona & Plasma Flare Ring (Turbulent Heat Eruption) */}
          <div className="absolute inset-5 sm:inset-7 rounded-full solar-corona pointer-events-none animate-corona-swirl" />

          {/* Heat Waves Expanding (Subtle, restrained) */}
          <div className="absolute inset-7 sm:inset-9 rounded-full border border-orange-500/35 animate-heat-wave-1 pointer-events-none" />
          <div className="absolute inset-9 sm:inset-12 rounded-full border border-amber-400/25 animate-heat-wave-2 pointer-events-none" />

          {/* The Inner Scorched Metal Induction Core Well */}
          <div className="relative w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full p-[2.5px] bg-gradient-to-b from-[#FFA53B] via-[#E8590C] to-[#7A1D00] shadow-[0_0_35px_rgba(255,107,0,0.65),0_0_70px_rgba(255,70,0,0.4)] animate-core-pulse">
            {/* Core Dark Well Background */}
            <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_50%_50%,#2D1305_0%,#190802_55%,#090301_100%)] flex items-center justify-center relative overflow-hidden shadow-[inset_0_0_25px_rgba(255,115,0,0.7),inset_0_0_50px_rgba(180,45,0,0.8)] border border-orange-500/40">
              {/* Internal Incandescent Amber Shimmer */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-400/12 to-orange-500/20 animate-pulse-glow pointer-events-none" />

              {/* Sweeping Light Sheen */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent -translate-x-full animate-sheen pointer-events-none" />

              {/* Glowing CookVerse Logo (Incandescent Golden Flame) */}
              <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 flex items-center justify-center animate-logo-breathe">
                <img
                  src="/logo1.png"
                  alt="CookVerse Energy Core"
                  className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(255,170,50,0.95)] drop-shadow-[0_0_30px_rgba(255,90,0,0.7)]"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer with Blueprint Divider Line & Amber Core Bead ── */}
      <footer className="relative z-20 w-full max-w-4xl mx-auto pt-1 pb-1">
        {/* Horizontal Precision Line with Center Glowing Bead */}
        <div className="relative w-full flex items-center justify-center mb-2">
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_10px_#ff9900]" />
        </div>

        {/* Footer Labels Row */}
        <div className="flex flex-row items-center justify-between text-[10px] sm:text-[11px] text-stone-400/70 font-light tracking-wide px-1">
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
            radial-gradient(ellipse at 35% 50%, rgba(255, 110, 0, 0.42) 0%, rgba(255, 60, 0, 0.2) 45%, transparent 70%),
            radial-gradient(circle at 15% 30%, rgba(255, 170, 40, 0.3) 0%, transparent 60%);
          filter: blur(20px);
          opacity: 0.85;
          animation: plasmaSwirlLeft 8s ease-in-out infinite alternate;
        }

        /* Asymmetric Cold Cyan Right Plasma Wing */
        .plasma-wing-right {
          background: 
            radial-gradient(ellipse at 65% 50%, rgba(0, 220, 255, 0.42) 0%, rgba(0, 100, 255, 0.2) 50%, transparent 70%),
            radial-gradient(circle at 85% 70%, rgba(56, 189, 248, 0.3) 0%, transparent 60%);
          filter: blur(20px);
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
          filter: blur(10px);
          opacity: 0.72;
          mix-blend-mode: screen;
        }

        /* Keyframes: Core & Flare Dynamics */
        @keyframes coronaSwirl {
          0% {
            transform: rotate(0deg) scale(0.97);
            opacity: 0.65;
          }
          50% {
            transform: rotate(180deg) scale(1.03);
            opacity: 0.85;
          }
          100% {
            transform: rotate(360deg) scale(0.97);
            opacity: 0.65;
          }
        }

        @keyframes corePulse {
          0%, 100% {
            transform: scale(0.98);
            box-shadow: 0 0 30px rgba(255, 107, 0, 0.6), 0 0 60px rgba(255, 70, 0, 0.35);
          }
          50% {
            transform: scale(1.02);
            box-shadow: 0 0 45px rgba(255, 140, 20, 0.8), 0 0 85px rgba(255, 80, 0, 0.5);
          }
        }

        @keyframes logoBreathe {
          0%, 100% {
            transform: scale(0.98);
            filter: drop-shadow(0 0 14px rgba(255, 170, 50, 0.9)) drop-shadow(0 0 28px rgba(255, 90, 0, 0.6));
          }
          50% {
            transform: scale(1.03);
            filter: drop-shadow(0 0 20px rgba(255, 200, 80, 1)) drop-shadow(0 0 40px rgba(255, 110, 0, 0.8));
          }
        }

        @keyframes plasmaSwirlLeft {
          0% {
            transform: translateY(-6px) scale(0.96);
            opacity: 0.75;
          }
          100% {
            transform: translateY(8px) scale(1.04);
            opacity: 0.95;
          }
        }

        @keyframes plasmaSwirlRight {
          0% {
            transform: translateY(8px) scale(1.04);
            opacity: 0.95;
          }
          100% {
            transform: translateY(-6px) scale(0.96);
            opacity: 0.75;
          }
        }

        @keyframes heatWave {
          0% {
            transform: scale(0.93);
            opacity: 0.55;
          }
          50% {
            opacity: 0.2;
          }
          100% {
            transform: scale(1.15);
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
          50% { transform: translate(-3px, -4px) scale(1.1); }
        }

        @keyframes satelliteCyan {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(4px, 3px) scale(1.1); }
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
