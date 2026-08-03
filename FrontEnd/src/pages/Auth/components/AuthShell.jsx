import React from "react";
import { ChefHat, Star } from "lucide-react";

// User avatar background colors for testimonial strip
const AVATAR_COLORS = ["#f59e0b", "#ef4444", "#22c55e", "#8b5cf6"];

/**
 * Shell container layout for authentication pages.
 */
export default function AuthShell(props) {
  const children = props.children;

  // Generate 5 rating stars
  const starIndexes = [0, 1, 2, 3, 4];

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans flex">
      {/* Ambient background glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, rgba(217,119,6,0.16), transparent 40%), radial-gradient(circle at 85% 80%, rgba(190,60,20,0.14), transparent 45%)",
        }}
      />

      {/* Left Branding Panel */}
      <div className="hidden lg:flex w-[44%] relative flex-col justify-between p-12 border-r border-white/10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 20%, rgba(217,119,6,0.25), transparent 45%), radial-gradient(circle at 80% 70%, rgba(132,204,22,0.12), transparent 50%), linear-gradient(160deg, #17120d 0%, #0b0a09 70%)",
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-900/40">
              <ChefHat size={20} className="text-white" strokeWidth={2.2} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Cook<span className="text-amber-500">Verse</span>
            </span>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <h2 className="text-4xl font-extrabold leading-tight">
            Cook Smarter.
            <br />
            Eat Better.
            <br />
            <span className="bg-gradient-to-r from-lime-400 to-green-400 bg-clip-text text-transparent">
              Live Healthier.
            </span>
          </h2>

          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 backdrop-blur-sm max-w-sm">
            <div className="flex items-center gap-0.5 mb-3">
              {starIndexes.map(function (starIndex) {
                return (
                  <Star key={starIndex} size={13} className="fill-amber-400 text-amber-400" />
                );
              })}
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed mb-4">
              "The live cooking simulator is a game changer! I feel like a real chef now."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-xs font-bold">
                R
              </div>
              <div>
                <p className="text-xs font-semibold">Ritika Sharma</p>
                <p className="text-[11px] text-neutral-500">Home Baker</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              {AVATAR_COLORS.map(function (colorHex, index) {
                const avatarLetter = String.fromCharCode(65 + index);
                return (
                  <div
                    key={index}
                    className="w-8 h-8 rounded-full border-2 border-[#0b0a09] flex items-center justify-center text-[10px] font-bold"
                    style={{ backgroundColor: colorHex }}
                  >
                    {avatarLetter}
                  </div>
                );
              })}
            </div>
            <span className="text-xs text-neutral-500">
              Loved by <span className="text-white font-semibold">50,000+</span> food lovers
            </span>
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-neutral-600">
          © 2026 CookVerse. All rights reserved.
        </p>
      </div>

      {/* Right Content Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  );
}

