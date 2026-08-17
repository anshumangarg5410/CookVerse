import React, { useState, useEffect } from "react";

export default function LiveCookingTab({ onClose, recipe }) {
  const recipeSteps = recipe?.steps || recipe?.instructions || [];
  const recipeTitle = recipe?.title || recipe?.recipeTitle || "Live Kitchen Assistant";

  const [currentStep, setCurrentStep] = useState(1);
  const [timeLeft, setTimeLeft] = useState(recipe?.estimatedTime ? recipe.estimatedTime * 60 : 300);
  const [timerRunning, setTimerRunning] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    let interval = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const activeStepData = recipeSteps[currentStep - 1] || null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 md:p-8 animate-fadeIn">
      <div className="glass-morphism w-full max-w-4xl rounded-[3rem] border border-accent/40 p-6 md:p-10 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Bar */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 bg-accent rounded-full animate-ping shadow-[0_0_10px_#F06418]"></span>
            <span className="hud-text text-accent font-black tracking-widest text-xs">
              LIVE_KITCHEN_ASSISTANT {recipeSteps.length > 0 ? `// STEP ${currentStep} OF ${recipeSteps.length}` : ""}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`px-3 py-1.5 rounded-xl hud-text text-[10px] font-bold border transition-all cursor-pointer ${
                voiceEnabled
                  ? "bg-fresh/20 text-fresh border-fresh/40"
                  : "bg-white/5 text-white/40 border-white/10"
              }`}
            >
              <i className={`fa-solid fa-volume-${voiceEnabled ? "high" : "xmark"} mr-1.5`}></i>
              VOICE {voiceEnabled ? "ON" : "OFF"}
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            )}
          </div>
        </div>

        {/* Recipe Title & Step Header */}
        <div className="mb-6">
          <h3 className="text-xl md:text-3xl font-black font-unbounded text-white mb-2">
            {recipeTitle}
          </h3>
          {recipeSteps.length > 0 && (
            <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent shadow-[0_0_12px_#F06418] transition-all duration-500"
                style={{ width: `${(currentStep / recipeSteps.length) * 100}%` }}
              ></div>
            </div>
          )}
        </div>

        {/* Step Card / Empty State */}
        {recipeSteps.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
            <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center text-2xl">
              <i className="fa-solid fa-fire-burner"></i>
            </div>
            <h4 className="text-xl font-black font-unbounded text-white">No Recipe Selected</h4>
            <p className="text-white/50 text-sm max-w-md">
              Choose a recipe from your saved collection or generate a custom dish to start guided live cooking.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-6 my-4 pr-1 scroll-hide">
            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-[2rem] space-y-4">
              <div className="flex justify-between items-center">
                <span className="hud-text text-accent text-xs font-black">
                  TASK #{currentStep}: {typeof activeStepData === "string" ? "COOKING INSTRUCTION" : (activeStepData?.title || "STEP").toUpperCase()}
                </span>
              </div>

              <p className="text-lg md:text-2xl font-light leading-relaxed text-white">
                "{typeof activeStepData === "string" ? activeStepData : activeStepData?.desc || activeStepData?.instruction || activeStepData?.step}"
              </p>
            </div>

            {/* Kitchen Timer Widget */}
            <div className="marble-accent p-6 rounded-[2rem] flex flex-col sm:flex-row items-center justify-between gap-4 border border-fresh/30">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-fresh/10 text-fresh flex items-center justify-center text-2xl border border-fresh/30">
                  <i className="fa-solid fa-stopwatch"></i>
                </div>
                <div>
                  <div className="hud-text text-[9px] text-white/40 font-bold">KITCHEN TIMER</div>
                  <div className="text-3xl md:text-4xl font-black font-mono text-fresh tracking-wider">
                    {formatTime(timeLeft)}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className="bg-fresh text-charcoal px-6 py-3 rounded-xl hud-text font-black text-xs hover:brightness-110 transition-all cursor-pointer"
                >
                  {timerRunning ? "PAUSE TIMER" : "START TIMER"}
                </button>
                <button
                  onClick={() => setTimeLeft(300)}
                  className="bg-white/10 text-white px-4 py-3 rounded-xl hud-text font-black text-xs hover:bg-white/20 transition-all border border-white/10 cursor-pointer"
                >
                  RESET
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10 gap-4">
          <button
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1 || recipeSteps.length === 0}
            className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white hud-text font-bold text-xs transition-all border border-white/10 cursor-pointer"
          >
            <i className="fa-solid fa-arrow-left mr-2"></i> PREVIOUS STEP
          </button>

          {recipeSteps.length > 0 && currentStep < recipeSteps.length ? (
            <button
              onClick={() => setCurrentStep((prev) => Math.min(recipeSteps.length, prev + 1))}
              className="px-8 py-3.5 rounded-2xl bg-accent hover:bg-accent/90 text-white hud-text font-black text-xs transition-all shadow-lg shadow-accent/30 flex items-center gap-2 cursor-pointer"
            >
              <span>NEXT STEP</span>
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          ) : (
            <button
              onClick={() => {
                if (recipeSteps.length > 0) alert("Congratulations Chef! You completed this dish!");
                if (onClose) onClose();
              }}
              className="px-8 py-3.5 rounded-2xl bg-fresh text-charcoal hud-text font-black text-xs transition-all shadow-lg shadow-fresh/30 cursor-pointer"
            >
              {recipeSteps.length > 0 ? "FINISH DISH 🎉" : "CLOSE"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
