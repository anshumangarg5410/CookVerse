import { Sparkles, Salad, Recycle, ChefHat } from "lucide-react";

const values = [
  {
    icon: Sparkles,
    title: "AI Innovation",
    description:
      "Our engine turns whatever is sitting in your fridge into a recipe worth cooking — no more staring at bare shelves wondering what's for dinner.",
    accent: "from-amber-500/20 to-orange-500/10",
    iconColor: "text-amber-400",
  },
  {
    icon: Salad,
    title: "Health & Nutrition",
    description:
      "Every plan adapts to your goals, and every scanned label gets translated from confusing chemistry into plain, honest language.",
    accent: "from-emerald-500/20 to-emerald-500/5",
    iconColor: "text-emerald-400",
  },
  {
    icon: Recycle,
    title: "Zero Food Waste",
    description:
      "We track your pantry so ingredients get used before they're forgotten — better meals, less waste, more money staying in your pocket.",
    accent: "from-rose-500/20 to-rose-500/5",
    iconColor: "text-rose-400",
  },
  {
    icon: ChefHat,
    title: "Culinary Empowerment",
    description:
      "Real-time, step-by-step guidance means a first-timer can plate something that looks like it came from a restaurant kitchen.",
    accent: "from-amber-500/20 to-amber-500/5",
    iconColor: "text-amber-400",
  },
];

export default function CoreValues() {
  return (
    <section className="relative py-24 md:py-32">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            What We Stand For
          </h2>
          <p className="mt-4 text-neutral-400">
            Four principles guide every feature we ship.
          </p>
        </div>

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className={`group rounded-3xl border border-white/10 bg-gradient-to-b ${value.accent} bg-white/[0.02] backdrop-blur-md p-6 transition-transform hover:-translate-y-1`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] border border-white/10">
                  <Icon className={`h-5 w-5 ${value.iconColor}`} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
