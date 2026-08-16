import { Search, Sparkles, BrainCircuit, Activity, Database, FileText } from "lucide-react";
import { BLOG_CATEGORIES } from "../../../constants/blogData";

export default function BlogHero({
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
}) {
  return (
    <header className="relative pt-44 pb-16 md:pt-48 md:pb-24 px-6 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute inset-0 grid-pattern opacity-25 pointer-events-none"></div>
      <div
        className="pointer-events-none absolute -top-32 right-1/4 h-[500px] w-[500px] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255,107,53,0.35) 0%, rgba(244,63,94,0.1) 60%, transparent 100%)",
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10 text-left">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Title, Subtitle, Search & Categories */}
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center space-x-3 bg-accent/15 border border-accent/40 px-4 py-2 rounded-full text-xs font-mono font-extrabold tracking-[0.2em] uppercase text-amber-300 backdrop-blur-md shadow-md">
              <span className="relative flex h-2 w-2 mr-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
              </span>
              <span>Lab Dispatches &amp; Field Reports</span>
            </div>

            <h1 className="font-ogg text-5xl sm:text-7xl md:text-8xl font-light leading-none tracking-tight text-white">
              THE <span className="text-outline italic">SENSORY</span><br />
              JOURNAL.
            </h1>

            <p className="text-neutral-200 text-base md:text-lg font-medium leading-relaxed max-w-xl">
              Explore cutting-edge molecular tech research, AI flavor algorithms, zero-waste pantry formulas, and dispatches from the CookVerse laboratory.
            </p>

            {/* Integrated Search Bar */}
            <div className="relative max-w-lg flex items-center bg-bg-surface border-2 border-line focus-within:border-accent rounded-full px-5 py-3.5 backdrop-blur-xl shadow-2xl transition-all">
              <Search className="h-5 w-5 text-accent mr-3 shrink-0" />
              <input
                type="text"
                placeholder="Search dispatches, research..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm font-bold text-white placeholder:text-neutral-400 focus:outline-none"
              />
            </div>

            {/* Filter Category Chips */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {BLOG_CATEGORIES.map((cat) => {
                const isActive =
                  activeCategory === cat ||
                  (activeCategory === "All Articles" && cat === "All Dispatches");
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setActiveCategory(cat === "All Dispatches" ? "All Articles" : cat)
                    }
                    className={`px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-widest transition-all cursor-pointer shadow-md ${
                      isActive
                        ? "bg-accent text-white font-extrabold border-2 border-accent shadow-accent/30 scale-105"
                        : "bg-bg-surface border border-line text-neutral-100 font-bold hover:border-accent/60 hover:text-white hover:bg-bg-elevated"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Creative Neural Telemetry HUD Display Card */}
          <div className="lg:col-span-5 relative hidden md:block">
            <div className="relative rounded-3xl bg-bg-surface/90 border-2 border-line p-8 shadow-2xl backdrop-blur-2xl overflow-hidden group hover:border-accent/50 transition-all duration-500">
              {/* Background ambient glow */}
              <div className="absolute -top-20 -right-20 w-56 h-56 bg-accent/20 rounded-full blur-3xl pointer-events-none"></div>

              {/* HUD Header */}
              <div className="flex items-center justify-between border-b border-line pb-4 mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-accent/15 border border-accent/30 text-amber-300">
                    <BrainCircuit className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-extrabold text-white tracking-widest uppercase">
                      RESEARCH TELEMETRY
                    </h4>
                    <p className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                      SYSTEM ONLINE • DISPATCH NODE v4.2
                    </p>
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-accent" />
              </div>

              {/* HUD Telemetry Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-bg-elevated border border-line">
                  <div className="flex items-center space-x-2 text-neutral-300 mb-2">
                    <Activity size={14} className="text-accent" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                      Neural Nodes
                    </span>
                  </div>
                  <div className="text-2xl font-black font-ogg text-white">42.5k</div>
                  <div className="text-[10px] font-mono text-emerald-400 font-bold mt-1">
                    +12% Capacity
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-bg-elevated border border-line">
                  <div className="flex items-center space-x-2 text-neutral-300 mb-2">
                    <Database size={14} className="text-cyan" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                      Synthesized
                    </span>
                  </div>
                  <div className="text-2xl font-black font-ogg text-white">10M+</div>
                  <div className="text-[10px] font-mono text-cyan font-bold mt-1">
                    Flavor Profiles
                  </div>
                </div>
              </div>

              {/* Recent Dispatch Ticker */}
              <div className="p-4 rounded-2xl bg-bg-elevated/70 border border-line text-left">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-amber-300 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                    <FileText size={12} />
                    Latest Dispatch
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400">JAN 2026</span>
                </div>
                <p className="text-xs font-bold text-white leading-snug">
                  "Neural Core: Mapping Neuro-Receptive Palate Pathways"
                </p>
              </div>

              {/* Footer status bar */}
              <div className="mt-6 pt-4 border-t border-line flex justify-between items-center text-[10px] font-mono text-neutral-400 font-bold">
                <span>COOKVERSE CULINARY LAB</span>
                <span className="text-accent font-extrabold">VERIFIED DATA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
