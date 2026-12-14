// ============================================================
//  AQUA GUARDIANS – Helper utilities
// ============================================================

/** Euclidean distance between two points */
export function dist(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Clamp a value between min and max */
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/** Linear interpolation */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Random integer in [min, max] inclusive */
export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Random float in [min, max) */
export function randFloat(min, max) {
  return Math.random() * (max - min) + min;
}

/** Pick a random element from an array */
export function randPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Convert hex color to RGB object */
export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : { r: 0, g: 200, b: 255 };
}

/** Build an rgba() string from hex + alpha */
export function hexAlpha(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Format large numbers with K suffix */
export function formatCoins(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return String(n);
}

/** Generate a unique numeric ID */
let _idCounter = 0;
export function nextId() {
  return ++_idCounter;
}

/** Deep clone a plain object */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
