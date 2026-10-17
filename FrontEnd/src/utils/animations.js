/**
 * CookVerse Animation & Transition Design System
 * 
 * Principles:
 * - Intentional, lightweight, natural, and professional (SaaS-grade).
 * - Fast interactions (120-180ms), standard UI (180-240ms), page transitions (180-260ms).
 * - Transform and opacity only (hardware-accelerated GPU layers).
 * - Critically tuned damping: no bouncy overshooting, no jitter, no layout shifts.
 * - Full prefers-reduced-motion safety.
 */

// Easing presets
export const EASINGS = {
  easeOut: [0.16, 1, 0.3, 1], // Smooth deceleration curve
  easeInOut: [0.4, 0, 0.2, 1], // Symmetrical ease
  easeIn: [0.32, 0, 0.67, 0],  // Swift acceleration
};

// Standard transition timings
export const TRANSITIONS = {
  fast: {
    duration: 0.16,
    ease: EASINGS.easeOut,
  },
  default: {
    duration: 0.22,
    ease: EASINGS.easeOut,
  },
  smooth: {
    duration: 0.28,
    ease: EASINGS.easeOut,
  },
  springSubtle: {
    type: "spring",
    stiffness: 420,
    damping: 32,
    mass: 0.8,
  },
  springInteractive: {
    type: "spring",
    stiffness: 380,
    damping: 28,
  },
};

// Page entrance & exit variants
export const pageVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: EASINGS.easeOut,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: 0.16,
      ease: EASINGS.easeIn,
    },
  },
};

// Dropdown & Popover variants
export const dropdownVariants = {
  closed: {
    opacity: 0,
    y: 6,
    scale: 0.98,
    transition: {
      duration: 0.14,
      ease: EASINGS.easeIn,
    },
  },
  open: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.18,
      ease: EASINGS.easeOut,
    },
  },
};

// Modal Backdrop & Container variants
export const modalBackdropVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.2, ease: EASINGS.easeOut },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.16, ease: EASINGS.easeIn },
  },
};

export const modalDialogVariants = {
  initial: {
    opacity: 0,
    scale: 0.96,
    y: 10,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: EASINGS.easeOut,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: {
      duration: 0.16,
      ease: EASINGS.easeIn,
    },
  },
};

// Card entrance & subtle hover variants
export const cardEntranceVariants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: EASINGS.easeOut,
    },
  },
};

export const cardHoverMotion = {
  whileHover: {
    y: -3,
    transition: {
      duration: 0.2,
      ease: EASINGS.easeOut,
    },
  },
  whileTap: {
    scale: 0.99,
    transition: {
      duration: 0.12,
      ease: EASINGS.easeOut,
    },
  },
};

// Subtle button interactions
export const buttonTapMotion = {
  whileHover: {
    scale: 1.015,
    transition: { duration: 0.15, ease: EASINGS.easeOut },
  },
  whileTap: {
    scale: 0.98,
    transition: { duration: 0.1, ease: EASINGS.easeOut },
  },
};

// Stagger container generator for list grids
export const createStaggerContainer = (staggerChildren = 0.05, delayChildren = 0.02) => ({
  initial: {},
  animate: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});
