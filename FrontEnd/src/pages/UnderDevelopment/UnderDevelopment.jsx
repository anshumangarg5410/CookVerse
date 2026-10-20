import React from "react";
import { Sparkles } from "lucide-react";

export default function UnderDevelopment() {
  return (
    <main
      className="relative min-h-screen w-full bg-[#07080B] text-white flex flex-col justify-between items-center px-4 py-8 overflow-hidden select-none"
      style={{ minHeight: "100dvh" }}
    >
      <h1 className="sr-only">CookVerse is cooking under cold heat</h1>

      {/* ── Ambient Background Lighting (Bluish Tint All Over) ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Deep blue-tinted base vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(14,165,233,0.12)_0%,rgba(15,23,42,0.4)_45%,#060810_80%)]" />

        {/* Primary animated bluish aura (upper/ambient) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[850px] md:w-[1100px] h-[600px] sm:h-[850px] md:h-[1100px] rounded-full bg-cyan-500/10 blur-[130px] sm:blur-[180px] animate-blue-drift pointer-events-none" />

        {/* Secondary animated deep sapphire/sky blue tint */}
        <div className="absolute top-1/2 left-1/2 -translate-x-[45%] -translate-y-[55%] w-[450px] sm:w-[650px] md:w-[850px] h-[450px] sm:h-[650px] md:h-[850px] rounded-full bg-blue-600/10 blur-[120px] sm:blur-[160px] animate-blue-pulse pointer-events-none" />

        {/* Subtle celestial dust */}
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf818_1px,transparent_1px)] [background-size:32px_32px] opacity-60" />
      </div>

      {/* ── Animated Flashing Circles (Geometric Layers with Bluish Tint) ── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center">
        {/* Ripple Wave 1 (Expansive outer bluish ripple) */}
        <div className="circle-ripple circle-ripple-1 w-[620px] sm:w-[820px] md:w-[1020px] h-[620px] sm:h-[820px] md:h-[1020px] rounded-full border border-sky-400/15" />

        {/* Ripple Wave 2 (Mid-outer cyan ripple) */}
        <div className="circle-ripple circle-ripple-2 w-[480px] sm:w-[640px] md:w-[800px] h-[480px] sm:h-[640px] md:h-[800px] rounded-full border border-cyan-400/20" />

        {/* Dotted orbital ring (slow rotation with bluish shimmer) */}
        <div className="w-[360px] sm:w-[480px] md:w-[600px] h-[360px] sm:h-[480px] md:h-[600px] rounded-full border border-dashed border-cyan-300/15 animate-spin-slow animate-flash-subtle" />

        {/* Smooth bluish glow ring */}
        <div className="absolute w-[280px] sm:w-[370px] md:w-[460px] h-[280px] sm:h-[370px] md:h-[460px] rounded-full p-[1px] bg-gradient-to-tr from-cyan-400/30 via-blue-500/15 to-sky-400/30 animate-flash-ring">
          <div className="w-full h-full rounded-full bg-[#060810]/70 backdrop-blur-[2px]" />
        </div>

        {/* Inner transition ring (bluish exterior meeting orange core) */}
        <div className="absolute w-[200px] sm:w-[260px] md:w-[320px] h-[200px] sm:h-[260px] md:h-[320px] rounded-full border border-cyan-400/25 animate-flash-core shadow-[0_0_50px_rgba(56,189,248,0.2)]" />
      </div>

      {/* ── Top Bar / Minimal Header ── */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between pt-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-cyan-950/40 border border-cyan-500/20 flex items-center justify-center p-1 backdrop-blur-sm shadow-[0_0_15px_rgba(56,189,248,0.15)]">
            <img
              src="/logo1.png"
              alt="CookVerse Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-xs sm:text-sm tracking-[0.2em] uppercase font-semibold text-stone-200">
            CookVerse
          </span>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/30 border border-cyan-500/20 backdrop-blur-md shadow-[0_0_15px_rgba(56,189,248,0.1)]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
          </span>
          <span className="text-[11px] sm:text-xs text-cyan-200/80 font-light tracking-wider">
            Cold Heat Lab
          </span>
        </div>
      </header>

      {/* ── Center Content ── */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center max-w-2xl mx-auto my-auto px-4 py-8">
        {/* Animated Central Circle: Warm Orange Tint Inside, Radiating to Bluish Outdoors */}
        <div className="relative mb-8 sm:mb-10 flex items-center justify-center">
          {/* Outer Bluish Halo directly framing the circle */}
          <div className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-cyan-500/20 blur-2xl animate-pulse-slow pointer-events-none" />

          {/* Exterior rotating glowing border ring (Cyan-Blue gradient with warm ember tip) */}
          <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-cyan-400/50 via-sky-300/30 to-amber-500/40 animate-flash-ring blur-[2px] opacity-85" />

          {/* Main Circle Container: Warm Orange Tint INSIDE */}
          <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-full p-[1.5px] bg-gradient-to-b from-cyan-400/40 via-amber-500/30 to-orange-500/50 shadow-[0_0_45px_rgba(56,189,248,0.25)] backdrop-blur-md">
            {/* The Inner Core with Orange Tint */}
            <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,107,53,0.32)_0%,rgba(249,115,22,0.18)_50%,rgba(10,14,24,0.94)_100%)] flex items-center justify-center relative overflow-hidden border border-orange-500/20 shadow-[inset_0_0_30px_rgba(255,107,53,0.25)]">
              {/* Subtle ambient warm pulse right in the core */}
              <div className="absolute inset-0 bg-orange-500/10 rounded-full animate-orange-breathe pointer-events-none" />

              {/* Gentle light sheen sweeping across */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-300/[0.08] to-transparent -translate-x-full animate-shimmer pointer-events-none" />

              {/* CookVerse Official Logo inside Circle */}
              <img
                src="/logo1.png"
                alt="CookVerse Logo"
                className="w-full h-full object-contain p-3.5 sm:p-4 drop-shadow-[0_4px_20px_rgba(255,107,53,0.35)] transform transition-transform duration-500 hover:scale-105 relative z-10"
                loading="eager"
              />
            </div>
          </div>

          {/* Micro accent sparkle */}
          <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-cyan-300 drop-shadow-[0_0_10px_rgba(56,189,248,0.9)] animate-bounce-subtle" />
        </div>

        {/* Badge: Under Development */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/40 border border-cyan-500/20 backdrop-blur-md mb-5 shadow-[0_0_15px_rgba(56,189,248,0.08)]">
          <span className="text-[11px] sm:text-xs font-medium tracking-[0.25em] uppercase text-cyan-100/90">
            Work in Progress
          </span>
        </div>

        {/* Primary Statement */}
        <div className="space-y-2 sm:space-y-3">
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-stone-100">
            CookVerse is cooking
          </h2>
          <div className="text-3xl sm:text-5xl md:text-6xl font-medium tracking-tight">
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-orange-400 bg-clip-text text-transparent drop-shadow-[0_0_40px_rgba(56,189,248,0.35)]">
              under cold heat..
            </span>
          </div>
        </div>

        {/* Poetic Subtext */}
        <p className="mt-6 text-sm sm:text-base text-stone-300/80 font-light max-w-md leading-relaxed">
          Where culinary craft meets quiet precision. A fresh recipe experience is being brought to life.
        </p>

        {/* Subtle progress indicator dots (Orange core radiating to Cyan) */}
        <div className="mt-8 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)] animate-pulse" />
          <span className="w-10 h-[1.5px] bg-gradient-to-r from-orange-400 via-sky-400 to-cyan-400 opacity-60" />
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(56,189,248,0.8)] animate-pulse" />
        </div>
      </section>

      {/* ── Bottom Bar / Minimal Footer ── */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 border-t border-cyan-500/10 text-[11px] sm:text-xs text-stone-400/70 font-light">
        <span>CookVerse &copy; {new Date().getFullYear()}</span>
        <span className="tracking-wide text-cyan-300/60">Infusing flavor with code</span>
        <span>Coming Soon</span>
      </footer>

      {/* ── Scoped Animation Styles (Continuous, Seamless Bluish Aura + Orange Core) ── */}
      <style>{`
        @keyframes blueDrift {
          0%, 100% {
            opacity: 0.16;
            transform: translate(-50%, -50%) scale(0.96);
          }
          50% {
            opacity: 0.28;
            transform: translate(-50%, -50%) scale(1.06);
          }
        }

        @keyframes bluePulse {
          0%, 100% {
            opacity: 0.14;
            transform: translate(-45%, -55%) scale(0.94);
          }
          50% {
            opacity: 0.25;
            transform: translate(-45%, -55%) scale(1.08);
          }
        }

        @keyframes orangeBreathe {
          0%, 100% {
            opacity: 0.18;
            transform: scale(0.96);
          }
          50% {
            opacity: 0.35;
            transform: scale(1.04);
          }
        }

        @keyframes flashRing {
          0%, 100% {
            opacity: 0.45;
            transform: scale(0.98) rotate(0deg);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.02) rotate(180deg);
          }
        }

        @keyframes flashCore {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.96);
          }
          50% {
            opacity: 0.75;
            transform: scale(1.03);
          }
        }

        @keyframes flashSubtle {
          0%, 100% {
            opacity: 0.2;
          }
          50% {
            opacity: 0.45;
          }
        }

        @keyframes rippleWave {
          0% {
            transform: scale(0.88);
            opacity: 0.05;
          }
          50% {
            opacity: 0.35;
          }
          100% {
            transform: scale(1.18);
            opacity: 0.02;
          }
        }

        @keyframes shimmerEffect {
          100% {
            transform: translateX(100%);
          }
        }

        @keyframes bounceSubtle {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }

        .animate-blue-drift {
          animation: blueDrift 8s ease-in-out infinite;
        }

        .animate-blue-pulse {
          animation: bluePulse 10s ease-in-out infinite 2s;
        }

        .animate-orange-breathe {
          animation: orangeBreathe 4s ease-in-out infinite;
        }

        .animate-flash-ring {
          animation: flashRing 9s ease-in-out infinite;
        }

        .animate-flash-core {
          animation: flashCore 5s ease-in-out infinite;
        }

        .animate-flash-subtle {
          animation: flashSubtle 6s ease-in-out infinite;
        }

        .circle-ripple {
          position: absolute;
          animation: rippleWave 8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
        }

        .circle-ripple-1 {
          animation-delay: 0s;
        }

        .circle-ripple-2 {
          animation-delay: 4s;
        }

        .animate-shimmer {
          animation: shimmerEffect 3.5s infinite;
        }

        .animate-bounce-subtle {
          animation: bounceSubtle 3s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-blue-drift,
          .animate-blue-pulse,
          .animate-orange-breathe,
          .animate-flash-ring,
          .animate-flash-core,
          .animate-flash-subtle,
          .circle-ripple,
          .animate-shimmer,
          .animate-bounce-subtle {
            animation: none !important;
            opacity: 0.3 !important;
          }
        }
      `}</style>
    </main>
  );
}
