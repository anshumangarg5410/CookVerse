import React from "react";
import { FOODIE_FEATURES } from "../../../constants/landingData";

/**
 * Grid section component displaying features available to foodies.
 */
export default function FoodieFeatures() {
  return (
    <section className="max-w-[1600px] mx-auto px-6 md:px-12 py-20">
      <div className="text-center mb-14">
        <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">
          Everything a Foodie Needs
        </h2>
        <p className="text-neutral-500 flex items-center justify-center gap-2 text-sm">
          <span className="w-6 h-px bg-amber-500/60" />
          Your kitchen, upgraded by AI.
          <span className="w-6 h-px bg-amber-500/60" />
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {FOODIE_FEATURES.map(function (feature) {
          const IconComponent = feature.icon;
          const title = feature.title;
          const description = feature.desc;
          const accentClass = feature.accent;
          const artGradientClass = feature.art;

          const headerArtClass =
            "h-28 bg-gradient-to-br " +
            artGradientClass +
            " flex items-center justify-center relative overflow-hidden";

          const iconClass =
            accentClass + " relative z-10 group-hover:scale-110 transition-transform";

          return (
            <div
              key={title}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden hover:border-white/20 hover:-translate-y-1 transition-all duration-300"
            >
              <div className={headerArtClass}>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.08),transparent_60%)]" />
                <IconComponent
                  size={34}
                  strokeWidth={1.6}
                  className={iconClass}
                />
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-[15px] mb-1.5 flex items-center gap-1.5">
                  <IconComponent size={14} className={accentClass} />
                  {title}
                </h3>
                <p className="text-neutral-500 text-[13px] leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

