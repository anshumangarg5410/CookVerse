import React from "react";
import { FEATURES } from "../../../constants/landingData";

/**
 * Feature highlights strip display component.
 */
export default function FeatureStrip() {
  return (
    <div className="max-w-[1600px] mx-auto px-6 md:px-12 pb-16">
      <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-4 md:p-6 backdrop-blur-sm grid grid-cols-2 md:grid-cols-5 gap-4">
        {FEATURES.map(function (featureItem) {
          const IconComponent = featureItem.icon;
          const title = featureItem.title;
          const colorGradient = featureItem.color;
          const glowShadow = featureItem.glow;

          const iconContainerClass =
            "w-14 h-14 rounded-2xl bg-gradient-to-br " +
            colorGradient +
            " flex items-center justify-center shadow-lg " +
            glowShadow +
            " group-hover:scale-110 transition-transform";

          return (
            <div
              key={title}
              className="group flex flex-col items-center text-center gap-3 py-6 px-3 rounded-2xl hover:bg-white/5 transition-all cursor-pointer"
            >
              <div className={iconContainerClass}>
                <IconComponent size={24} className="text-white" strokeWidth={2} />
              </div>
              <span className="text-sm font-medium text-neutral-200">
                {title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

