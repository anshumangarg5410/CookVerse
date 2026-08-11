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
    <section className="relative py-24 md:py-32">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-8 md:p-14">
          <div className="max-w-xl">
            <span className="text-xs font-semibold tracking-wide text-amber-400 uppercase">
              Under the hood
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-bold text-white">
              The Intelligence Engine
            </h2>
            <p className="mt-4 text-neutral-400 leading-relaxed">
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
                  className="rounded-2xl border border-white/10 bg-black/30 p-6"
                >
                  <Icon className="h-5 w-5 text-amber-400" />
                  <h3 className="mt-4 text-sm font-semibold text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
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
