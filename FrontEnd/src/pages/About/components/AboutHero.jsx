import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";

export default function AboutHero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
      <div
        className="pointer-events-none absolute -top-40 left-1/3 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(249,115,22,0.25), rgba(244,63,94,0.08), transparent)",
        }}
      />
      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Text on Left */}
          <div className="text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-white/[0.03] px-4 py-1.5 backdrop-blur-md mb-6">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-medium tracking-wide text-amber-400">
                Our Story &amp; Vision
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] text-white">
              Revolutionizing How the{" "}
              <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                World Cooks
              </span>{" "}
              with AI
            </h1>

            <p className="mt-6 text-base md:text-lg text-neutral-400 leading-relaxed max-w-xl">
              CookVerse exists to put a knowledgeable sous-chef in every kitchen —
              one that turns pantry guesswork into confident cooking, cuts down on
              food waste, and makes eating well feel effortless instead of like
              homework.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-900/30 transition-transform hover:scale-[1.03]"
              >
                Start Cooking Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/home#features"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/[0.06]"
              >
                Explore Features
              </Link>
            </div>
          </div>

          {/* Logo on Right */}
          <div className="relative flex justify-center items-center">
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/20 to-amber-500/10 rounded-3xl blur-2xl pointer-events-none" />
            <div className="relative w-full max-w-md bg-[#16120e]/60 border border-white/10 backdrop-blur-xl rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-center shadow-2xl shadow-black/60 group hover:border-amber-500/30 transition-all duration-300">
              <img
                src="/logo1.png"
                alt="CookVerse Logo"
                className="w-56 h-56 sm:w-72 sm:h-72 object-contain drop-shadow-[0_15px_35px_rgba(245,158,11,0.25)] group-hover:scale-105 transition-transform duration-300"
              />
              <div className="mt-4 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
                <span className="text-xs font-semibold text-amber-400 tracking-wide">
                  CookVerse AI Platform
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
