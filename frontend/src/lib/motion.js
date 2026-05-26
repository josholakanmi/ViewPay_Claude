// Shared, module-level animation presets.
// Using module-level constants avoids creating new object references on every render
// (which would break Framer Motion memoisation / cause unnecessary re-renders).

export const FADE_UP = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
};

export const FADE_UP_VIEWPORT = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-50px" },
};

export const FADE_IN = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
};

export const SLIDE_IN_X = {
    initial: { opacity: 0, x: 20 },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true },
};

export const TESTIMONIAL_VARIANTS = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
};

export const T_EASE = [0.16, 1, 0.3, 1];

export const T_BASE = { duration: 0.6, ease: T_EASE };
export const T_LONG = { duration: 0.8, ease: T_EASE };
export const T_FAST = { duration: 0.4, ease: T_EASE };

// Helper to build a transition with delay without recreating the base object
export const withDelay = (base, delay) => ({ ...base, delay });
