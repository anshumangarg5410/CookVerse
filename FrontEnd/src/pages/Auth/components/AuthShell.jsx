import { Link } from "react-router-dom";
import {
  Utensils,
  ChefHat,
  Flame,
  BrainCircuit,
  Sparkles,
  Zap,
  Activity,
} from "lucide-react";

export default function AuthShell({ children }) {
  return (
    <div className="hero-mesh-bg text-ink min-h-screen flex flex-col items-center justify-center p-3 sm:p-6 relative overflow-hidden py-4 sm:py-6">
      {/* Top & Bottom Animated Scanlines */}
      <div className="scanline top-0 left-0"></div>
      <div className="scanline bottom-0 left-0"></div>

      {/* Background Liquid Blobs matching HeroSection */}
      <div className="liquid-blob w-[450px] md:w-[650px] h-[450px] md:h-[650px] bg-accent -top-20 -left-20 opacity-30 pointer-events-none"></div>
      <div className="liquid-blob w-[400px] md:w-[550px] h-[400px] md:h-[550px] bg-vivid -bottom-20 -right-20 animate-[blob-float_12s_infinite_alternate-reverse] opacity-25 pointer-events-none"></div>
      <div className="liquid-blob w-[350px] md:w-[450px] h-[350px] md:h-[450px] bg-cyan top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-15 pointer-events-none"></div>

      {/* FLOATING CULINARY HUD BADGES (Centered Vertically on Left & Right Margins) */}
      {/* Middle Left Floating Badge */}
      {/* <div className="absolute top-1/2 -translate-y-1/2 left-8 hidden 2xl:flex items-center gap-3 glass-morphism p-3.5 rounded-2xl border border-cyan/40 z-20 shadow-xl animate-[float_8s_infinite_ease-in-out] pointer-events-none">
        <BrainCircuit className="w-4 h-4 text-cyan animate-pulse" />
        <div className="text-left font-mono">
          <div className="text-[9px] text-cyan font-bold tracking-wider">CHEF_PROTOCOL</div>
          <div className="text-xs font-extrabold text-white">AI Neural Engine Ready</div>
        </div>
      </div> */}

      {/* Middle Right Floating Badge */}
      {/* <div className="absolute top-1/2 -translate-y-1/2 right-8 hidden 2xl:flex items-center gap-3 glass-morphism p-3.5 rounded-2xl border border-amber-500/40 z-20 shadow-xl animate-[float_9s_infinite_ease-in-out_1s] pointer-events-none">
        <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
        <div className="text-left font-mono">
          <div className="text-[9px] text-amber-300 font-bold tracking-wider">SECURE_GATEWAY</div>
          <div className="text-xs font-extrabold text-white">256-bit Encrypted Session</div>
        </div>
      </div> */}

      {/* Header / Brand Logo */}
      <div className="relative z-20 mb-4 text-center">
        <Link
          to="/home"
          className="flex items-center justify-center space-x-3 group cursor-pointer"
        >
          <div className="relative food-halo">
            <img
              src="/logo1.png"
              alt="CookVerse Logo"
              className="h-10 md:h-12 w-auto filter drop-shadow-[0_0_20px_rgba(255,107,53,0.85)] group-hover:scale-105 transition-transform"
            />
          </div>
          <span className="font-ogg text-3xl md:text-4xl tracking-tight text-white font-extrabold">
            Cook<span className="text-accent">Verse</span>
          </span>
        </Link>
      </div>

      {/* Main Auth Container */}
      <div className="relative z-20 w-full max-w-4xl lg:max-w-5xl bg-[#12100E]/90 backdrop-blur-3xl border border-white/15 rounded-[2rem] p-5 sm:p-8 md:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden my-auto">
        {children}
      </div>

      {/* Footer Info */}
      <div className="relative z-20 mt-4 text-[11px] font-mono text-neutral-400 uppercase tracking-widest text-center font-bold">
        &copy; 2026 CookVerse. All rights reserved. 🍳
      </div>
    </div>
  );
}
