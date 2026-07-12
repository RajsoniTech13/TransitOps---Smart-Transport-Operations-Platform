// ==============================================
// TransitOps — Design System: Animations
// ==============================================
// Framer Motion transition and variant presets.
// Import these in components instead of defining inline animations.

import type { Transition, Variants } from 'framer-motion';

// ─── Transitions ─────────────────────────────
export const TRANSITIONS = {
  fast: {
    duration: 0.15,
    ease: 'easeOut',
  } satisfies Transition,
  default: {
    duration: 0.2,
    ease: [0.25, 0.1, 0.25, 1],
  } satisfies Transition,
  slow: {
    duration: 0.3,
    ease: [0.25, 0.1, 0.25, 1],
  } satisfies Transition,
  spring: {
    type: 'spring',
    stiffness: 300,
    damping: 24,
  } satisfies Transition,
  springGentle: {
    type: 'spring',
    stiffness: 200,
    damping: 20,
  } satisfies Transition,
} as const;

// ─── Variants ────────────────────────────────
export const VARIANTS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  } satisfies Variants,

  slideUp: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 8 },
  } satisfies Variants,

  slideDown: {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  } satisfies Variants,

  slideRight: {
    initial: { opacity: 0, x: -8 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
  } satisfies Variants,

  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  } satisfies Variants,

  /** Use on a parent to stagger children */
  staggerContainer: {
    animate: {
      transition: {
        staggerChildren: 0.05,
      },
    },
  } satisfies Variants,

  /** Use on children inside a stagger container */
  staggerItem: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
  } satisfies Variants,
} as const;
