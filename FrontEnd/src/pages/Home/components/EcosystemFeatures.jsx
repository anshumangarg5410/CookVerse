import { Wand2, Scan, Calendar, Utensils } from "lucide-react";

export default function EcosystemFeatures() {
  return (
    <section id="features" className="py-24 md:py-36 bg-charcoal relative">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent"></div>

      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end mb-16 md:mb-24 gap-6">
          <div className="max-w-3xl">
            <div className="hud-text text-accent mb-4 font-black tracking-[0.3em]">
              THE COOKVERSE ECOSYSTEM
            </div>
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tighter leading-tight unbounded">
              Intelligent <br /> <span className="vibrant-gradient-text uppercase">Culinary Features.</span>
            </h2>
          </div>
          <p className="text-white/60 text-base md:text-lg max-w-md leading-relaxed font-light">
            Move beyond static cookbook recipes. Experience an active kitchen system that understands your pantry, fitness goals, and health preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
          {/* Card 1: AI Recipe Generator */}
          <div className="md:col-span-8 glass-morphism p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] border border-white/10 hover:border-vivid/40 transition-all group relative overflow-hidden flex flex-col justify-between">
            <div className="scanline animate-scan !bg-vivid !opacity-30"></div>
            <div>
              <div className="w-14 h-14 md:w-16 md:h-16 bg-vivid/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 border border-vivid/20 text-vivid shadow-[0_0_30px_rgba(112,0,255,0.2)]">
                <Wand2 size={28} />
              </div>
              <h3 className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 text-white tracking-tight unbounded">
                AI Recipe Generator
              </h3>
              <p className="text-white/70 text-base md:text-xl max-w-xl leading-relaxed">
                Enter ingredients sitting in your fridge or pantry to instantly generate custom step-by-step recipes matched to your exact dietary goals and budget.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 mt-8 md:mt-12 z-10 relative">
              <div className="sm:w-1/2 glass-morphism border border-white/10 p-6 rounded-2xl bg-white/[0.02]">
                <div className="hud-text text-vivid mb-4 font-black">
                  INGREDIENTS INPUT
                </div>
                <div className="space-y-2 font-mono text-xs md:text-sm text-white/70">
                  <div className="flex justify-between items-center">
                    <span>• Fresh Organic Basil</span> <span className="text-fresh font-semibold">FOUND</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>• Grilled Chicken Breast</span> <span className="text-fresh font-semibold">FOUND</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>• Roasted Pine Nuts</span> <span className="text-fresh font-semibold">FOUND</span>
                  </div>
                </div>
                <div className="mt-6 pt-6 border-t border-white/10">
                  <div className="hud-text text-accent mb-1 font-bold">AI GENERATED RESULT</div>
                  <div className="font-bold text-lg md:text-xl text-white group-hover:text-vivid transition-colors unbounded">
                    Pesto Infused Protein Bowl
                  </div>
                </div>
              </div>
              <div className="sm:w-1/2 relative min-h-[200px]">
                <img
                  className="w-full h-full object-cover rounded-2xl md:rounded-3xl brightness-110 group-hover:scale-105 transition-transform duration-700 shadow-xl"
                  src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_e9a6d16e80_fff47fbae0efe508.png"
                  alt="AI Generated Pesto Protein Bowl"
                />
              </div>
            </div>
          </div>

          {/* Card 2: AI Food Scanner */}
          <div id="scanner" className="md:col-span-4 glass-morphism p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] border border-white/10 hover:border-fresh/40 transition-all group bg-fresh/5 flex flex-col justify-between">
            <div>
              <div className="w-14 h-14 md:w-16 md:h-16 bg-fresh/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 border border-fresh/20 text-fresh shadow-[0_0_30px_rgba(0,255,102,0.2)]">
                <Scan size={28} />
              </div>
              <h3 className="text-3xl sm:text-4xl font-black mb-4 text-white tracking-tight unbounded">
                AI Food Scanner
              </h3>
              <p className="text-white/70 text-base md:text-lg leading-relaxed">
                Scan packaged food barcodes or labels. AI analyzes chemical additives, preservatives, and processing levels.
              </p>
            </div>

            <div className="relative glass-morphism rounded-2xl md:rounded-3xl p-6 border border-white/10 overflow-hidden mt-8">
              <div className="scanline animate-scan !bg-fresh !opacity-40"></div>
              <img
                className="w-full h-36 object-cover rounded-xl mb-6 brightness-110"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_16f0c9c9c3_2da8da55788d9a56.png"
                alt="Barcode scanning UI"
              />
              <div className="space-y-3">
                <div className="flex justify-between items-center hud-text text-[10px]">
                  <span className="text-white/50">PURITY INDEX</span>
                  <span className="text-fresh font-black text-xs">99.9% CLEAN</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-[99%] h-full bg-fresh"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Smart Diet Planner */}
          <div className="md:col-span-4 glass-morphism p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] border border-white/10 hover:border-cyan/40 transition-all group bg-cyan/5 flex flex-col justify-between">
            <div>
              <div className="w-14 h-14 md:w-16 md:h-16 bg-cyan/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 border border-cyan/20 text-cyan shadow-[0_0_30px_rgba(0,240,255,0.2)]">
                <Calendar size={28} />
              </div>
              <h3 className="text-3xl sm:text-4xl font-black mb-4 text-white tracking-tight unbounded">
                Smart Diet Planner
              </h3>
              <p className="text-white/70 text-base md:text-lg leading-relaxed">
                Tailored daily and weekly meal plans aligned with your target macro balance, muscle building, or weight management goals.
              </p>
            </div>

            <div className="space-y-4 mt-8 pt-6 border-t border-white/10">
              <div className="hud-text text-cyan text-[10px]">DAILY MACRO TARGETS</div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-mono text-white/80 mb-1">
                    <span>Protein</span>
                    <span className="text-cyan font-bold">140g / 150g</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="w-[92%] h-full bg-cyan"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-mono text-white/80 mb-1">
                    <span>Healthy Carbs</span>
                    <span className="text-fresh font-bold">180g / 200g</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="w-[85%] h-full bg-fresh"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Interactive Cooking Assistant */}
          <div className="md:col-span-8 glass-morphism p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] border border-white/10 hover:border-coral/40 transition-all group relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="w-14 h-14 md:w-16 md:h-16 bg-coral/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 border border-coral/20 text-coral shadow-[0_0_30px_rgba(255,77,0,0.2)]">
                <Utensils size={28} />
              </div>
              <h3 className="text-3xl sm:text-5xl font-black mb-4 text-white tracking-tight unbounded">
                Live Cooking Assistant
              </h3>
              <p className="text-white/70 text-base md:text-xl max-w-xl leading-relaxed mb-8">
                Cook with confidence. Hands-free step-by-step guidance, built-in smart timers, audio instructions, and real-time step previews.
              </p>
            </div>

            <div className="relative w-full h-64 md:h-80 rounded-2xl md:rounded-3xl overflow-hidden border border-white/10">
              <img
                className="w-full h-full object-cover brightness-105 group-hover:scale-105 transition-transform duration-700"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_39c660bcb9_08a5b2a1834f6d49.png"
                alt="Interactive step-by-step cooking interface"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent p-6 flex flex-col justify-end">
                <span className="hud-text text-coral text-xs font-bold mb-1">STEP 3 OF 5 • ACTIVE TIMER 04:30</span>
                <p className="text-white font-bold text-lg md:text-xl">"Sauté minced garlic and shallots until golden brown."</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
