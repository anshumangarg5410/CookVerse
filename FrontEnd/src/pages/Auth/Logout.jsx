import React from "react";
import { useNavigate } from "react-router-dom";
import { ChefHat, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";

/**
 * Logout confirmation component.
 */
export default function Logout(props) {
  const onSwitch = props.onSwitch;
  const onBackToHome = props.onBackToHome;

  const navigate = useNavigate();

  // Navigate user back to login page
  const handleLogBackIn = () => {
    if (onSwitch) {
      onSwitch();
    } else {
      navigate("/login");
    }
  };

  // Navigate user back to main home page
  const handleReturnHome = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans flex items-center justify-center p-6 relative">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 25% 30%, rgba(217,119,6,0.16), transparent 42%), radial-gradient(circle at 80% 75%, rgba(132,204,22,0.10), transparent 45%)",
        }}
      />

      <div className="relative z-10 w-full max-w-sm text-center">
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-900/40">
            <ChefHat size={20} className="text-white" strokeWidth={2.2} />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Cook<span className="text-amber-500">Verse</span>
          </span>
        </div>

        <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-10 backdrop-blur-sm">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-6">
            <ShieldCheck size={28} className="text-emerald-400" />
          </div>

          <h1 className="text-2xl font-extrabold mb-2">You've signed out</h1>
          <p className="text-neutral-500 text-sm mb-8 leading-relaxed">
            Your pantry, recipes and diet plan are saved for next time. Come back soon, Chef 👋
          </p>

          <button
            onClick={handleLogBackIn}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 transition-all font-semibold py-3.5 rounded-xl shadow-lg shadow-orange-900/40 mb-3 text-white"
          >
            Log back in <ArrowRight size={16} />
          </button>
          <button
            onClick={handleReturnHome}
            className="w-full flex items-center justify-center gap-2 border border-white/15 hover:bg-white/5 transition-all font-medium py-3.5 rounded-xl text-sm text-neutral-300"
          >
            <ArrowLeft size={15} />
            Back to homepage
          </button>
        </div>

        <p className="text-xs text-neutral-600 mt-8">
          © 2026 CookVerse. All rights reserved.
        </p>
      </div>
    </div>
  );
}



