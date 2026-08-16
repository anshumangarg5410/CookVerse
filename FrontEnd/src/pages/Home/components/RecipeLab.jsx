import { GitBranch, Check, ArrowUpRight } from "lucide-react";

export default function RecipeLab() {
  return (
    <section id="lab" className="py-24 md:py-36 bg-charcoal relative overflow-hidden border-y border-white/5">
      <div className="liquid-blob w-[500px] md:w-[800px] h-[500px] md:h-[800px] bg-coral top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none"></div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end mb-16 md:mb-24 gap-6">
          <div className="max-w-3xl">
            <div className="hud-text text-coral mb-4 font-black tracking-[0.3em]">
              RECIPE EXPERIMENT LAB
            </div>
            <h2 className="text-5xl sm:text-7xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] unbounded">
              Fork, Tweak & <br /> <span className="vibrant-gradient-text uppercase">Optimize Recipes.</span>
            </h2>
            <p className="text-white/70 text-lg md:text-2xl mt-6 md:mt-8 max-w-2xl leading-relaxed font-light">
              A version control system for your kitchen. Branch off your favorite recipes, log ingredient swaps, and track nutritional optimizations over time.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 md:gap-12">
          {/* Card 1: Original Recipe */}
          <div className="glass-morphism p-8 md:p-12 rounded-[2.5rem] md:rounded-[3.5rem] border border-white/10 group hover:bg-white/[0.04] transition-all relative">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center space-x-3">
                <span className="w-3 h-3 bg-white/30 rounded-full"></span>
                <span className="hud-text text-white/50 font-bold">BASE RECIPE</span>
              </div>
              <span className="hud-text text-white/30 font-bold">VERSION 1.0.4</span>
            </div>
            <div className="relative rounded-2xl md:rounded-3xl overflow-hidden mb-8">
              <img
                className="w-full h-64 md:h-80 object-cover opacity-50 grayscale group-hover:grayscale-0 transition-all duration-700"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_615b9c1cf1_41a6bde92fc2aa89.png"
                alt="Classic Lemon Salmon"
              />
            </div>
            <h4 className="text-3xl md:text-4xl font-black mb-4 text-white unbounded">
              Classic Lemon Salmon
            </h4>
            <div className="flex space-x-8 hud-text text-white/40 text-xs">
              <div className="flex flex-col">
                <span className="mb-1 text-white/30">CALORIES</span>
                <span className="text-white/80 text-xl font-bold">420 kcal</span>
              </div>
              <div className="flex flex-col">
                <span className="mb-1 text-white/30">PROTEIN</span>
                <span className="text-white/80 text-xl font-bold">25g</span>
              </div>
            </div>
          </div>

          {/* Card 2: AI Optimized Recipe */}
          <div className="glass-morphism p-8 md:p-12 rounded-[2.5rem] md:rounded-[3.5rem] border border-accent/40 bg-accent/5 shadow-[0_30px_100px_rgba(240,100,24,0.15)] group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 md:p-10">
              <div className="bg-accent text-white hud-text px-4 py-2 rounded-xl font-bold animate-pulse text-[10px] md:text-xs flex items-center gap-1.5">
                <Check size={14} /> AI OPTIMIZED
              </div>
            </div>
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center space-x-3">
                <span className="w-3 h-3 bg-accent rounded-full animate-ping shadow-[0_0_10px_#F06418]"></span>
                <span className="hud-text text-accent font-bold">OPTIMIZED BRANCH</span>
              </div>
              <span className="hud-text text-accent/60 font-bold">VERSION 2.1.0</span>
            </div>
            <div className="relative rounded-2xl md:rounded-3xl overflow-hidden mb-8 border border-accent/30">
              <div className="scanline animate-scan !opacity-50"></div>
              <img
                className="w-full h-64 md:h-80 object-cover scale-105 group-hover:scale-110 transition-transform duration-700"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_e4bf73aae7_6186da8087940755.png"
                alt="Miso-Glazed Power Salmon"
              />
            </div>
            <h4 className="text-3xl md:text-4xl font-black mb-4 text-accent unbounded">
              Miso-Glazed Power Salmon
            </h4>
            <div className="flex space-x-8 hud-text text-accent/80 text-xs mb-6">
              <div className="flex flex-col">
                <span className="mb-1 text-accent/60">CALORIES</span>
                <span className="text-white text-xl font-bold">380 kcal</span>
              </div>
              <div className="flex flex-col">
                <span className="mb-1 text-accent/60">PROTEIN</span>
                <span className="text-white text-xl font-bold">34g (+9g)</span>
              </div>
            </div>
            <div className="pt-6 border-t border-accent/20 flex items-start space-x-4">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent shrink-0">
                <GitBranch size={20} />
              </div>
              <p className="text-xs md:text-sm text-white/80 leading-relaxed font-sans italic">
                "AI Optimization Log: Reduced sodium by 20%, increased protein density via sesame seed crust."
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
