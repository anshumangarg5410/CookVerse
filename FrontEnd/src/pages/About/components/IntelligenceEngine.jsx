import { PlayCircle, ScanLine, Heart, FlaskConical } from "lucide-react";

const engineModules = [
  {
    icon: PlayCircle,
    title: "Live Cooking Simulator",
    description:
      "Real-time, step-by-step guidance that adjusts pace to how you actually cook.",
  },
  {
    icon: ScanLine,
    title: "Barcode Scanner",
    description:
      "Point, scan, and understand exactly what's inside any packaged food.",
  },
  {
    icon: Heart,
    title: "AI Diet Planner",
    description:
      "Daily plans built around your goals and the recipes you already love.",
  },
  {
    icon: FlaskConical,
    title: "Recipe Experiment Lab",
    description:
      "Test your own creations and track what works — and what doesn't.",
  },
];

export default function IntelligenceEngine() {
  return (
    <section className="relative py-20 md:py-28">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="rounded-3xl border border-line bg-bg-surface/80 backdrop-blur-xl p-8 md:p-14 shadow-2xl">
          <div className="max-w-xl">
            <span className="text-xs font-mono font-bold tracking-widest text-accent uppercase">
              Under the hood
            </span>
            <h2 className="mt-3 text-3xl md:text-5xl font-extrabold text-white font-ogg">
              The Intelligence Engine
            </h2>
            <p className="mt-4 text-neutral-200 font-medium text-sm md:text-base leading-relaxed">
              Four modules working together, so the guidance you get is specific
              to your pantry, your goals, and the exact moment you're standing
              at the stove.
            </p>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {engineModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.title}
                  className="rounded-2xl border border-line bg-bg-elevated/70 p-6 shadow-md hover:border-accent/40 transition-colors"
                >
                  <Icon className="h-6 w-6 text-accent" />
                  <h3 className="mt-4 text-sm sm:text-base font-extrabold text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-300 font-medium leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
