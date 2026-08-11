import { FOODIE_FEATURES } from "../../../constants/landingData";

export default function FoodieFeatures() {
  return (
    <section
      id="features"
      className="max-w-[1600px] mx-auto px-6 md:px-12 py-20"
    >
      <div className="text-center mb-14">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-3 text-white">
          Everything a Foodie Needs
        </h2>
        <p className="text-neutral-400 flex items-center justify-center gap-2 text-sm">
          <span className="w-6 h-px bg-amber-500/60" />
          Your kitchen, upgraded by AI.
          <span className="w-6 h-px bg-amber-500/60" />
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {FOODIE_FEATURES.map((feature) => {
          const IconComponent = feature.icon;
          return (
            <div
              key={feature.title}
              className="group relative rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md hover:border-amber-500/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center ${feature.accent}`}
                  >
                    <IconComponent size={20} />
                  </div>
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full border border-white/10 bg-white/5 text-neutral-400">
                    {feature.tag}
                  </span>
                </div>

                <h3 className="font-bold text-base mb-2 text-white group-hover:text-amber-300 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  {feature.desc}
                </p>
              </div>

              <div
                className={`mt-6 h-12 rounded-xl bg-gradient-to-r ${feature.art} border border-white/5 p-3 flex items-center justify-between text-[10px] text-neutral-300`}
              >
                <span className="flex items-center gap-1.5 font-medium">
                  <IconComponent size={12} className={feature.accent} />
                  Live Preview
                </span>
                <span className="text-[9px] text-amber-400 font-semibold">
                  Active →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
