import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";

export default function AboutHero() {
  return (
    <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(249,115,22,0.25), rgba(244,63,94,0.08), transparent)",
        }}
      />
      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-white/[0.03] px-4 py-1.5 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-medium tracking-wide text-amber-400">
              Our Story &amp; Vision
            </span>
          </div>

          <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-[1.1] text-white">
            Revolutionizing How the{" "}
            <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
              World Cooks
            </span>{" "}
            with AI
          </h1>

          <p className="mt-6 text-base md:text-lg text-neutral-400 leading-relaxed">
            CookVerse exists to put a knowledgeable sous-chef in every kitchen —
            one that turns pantry guesswork into confident cooking, cuts down on
            food waste, and makes eating well feel effortless instead of like
            homework.
          </p>

          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
            >
              Start Cooking Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/home#features"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/[0.06]"
            >
              Explore Features
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
