import React from "react";

/**
 * CurvedDivider
 * Elegant, responsive thin orange-gold curved divider with subtle ambient glow.
 * Creates smooth organic transitions between major dark landing page sections.
 * Supports different curve variations to add visual rhythm.
 */
export default function CurvedDivider({ variant = "wave", flip = false, className = "" }) {
  // SVG path variations for subtle organic flow between sections
  const paths = {
    wave: "M0,32 Q384,60 768,32 T1536,32",
    crest: "M0,48 Q420,12 840,38 T1536,24",
    gentle: "M0,28 C360,54 620,14 980,44 C1220,62 1420,34 1536,28",
    arch: "M0,40 Q768,4 1536,40",
  };

  const selectedPath = paths[variant] || paths.wave;

  return (
    <div
      className={`relative w-full overflow-hidden pointer-events-none z-10 flex items-center justify-center my-[-1px] ${
        flip ? "rotate-180" : ""
      } ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1536 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-8 sm:h-12 md:h-14 lg:h-16 block"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Glowing amber-gold gradient */}
          <linearGradient id={`goldGlow-${variant}-${flip}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF8A24" stopOpacity="0" />
            <stop offset="15%" stopColor="#FF8A24" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#FFAD45" stopOpacity="0.9" />
            <stop offset="85%" stopColor="#FF8A24" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FF8A24" stopOpacity="0" />
          </linearGradient>

          {/* Diffuse soft aura gradient */}
          <linearGradient id={`auraGlow-${variant}-${flip}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF8A24" stopOpacity="0" />
            <stop offset="25%" stopColor="#FF8A24" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#FFAD45" stopOpacity="0.4" />
            <stop offset="75%" stopColor="#FF8A24" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FF8A24" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ambient background glow line */}
        <path
          d={selectedPath}
          stroke={`url(#auraGlow-${variant}-${flip})`}
          strokeWidth="6"
          strokeLinecap="round"
          className="blur-[6px] opacity-70"
        />

        {/* Sharp core golden line */}
        <path
          d={selectedPath}
          stroke={`url(#goldGlow-${variant}-${flip})`}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
