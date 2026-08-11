import { Sparkles, Search } from "lucide-react";
import { BLOG_CATEGORIES } from "../../../constants/blogData";

export default function BlogHero({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
}) {
  return (
    <section className="relative overflow-hidden pt-20 pb-16 md:pt-24 md:pb-20">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(249,115,22,0.25), rgba(244,63,94,0.08), transparent)",
        }}
      />

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-white/[0.03] px-4 py-1.5 backdrop-blur-md mb-6">
          <Sparkles className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-xs font-medium tracking-wide text-amber-400">
            The CookVerse Journal
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-tight">
          Culinary Insights, AI Hacks &amp;{" "}
          <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
            Healthy Living
          </span>
        </h1>

        <p className="mt-4 text-base md:text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          Explore expert recipes, AI cooking guides, zero-waste pantry hacks,
          and the latest news from our culinary technology lab.
        </p>

        <div className="mt-8 max-w-xl mx-auto relative">
          <div className="relative flex items-center bg-white/[0.04] border border-white/10 rounded-full px-4 py-2.5 backdrop-blur-md focus-within:border-amber-500/50 transition">
            <Search className="h-5 w-5 text-neutral-400 mr-3 shrink-0" />
            <input
              type="text"
              placeholder="Search articles, recipes, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {BLOG_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-900/30"
                    : "bg-white/[0.03] border border-white/10 text-neutral-400 hover:text-white hover:bg-white/10"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
