// A tiny seeded random generator (mulberry32), so a seed always deals the
// same night sky and the same starting ring angles.

export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** An angle wrapped to (-180, 180]. */
export function wrapAngle(degrees) {
  let angle = degrees % 360;
  if (angle > 180) angle -= 360;
  if (angle <= -180) angle += 360;
  return angle;
}

/** The shortest signed distance from `from` to `to`, in degrees. */
export function angleDistance(from, to) {
  return wrapAngle(to - from);
}

/** Linear interpolation. */
export function lerp(from, to, t) {
  return from + (to - from) * t;
}

/** Clamp a number into [min, max]. */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
