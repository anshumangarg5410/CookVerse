import React from "react";

export default function UnderDevelopment() {
  return (
    <main className="relative h-screen max-h-screen w-full bg-[#030508] text-white flex flex-col justify-between items-center px-6 sm:px-10 py-5 overflow-hidden select-none font-sans">
      <h1 className="sr-only">CookVerse is cooking under cold heat</h1>

      {/* ── Ambient Space Background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft cold aura on right */}
        <div className="absolute right-[-5%] top-[55%] -translate-y-1/2 w-[350px] sm:w-[480px] h-[350px] sm:h-[480px] rounded-full bg-cyan-500/[0.04] blur-[100px]" />
        {/* Soft heat aura on left */}
        <div className="absolute left-[-5%] top-[55%] -translate-y-1/2 w-[350px] sm:w-[480px] h-[350px] sm:h-[480px] rounded-full bg-orange-500/[0.04] blur-[100px]" />
      </div>

      {/* ── Top Header ── */}
      <header className="relative z-20 w-full max-w-6xl mx-auto flex items-center justify-between pt-1">
        {/* Left: Brand Icon + Letter-spaced COOKVERSE */}
        <div className="flex items-center gap-3">
          <img
            src="/logo1.png"
            alt="CookVerse"
            className="w-7 h-7 sm:w-8 sm:h-8 object-contain drop-shadow-[0_0_10px_rgba(255,140,0,0.8)]"
          />
          <span className="text-xs sm:text-[13px] tracking-[0.25em] uppercase font-semibold text-stone-200">
            CookVerse
          </span>
        </div>

        {/* Right: "Cold Heat Lab" Outlined Pill with Glowing Blue LED Dot */}
        <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-cyan-500/35 bg-[#050C16]/60 backdrop-blur-md shadow-[0_0_18px_rgba(0,200,255,0.12)]">
          <span className="text-[11px] sm:text-xs text-stone-300 font-light tracking-wide">
            Cold Heat Lab
          </span>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400 shadow-[0_0_8px_#00E5FF]" />
          </span>
        </div>
      </header>

      {/* ── Main Center Section ── */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center max-w-3xl mx-auto my-auto w-full px-4">
        {/* "WORK IN PROGRESS" Badge */}
        <div className="inline-flex items-center px-4 py-1 rounded-full border border-amber-500/35 bg-[#140B04]/50 text-amber-200/90 text-[10px] tracking-[0.28em] font-medium uppercase shadow-[0_0_12px_rgba(245,158,11,0.15)] backdrop-blur-md mb-3">
          Work in Progress
        </div>

        {/* Headline: "CookVerse is cooking" with Orange-to-Cyan Split Glow */}
        <h2 className="text-3xl sm:text-5xl md:text-[52px] font-light tracking-tight leading-tight">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7A1A] to-[#FFA447] drop-shadow-[0_0_24px_rgba(255,122,26,0.4)] font-normal">
            CookVerse{" "}
          </span>
          <span className="text-stone-100 font-light">is </span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#67E8F9] to-[#38BDF8] drop-shadow-[0_0_24px_rgba(56,189,248,0.4)] font-normal">
            cooking
          </span>
        </h2>

        {/* Supporting Subtitle */}
        <p className="mt-2.5 text-xs sm:text-[13px] text-stone-300/80 font-light tracking-wide max-w-md leading-relaxed">
          Where culinary craft meets quiet precision.
          <br />
          A fresh recipe experience is being brought to life.
        </p>

        {/* ── Center Stage: 2 Rotating Circles (Clockwise & Anti-Clockwise) + Steady Core ── */}
        <div className="relative flex items-center justify-center w-[300px] sm:w-[380px] md:w-[420px] aspect-square mt-5 sm:mt-6 mb-2">
          
          {/* ── CIRCLE 1: Outer Ring (Rotates CLOCKWISE) ── */}
          <div className="absolute inset-0 flex items-center justify-center animate-spin-clockwise pointer-events-none">
            <svg
              className="w-full h-full"
              viewBox="0 0 420 420"
              fill="none"
            >
              <defs>
                <linearGradient id="outerRingGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#FF7700" stopOpacity="0.8" />
                  <stop offset="35%" stopColor="#FFAA33" stopOpacity="0.4" />
                  <stop offset="65%" stopColor="#00A8FF" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.8" />
                </linearGradient>
              </defs>

              <circle
                cx="210"
                cy="210"
                r="180"
                stroke="url(#outerRingGrad)"
                strokeWidth="1.2"
                strokeDasharray="4 2"
                className="opacity-85"
              />
            </svg>

            {/* Satellite 1: Upper-Left Amber Orb with 4-Point Lens Sparkle */}
            <div className="absolute top-[16%] left-[17%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
              <div className="absolute w-5 h-[1.5px] bg-amber-300 shadow-[0_0_8px_#FFAA00]" />
              <div className="absolute h-5 w-[1.5px] bg-amber-300 shadow-[0_0_8px_#FFAA00]" />
              <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-orange-500 to-amber-300 shadow-[0_0_12px_#FF9900]" />
            </div>

            {/* Satellite 3: Lower-Right Cyan Target Orb */}
            <div className="absolute bottom-[17%] right-[18%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full border border-cyan-400/90 shadow-[0_0_10px_#00E5FF] flex items-center justify-center bg-[#030A14]">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_6px_#00F0FF]" />
              </div>
            </div>
          </div>

          {/* ── CIRCLE 2: Inner Ring (Rotates ANTI-CLOCKWISE) ── */}
          <div className="absolute inset-0 flex items-center justify-center animate-spin-anticlockwise pointer-events-none">
            <svg
              className="w-full h-full"
              viewBox="0 0 420 420"
              fill="none"
            >
              <defs>
                <linearGradient id="innerRingGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#FF6600" stopOpacity="0.5" />
                  <stop offset="50%" stopColor="#FF9933" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#00C8FF" stopOpacity="0.5" />
                </linearGradient>
              </defs>

              <circle
                cx="210"
                cy="210"
                r="130"
                stroke="url(#innerRingGrad)"
                strokeWidth="1.2"
                strokeDasharray="2 3"
                className="opacity-75"
              />
            </svg>

            {/* Satellite 2: Lower-Left Amber Spark */}
            <div className="absolute bottom-[23%] left-[26%] -translate-x-1/2 -translate-y-1/2">
              <div className="w-2 h-2 rounded-full bg-orange-400 shadow-[0_0_8px_#FF6600]" />
            </div>
          </div>

          {/* ── Central Living Energy Core (STAYS COMPLETELY STILL) ── */}
          <div className="relative flex items-center justify-center">
            {/* Steady Warm Radial Aura (Still) */}
            <div className="absolute w-44 sm:w-52 md:w-56 h-44 sm:h-52 md:h-56 rounded-full bg-[radial-gradient(circle,rgba(255,100,0,0.3)_0%,rgba(255,60,0,0.12)_45%,transparent_70%)] blur-lg pointer-events-none" />

            {/* Steady Neon Orange Border Ring (Still) */}
            <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-full p-[2px] bg-gradient-to-b from-[#FFA53B] via-[#FF6600] to-[#CC3300] shadow-[0_0_25px_rgba(255,100,0,0.7),0_0_50px_rgba(255,60,0,0.35)]">
              {/* Inner Scorched Well */}
              <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_50%_50%,#281206_0%,#150802_55%,#090301_100%)] flex items-center justify-center relative overflow-hidden shadow-[inset_0_0_20px_rgba(255,115,0,0.65),inset_0_0_40px_rgba(180,45,0,0.75)] border border-orange-500/30">
                {/* Steady Amber Glow Texture */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-400/10 to-orange-500/15 pointer-events-none" />

                {/* CookVerse Official Logo inside Core (Still, Crisp) */}
                <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 flex items-center justify-center">
                  <img
                    src="/logo1.png"
                    alt="CookVerse"
                    className="w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(255,170,50,0.9)] drop-shadow-[0_0_24px_rgba(255,90,0,0.6)]"
                    loading="eager"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-20 w-full max-w-5xl mx-auto pt-1 pb-1">
        {/* Horizontal Hairline Line with Center Glowing Amber Bead */}
        <div className="relative w-full flex items-center justify-center mb-2.5">
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#FFAA00]" />
        </div>

        {/* Footer Labels Row */}
        <div className="flex flex-row items-center justify-between text-[11px] text-stone-400/70 font-light tracking-wide px-1">
          <span>CookVerse &copy; 2026</span>
          <span className="text-stone-300/80 font-normal tracking-wider">Infusing flavor with code</span>
          <span>Coming Soon</span>
        </div>
      </footer>

      {/* ── Clean Rotation Keyframes ── */}
      <style>{`
        @keyframes spinClockwise {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes spinAnticlockwise {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-360deg); }
        }

        .animate-spin-clockwise {
          animation: spinClockwise 28s linear infinite;
        }

        .animate-spin-anticlockwise {
          animation: spinAnticlockwise 20s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-spin-clockwise,
          .animate-spin-anticlockwise {
            animation: none !important;
          }
        }
      `}</style>
    </main>
  );
}
