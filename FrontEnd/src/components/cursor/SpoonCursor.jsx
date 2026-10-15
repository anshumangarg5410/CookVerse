import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "../../context/ThemeContext";

/**
 * CookVerse Custom Food-Themed Spoon Cursor
 *
 * Designed with:
 * - Handcrafted SVG wooden & copper tasting spoon
 * - High-precision hotspot at spoon tip (no click offset lag)
 * - 60fps/120fps hardware-accelerated requestAnimationFrame motion
 * - Context-aware interactive hover states (button, link, recipe-card, text input, click)
 * - Tasteful culinary seasoning trail (herbs & golden embers) with fixed node recycling
 * - Native text cursor fallback on inputs/textareas
 * - Complete touch & prefers-reduced-motion accessibility
 */
export default function SpoonCursor() {
  const { isDark } = useTheme();
  const spoonRef = useRef(null);
  const glowRef = useRef(null);
  const particlesRef = useRef([]);

  // Operational states
  const [isEnabled, setIsEnabled] = useState(false);
  const [hoverState, setHoverState] = useState("default"); // 'default' | 'button' | 'link' | 'card' | 'text' | 'disabled'
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Position references (avoiding React re-renders on mousemove)
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const glowPos = useRef({ x: -100, y: -100 });
  const animFrameId = useRef(null);
  const lastSpawnTime = useRef(0);
  const particleIndex = useRef(0);

  useEffect(() => {
    // 1. Accessibility & Device Capability Checks
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!isFinePointer || prefersReducedMotion) {
      setIsEnabled(false);
      return;
    }

    setIsEnabled(true);
    document.body.classList.add("spoon-cursor-active");

    // 2. Mouse Movement Tracking
    const onMouseMove = (e) => {
      targetPos.current = { x: e.clientX, y: e.clientY };
      if (!isVisible) setIsVisible(true);

      // Spawn subtle seasoning trail occasionally when moving
      const now = performance.now();
      if (now - lastSpawnTime.current > 75) {
        lastSpawnTime.current = now;
        spawnTrailParticle(e.clientX, e.clientY);
      }
    };

    const onMouseEnter = () => setIsVisible(true);
    const onMouseLeave = () => setIsVisible(false);

    // 3. Click Interactions
    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    // 4. Context-Aware Element Detection (Delegated Hover Listener)
    const onMouseOver = (e) => {
      const target = e.target;
      if (!target || !(target instanceof Element)) return;

      // Inputs, textareas, contenteditable -> show native I-beam cursor
      if (
        target.matches(
          'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]'
        )
      ) {
        setHoverState("text");
        return;
      }

      // Disabled controls
      if (target.closest("[disabled], .disabled, [aria-disabled='true']")) {
        setHoverState("disabled");
        return;
      }

      // Recipe Cards / Food items (stirring tilt animation)
      if (
        target.closest(
          '[data-cursor="recipe"], .recipe-card, [href*="recipes"], [href*="meal-planner"]'
        )
      ) {
        setHoverState("card");
        return;
      }

      // Buttons / Interactive Actions
      if (
        target.closest(
          'button, [role="button"], input[type="button"], input[type="submit"]'
        )
      ) {
        setHoverState("button");
        return;
      }

      // Links & Nav
      if (target.closest('a, nav a, [role="link"]')) {
        setHoverState("link");
        return;
      }

      setHoverState("default");
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseenter", onMouseEnter);
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseover", onMouseOver, { passive: true });

    // 5. High Performance 60/120fps Animation Loop (Lerp)
    const render = () => {
      // Spoon position lerp (crisp 0.5 factor for immediate precision)
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.55;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.55;

      // Glow position lerp (soft 0.2 factor for smooth fluid trail)
      glowPos.current.x += (targetPos.current.x - glowPos.current.x) * 0.22;
      glowPos.current.y += (targetPos.current.y - glowPos.current.y) * 0.22;

      if (spoonRef.current) {
        // Offset so the spoon tip (hotspot) aligns with exact pointer coordinate
        spoonRef.current.style.transform = `translate3d(${currentPos.current.x - 3}px, ${currentPos.current.y - 3}px, 0)`;
      }

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${glowPos.current.x - 16}px, ${glowPos.current.y - 16}px, 0)`;
      }

      animFrameId.current = requestAnimationFrame(render);
    };

    animFrameId.current = requestAnimationFrame(render);

    return () => {
      document.body.classList.remove("spoon-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseenter", onMouseEnter);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseover", onMouseOver);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [isVisible]);

  // Recycled particle spawner for subtle seasoning trail
  const spawnTrailParticle = (x, y) => {
    const particles = particlesRef.current;
    if (!particles || particles.length === 0) return;

    const el = particles[particleIndex.current % particles.length];
    if (!el) return;
    particleIndex.current += 1;

    // Small natural jitter around spoon tip
    const offsetX = (Math.random() - 0.5) * 8;
    const offsetY = (Math.random() - 0.5) * 8;

    el.style.transform = `translate3d(${x + offsetX}px, ${y + offsetY}px, 0) scale(1)`;
    el.style.opacity = "0.75";

    // Smoothly fade out
    setTimeout(() => {
      if (el) {
        el.style.opacity = "0";
        el.style.transform = `translate3d(${x + offsetX}px, ${y + offsetY + 10}px, 0) scale(0.3)`;
      }
    }, 40);
  };

  if (!isEnabled) return null;

  // Determine dynamic spoon transform and animation according to hover state
  let spoonTransform = "rotate(-15deg) scale(1)";
  let spoonFilter = isDark
    ? "drop-shadow(0 0 7px rgba(255, 159, 67, 0.45)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.6))"
    : "drop-shadow(0 2px 6px rgba(45, 33, 25, 0.28)) drop-shadow(0 0 4px rgba(255, 159, 67, 0.2))";

  if (hoverState === "button") {
    spoonTransform = isClicking
      ? "rotate(0deg) scale(0.92)"
      : "rotate(-28deg) scale(1.18)";
    spoonFilter = isDark
      ? "drop-shadow(0 0 12px rgba(255, 159, 67, 0.8))"
      : "drop-shadow(0 0 8px rgba(234, 88, 12, 0.5))";
  } else if (hoverState === "link") {
    spoonTransform = isClicking
      ? "rotate(0deg) scale(0.95)"
      : "rotate(-22deg) scale(1.1)";
  } else if (hoverState === "card") {
    spoonTransform = isClicking
      ? "rotate(5deg) scale(0.95)"
      : "rotate(-32deg) scale(1.15)";
    spoonFilter = isDark
      ? "drop-shadow(0 0 10px rgba(67, 200, 90, 0.6))"
      : "drop-shadow(0 0 7px rgba(47, 138, 67, 0.4))";
  } else if (hoverState === "disabled") {
    spoonTransform = "rotate(-5deg) scale(0.85)";
  } else if (isClicking) {
    spoonTransform = "rotate(5deg) scale(0.88)";
  }

  const isHidden = !isVisible || hoverState === "text";

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[999999] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* ── 1. Soft Ambient Cooking Glow Follower ── */}
      <div
        ref={glowRef}
        className={`absolute top-0 left-0 w-8 h-8 rounded-full blur-md transition-opacity duration-300 pointer-events-none will-change-transform ${
          isHidden ? "opacity-0" : isDark ? "opacity-50" : "opacity-35"
        }`}
        style={{
          background:
            hoverState === "card"
              ? "radial-gradient(circle, #43C85A 0%, transparent 70%)"
              : "radial-gradient(circle, #FF9F43 0%, transparent 70%)",
        }}
      />

      {/* ── 2. Fixed Seasoning Particles Pool (No Memory Leak) ── */}
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          ref={(el) => (particlesRef.current[i] = el)}
          className="absolute top-0 left-0 w-1.5 h-1.5 rounded-full pointer-events-none transition-all duration-300 opacity-0 will-change-transform"
          style={{
            background:
              i % 2 === 0
                ? "#FF9F43" // warm spice ember
                : i === 1
                ? "#FFEAA7" // golden honey sparkle
                : "#43C85A", // fresh basil herb flake
            boxShadow: "0 0 4px rgba(255, 159, 67, 0.8)",
          }}
        />
      ))}

      {/* ── 3. Handcrafted Artisan Wooden & Copper Spoon ── */}
      <div
        ref={spoonRef}
        className={`absolute top-0 left-0 w-8 h-8 pointer-events-none will-change-transform transition-opacity duration-200 ${
          isHidden ? "opacity-0 scale-75" : "opacity-100"
        }`}
        style={{
          opacity: hoverState === "disabled" ? 0.45 : isHidden ? 0 : 1,
        }}
      >
        <div
          className="w-full h-full transition-transform duration-150 ease-out origin-[3px_3px]"
          style={{
            transform: spoonTransform,
            filter: spoonFilter,
          }}
        >
          <svg
            viewBox="0 0 36 36"
            width="32"
            height="32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block"
          >
            <defs>
              {/* Rich Teak & Beech Wood Grain Gradient */}
              <linearGradient
                id="woodGrain"
                x1="0"
                y1="0"
                x2="36"
                y2="36"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#F8B76E" />
                <stop offset="30%" stopColor="#D97A26" />
                <stop offset="70%" stopColor="#9C4A11" />
                <stop offset="100%" stopColor="#5D2604" />
              </linearGradient>

              {/* Spoon Bowl Scoop Hollow Shading */}
              <radialGradient id="bowlScoop" cx="30%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FCDAA8" />
                <stop offset="45%" stopColor="#C76F22" />
                <stop offset="100%" stopColor="#753307" />
              </radialGradient>

              {/* Glossy Specular Reflection on Rim & Handle */}
              <linearGradient id="specularRim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#FFE5C4" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#D97A26" stopOpacity="0" />
              </linearGradient>

              {/* Polished Warm Copper Accent Ring */}
              <linearGradient id="copperRing" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#B33925" />
                <stop offset="50%" stopColor="#F5A623" />
                <stop offset="100%" stopColor="#D05315" />
              </linearGradient>
            </defs>

            {/* Subtle Drop Shadow Geometry */}
            <g opacity={isDark ? "0.2" : "0.35"}>
              <path
                d="M 5 6 C 2 9 3 14 7 17 L 27 35 C 29 36 32 35 31 33 L 13 13 C 10 9 8 5 5 6 Z"
                fill="#000000"
              />
            </g>

            {/* Tapered Ergonomic Wooden Spoon Handle */}
            <path
              d="M 10.5 12.5 L 28 30 C 29.8 31.8 32.2 31.2 31.8 29.2 L 14 10 C 12.5 8.5 11 10.5 10.5 12.5 Z"
              fill="url(#woodGrain)"
            />

            {/* Handle Light Specular Stripe */}
            <path
              d="M 12 11.5 L 29 28.5"
              stroke="url(#specularRim)"
              strokeWidth="0.85"
              strokeLinecap="round"
            />

            {/* Copper Ferrule / Decorative Neck Band */}
            <path
              d="M 10.5 10 L 13.5 13 L 12.5 14.2 L 9.5 11.2 Z"
              fill="url(#copperRing)"
            />

            {/* Spoon Bowl Outer Shell */}
            <ellipse
              cx="7.5"
              cy="7.5"
              rx="6.5"
              ry="5"
              transform="rotate(-45 7.5 7.5)"
              fill="url(#woodGrain)"
            />

            {/* Spoon Bowl Inner Hollow Scoop */}
            <ellipse
              cx="7"
              cy="7"
              rx="5"
              ry="3.6"
              transform="rotate(-45 7 7)"
              fill="url(#bowlScoop)"
            />

            {/* Glossy Spoon Rim Highlight */}
            <path
              d="M 2.8 5.8 C 3.5 3 6.8 2.2 9.5 3.6 C 10.2 4 10.5 4.8 9.6 5.1 C 7.8 4.2 4.8 4.4 3.7 6.6 C 3.2 7 2.6 6.6 2.8 5.8 Z"
              fill="url(#specularRim)"
            />

            {/* Precision Hotspot Indicator Dot (Aligned exactly with click point) */}
            <circle cx="2.5" cy="2.5" r="1.2" fill="#FF9F43" />
            <circle cx="2.5" cy="2.5" r="0.6" fill="#FFFFFF" />
          </svg>
        </div>
      </div>
    </div>
  );
}
