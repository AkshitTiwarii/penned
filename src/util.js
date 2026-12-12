// Small shared helpers: seeded random numbers, hashing and point geometry.

/** Seeded random number generator (mulberry32). The same seed always gives the same drawing. */
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32 bit hash of a string (FNV-1a). */
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const f1 = (n) => Math.round(n * 10) / 10;
const TAU = Math.PI * 2;
export { TAU };

/**
 * Bezier segments of a Catmull-Rom spline through the points.
 * A point whose third item is 'c' becomes a sharp corner.
 */
export function segments(pts, closed) {
  const n = pts.length;
  if (n < 2) return [];
  const at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  const count = closed ? n : n - 1;
  const out = [];
  for (let i = 0; i < count; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    let c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    let c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    if (p1[2] === 'c' || (!closed && i === 0)) c1 = [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3];
    if (p2[2] === 'c' || (!closed && i === count - 1)) c2 = [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3];
    out.push([p1, c1, c2, p2]);
  }
  return out;
}

/** SVG path data for a smooth line through the points. */
export function toPath(pts, closed) {
  const s = segments(pts, closed);
  if (!s.length) return '';
  let d = `M${f1(s[0][0][0])} ${f1(s[0][0][1])}`;
  for (const [, c1, c2, p2] of s) d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  return closed ? d + 'Z' : d;
}

/** Rough length of the line through the points, used to time the drawing. */
export function length(pts, closed) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (closed && pts.length > 2) l += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  return l * 1.06;
}

/** Move every point by a random amount of at most amp. */
export function jitter(pts, amp, r) {
  if (!amp) return pts;
  return pts.map((p) => {
    const q = [p[0] + (r() - 0.5) * 2 * amp, p[1] + (r() - 0.5) * 2 * amp];
    if (p[2]) q.push(p[2]);
    return q;
  });
}

/** Shift an open line sideways by d, following its direction at every point. */
export function offset(pts, d) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const q = [p[0] - (dy / l) * d, p[1] + (dx / l) * d];
    if (p[2]) q.push(p[2]);
    return q;
  });
}

/** Cut a little off both ends of an open line (a and b are fractions of its length). */
export function trim(pts, a, b) {
  const n = pts.length;
  if (n < 2) return pts;
  const out = pts.map((p) => p.slice());
  const p0 = pts[0], p1 = pts[1], q0 = pts[n - 1], q1 = pts[n - 2];
  const k = n - 1;
  out[0][0] = p0[0] + (p1[0] - p0[0]) * Math.min(0.9, a * k);
  out[0][1] = p0[1] + (p1[1] - p0[1]) * Math.min(0.9, a * k);
  out[n - 1][0] = q0[0] + (q1[0] - q0[0]) * Math.min(0.9, b * k);
  out[n - 1][1] = q0[1] + (q1[1] - q0[1]) * Math.min(0.9, b * k);
  return out;
}

/** Bounding box [x0, y0, x1, y1] of a list of points. */
export function bounds(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1];
    if (p[1] > y1) y1 = p[1];
  }
  return [x0, y0, x1, y1];
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
