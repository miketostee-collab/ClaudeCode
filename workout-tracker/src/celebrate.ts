/**
 * A light celebration: a stream of 💪 float slowly up from the bottom of the screen and fade out.
 * Pure DOM (no React), never blocks taps (pointer-events: none), cleans itself up,
 * and does nothing when the phone asks for reduced motion.
 */

export interface Bubble {
  /** Horizontal position, % of the screen width. */
  left: number;
  /** Start delay, ms. */
  delay: number;
  /** Rise time, ms. */
  duration: number;
  /** Font size, px. */
  size: number;
  /** Sideways drift over the rise, px. */
  drift: number;
  /** Start tilt, degrees. */
  tilt: number;
}

export const CELEBRATE_EMOJI = '💪';
export const BUBBLE_COUNT = 8;
/** Bubbles start one after another over this long, so they stream out. */
export const STREAM_MS = 2000;
/** How long each bubble takes to rise (slow enough to watch). */
export const RISE_MS = [2800, 3400] as const;

/**
 * Bubbles that stream out one after another over STREAM_MS, each rising slowly.
 * Each gets its own lane across the width (in shuffled order, so they don't sweep left to right).
 */
export function bubbleSpecs(count = BUBBLE_COUNT, rand: () => number = Math.random): Bubble[] {
  const lane = 76 / count; // keep within 8%–84% so nothing pokes past the edge on a 320px phone
  const lanes = Array.from({ length: count }, (_, i) => i);
  for (let i = lanes.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
  }
  const gap = count > 1 ? STREAM_MS / (count - 1) : 0;
  return lanes.map((l, i) => ({
    left: Math.round(8 + lane * l + rand() * lane * 0.7),
    delay: Math.round(Math.min(STREAM_MS, gap * i + rand() * gap * 0.3)),
    duration: Math.round(RISE_MS[0] + rand() * (RISE_MS[1] - RISE_MS[0])),
    size: Math.round(30 + rand() * 14),
    drift: Math.round((rand() - 0.5) * 50),
    tilt: Math.round((rand() - 0.5) * 30),
  }));
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  } catch {
    return false;
  }
}

/** Float a few 💪 up the screen. Safe to call repeatedly; each call cleans up after itself. */
export function celebrate(): void {
  if (typeof document === 'undefined' || prefersReducedMotion()) return;
  const layer = document.createElement('div');
  layer.className = 'celebrate';
  layer.setAttribute('aria-hidden', 'true');
  let longest = 0;
  for (const b of bubbleSpecs()) {
    const el = document.createElement('span');
    el.className = 'celebrate-bubble';
    el.textContent = CELEBRATE_EMOJI;
    el.style.left = `${b.left}%`;
    el.style.fontSize = `${b.size}px`;
    el.style.animationDelay = `${b.delay}ms`;
    el.style.animationDuration = `${b.duration}ms`;
    el.style.setProperty('--drift', `${b.drift}px`);
    el.style.setProperty('--tilt', `${b.tilt}deg`);
    layer.appendChild(el);
    longest = Math.max(longest, b.delay + b.duration);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), longest + 100);
}
