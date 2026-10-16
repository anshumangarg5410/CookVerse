import React from "react";

export default function ProgressBar({ currentStep, totalSteps = 6, onFinishEarly }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-6 sm:mb-8">
      {/* Brand logo & name on top of right panel */}
      <div className="flex items-center gap-2 select-none">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#FF7A1A] to-[#FF9F43] flex items-center justify-center shadow-[0_2px_10px_rgba(255,122,26,0.35)]">
          <span className="text-white text-xs font-black">👨‍🍳</span>
        </div>
        <span className="font-heading font-black text-white text-base tracking-tight">
          Cook<span className="text-[#FF9F43]">Verse</span>
        </span>
      </div>

      {/* Right Controls: Finish Early Action & Step Counter & 6 Progress Pills */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {onFinishEarly && currentStep < totalSteps && (
          <button
            type="button"
            onClick={onFinishEarly}
            className="text-[11px] sm:text-xs font-semibold text-neutral-400 hover:text-[#FF9F43] transition-colors px-2 py-0.5 rounded-lg hover:bg-white/5 cursor-pointer select-none"
            title="Complete onboarding immediately"
          >
            Finish Setup
          </button>
        )}

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-neutral-400 select-none">
            Step {currentStep} of {totalSteps}
          </span>
          <div className="flex items-center gap-1.5" aria-label={`Step ${currentStep} of ${totalSteps}`}>
            {Array.from({ length: totalSteps }).map((_, index) => {
              const stepNum = index + 1;
              const isCompleted = stepNum <= currentStep;
              return (
                <div
                  key={stepNum}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isCompleted
                      ? "w-5 sm:w-6 bg-gradient-to-r from-[#FF7A1A] to-[#FF9F43] shadow-[0_0_8px_rgba(255,122,26,0.5)]"
                      : "w-2.5 sm:w-3.5 bg-neutral-800 border border-white/5"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
