import React from "react";

export default function UnderDevelopment() {
  return (
    <div className="relative min-h-screen w-full bg-[#0B0F17] flex items-center justify-center overflow-hidden font-sans select-none">
      {/* ── Animated Background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Primary Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] sm:w-[750px] h-[550px] sm:h-[750px] bg-gradient-to-tr from-[#FF8A1C]/20 via-[#FF7200]/15 to-transparent rounded-full blur-[140px] animate-pulse duration-[4000ms]" />

        {/* Secondary Corner Glows */}
        <div
          className="absolute -top-40 -right-40 w-[450px] h-[450px] bg-amber-500/10 rounded-full blur-[130px] animate-pulse duration-[6000ms]"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-[450px] h-[450px] bg-orange-600/15 rounded-full blur-[130px] animate-pulse duration-[5000ms]"
          style={{ animationDelay: "2.5s" }}
        />

        {/* Subtle Ambient Rotation Rings */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[500px] aspect-square rounded-full border border-white/[0.04]"
          style={{
            animation: "spin 35s linear infinite",
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] sm:w-[720px] aspect-square rounded-full border border-dashed border-white/[0.025]"
          style={{
            animation: "spin 50s linear infinite reverse",
          }}
        />
      </div>

      {/* ── Minimalist Message ── */}
      <div className="relative z-10 text-center px-6 space-y-4">
        {/* Pulsing Dot */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/10 text-xs font-mono text-stone-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF8A1C] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF8A1C]" />
          </span>
          <span className="tracking-widest uppercase text-[10px]">Under Development</span>
        </div>

        {/* The single requested message */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Cook<span className="text-[#FF8A1C]">Verse</span> is in development
        </h1>

        <p className="text-sm sm:text-base text-stone-400 font-light tracking-wide">
          Stay tuned.
        </p>
      </div>

      {/* CSS Keyframes for slow rotation */}
      <style>{`
        @keyframes spin {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
