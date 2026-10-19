import React from "react";

export default function UnderDevelopment() {
  return (
    <main
      className="relative min-h-screen w-full bg-[#0E1015] flex flex-col items-center justify-center px-4 py-8 overflow-hidden select-none"
      style={{ minHeight: "100dvh" }}
    >
      {/* ── Accessible Heading for SEO & Screen Readers ── */}
      <h1 className="sr-only">Under Development</h1>

      {/* ── Central Composition ── */}
      <div className="relative z-10 flex flex-col items-center justify-center max-w-4xl w-full mx-auto animate-fade-in">
        {/* Warm Ambient Glow Behind Illustration */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[480px] md:w-[620px] h-[220px] sm:h-[300px] md:h-[360px] bg-[#FF8A1C]/15 rounded-full blur-[80px] sm:blur-[110px] pointer-events-none animate-pulse-glow"
          aria-hidden="true"
        />

        {/* ── Chef Robot Illustration ── */}
        <div className="relative w-full max-w-[420px] sm:max-w-[560px] md:max-w-[660px] flex justify-center animate-float">
          <img
            src="/assets/under-development-robot.png"
            alt="CookVerse Chef Robot working on the Under Development sign"
            className="w-full h-auto object-contain drop-shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
            loading="eager"
            decoding="async"
          />
        </div>

        {/* ── Supporting Message & Smile ── */}
        <div className="relative mt-2 sm:mt-4 text-center">
          <p className="text-sm sm:text-base md:text-[17px] text-stone-300 font-normal tracking-wide">
            Our chefs are cooking up{" "}
            <span className="text-[#FF8A1C] font-medium">
              something amazing!
            </span>
          </p>

          {/* CookVerse Signature Smile Curve */}
          <div className="flex justify-center mt-1.5 sm:mt-2">
            <svg
              className="w-7 h-4 sm:w-8 sm:h-4.5 text-[#FF8A1C] opacity-90"
              viewBox="0 0 34 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Dimple / eye marks */}
              <path
                d="M7 6C8 3.5 10 3.5 11 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M23 6C24 3.5 26 3.5 27 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Smile mouth curve */}
              <path
                d="M2 11.5C6 18.5 28 18.5 32 11.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* ── Scoped Styles & Subtle Micro-Animations ── */}
      <style>{`
        @keyframes floatBob {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes pulseGlow {
          0%, 100% {
            opacity: 0.12;
            transform: translate(-50%, -50%) scale(0.96);
          }
          50% {
            opacity: 0.22;
            transform: translate(-50%, -50%) scale(1.04);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-float {
          animation: floatBob 4.5s ease-in-out infinite;
          will-change: transform;
        }

        .animate-pulse-glow {
          animation: pulseGlow 6s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fadeIn 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-float,
          .animate-pulse-glow,
          .animate-fade-in {
            animation: none !important;
            transform: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>
    </main>
  );
}
