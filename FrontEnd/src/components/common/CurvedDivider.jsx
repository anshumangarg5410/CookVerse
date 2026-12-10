import React from "react";
import { useTheme } from "../../context/ThemeContext";

/**
 * CurvedDivider
 * Elegant, responsive thin orange-gold curved divider with a soft blurred smudge
 * transition that blends adjacent landing page sections seamlessly.
 */
export default function CurvedDivider({ variant = "wave", flip = false, className = "" }) {
  const { isDark } = useTheme();

  // SVG path variations for subtle organic flow between sections
  const paths = {
    wave: "M0,32 Q384,60 768,32 T1536,32",
    crest: "M0,48 Q420,12 840,38 T1536,24",
    gentle: "M0,28 C360,54 620,14 980,44 C1220,62 1420,34 1536,28",
    arch: "M0,40 Q768,4 1536,40",
  };

  const selectedPath = paths[variant] || paths.wave;
  const gradId = `${variant}-${flip ? "f" : "n"}`;

  return (
    <div
      className={`relative w-full overflow-visible pointer-events-none z-10 flex items-center justify-center -my-6 py-6 ${
        flip ? "rotate-180" : ""
      } ${className}`}
      aria-hidden="true"
    >
      {/* Soft vertical smudge band to feather hard seams between adjacent sections */}
      <div
        className="absolute inset-x-0 -top-6 -bottom-6 pointer-events-none"
        style={{
          background: isDark
            ? "linear-gradient(180deg, rgba(11,15,23,0) 0%, rgba(15,20,31,0.55) 35%, rgba(15,20,31,0.72) 50%, rgba(15,20,31,0.55) 65%, rgba(11,15,23,0) 100%)"
            : "linear-gradient(180deg, rgba(250,247,242,0) 0%, rgba(244,238,228,0.65) 35%, rgba(244,238,228,0.8) 50%, rgba(244,238,228,0.65) 65%, rgba(250,247,242,0) 100%)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      />

      {/* Wide ambient radial smudge glow */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[72%] h-16 rounded-full blur-2xl pointer-events-none"
        style={{
          background: isDark
            ? "radial-gradient(ellipse at center, rgba(255,138,36,0.14) 0%, rgba(56,116,203,0.12) 45%, rgba(11,15,23,0) 75%)"
            : "radial-gradient(ellipse at center, rgba(255,138,36,0.12) 0%, rgba(255,205,148,0.15) 45%, rgba(250,247,242,0) 75%)",
        }}
      />

      <svg
        viewBox="0 0 1536 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-8 sm:h-12 md:h-14 lg:h-16 block"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Glowing amber-gold gradient */}
          <linearGradient id={`goldGlow-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF8A24" stopOpacity="0" />
            <stop offset="15%" stopColor="#FF8A24" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#FFAD45" stopOpacity="0.9" />
            <stop offset="85%" stopColor="#FF8A24" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FF8A24" stopOpacity="0" />
          </linearGradient>

          {/* Diffuse soft aura gradient */}
          <linearGradient id={`auraGlow-${gradId}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF8A24" stopOpacity="0" />
            <stop offset="25%" stopColor="#FF8A24" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#FFAD45" stopOpacity="0.48" />
            <stop offset="75%" stopColor="#FF8A24" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FF8A24" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ambient background glow line */}
        <path
          d={selectedPath}
          stroke={`url(#auraGlow-${gradId})`}
          strokeWidth="10"
          strokeLinecap="round"
          className="blur-[8px] opacity-75"
        />

        {/* Sharp core golden line */}
        <path
          d={selectedPath}
          stroke={`url(#goldGlow-${gradId})`}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
