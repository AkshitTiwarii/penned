// Small drawing helpers shared by the mark files.
import { S, loop, head } from './draw.js';
import { TAU } from './util.js';

/** A short straight stroke. */
export const seg = (x1, y1, x2, y2, extra) => S([[x1, y1], [x2, y2]], extra);

/** A round dot. */
export const dotAt = (c, x, y, w = 1.7, extra) => S([[x, y], [x + c.fs * 0.03, y + c.fs * 0.01]], Object.assign({ w, dot: true }, extra));

/** A small hand-drawn circle. */
export const circ = (c, x, y, r, extra) => loop(c, x, y, r, r, 1.06, extra, 2);

/** A closed shape with sharp corners. */
export const poly = (pts, extra) => S(pts.map((p) => [p[0], p[1], 'c']), Object.assign({ closed: true }, extra));

/** Points round an ellipse. Angles are in radians, 0 points right and a quarter turn points down. */
export function arc(cx, cy, rx, ry, a0, a1, n = 6) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}
export const ell = (cx, cy, rx, ry, n = 16, a0 = -Math.PI / 2) => arc(cx, cy, rx, ry, a0, a0 + TAU - TAU / n, n - 1);

/** A wave or zigzag along any straight segment. Both ends sit on the segment. */
export function zig(c, x1, y1, x2, y2, amp, step, sharp) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const n = Math.max(2, Math.round(len / step));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp * (0.85 + c.r() * 0.3);
    const p = [x1 + (x2 - x1) * t + nx * k, y1 + (y2 - y1) * t + ny * k];
    if (sharp && i && i < n) p.push('c');
    pts.push(p);
  }
  return pts;
}

/** A row of loops, like a stretched spring, between two x positions. */
export function coil(c, x1, x2, y, rx, ry, pitch) {
  const n = Math.max(1, Math.round((x2 - x1) / pitch)), a = (x2 - x1) / (TAU * n);
  const pts = [];
  for (let k = 0; k <= n * 8; k++) {
    const t = (k * Math.PI) / 4;
    pts.push([x1 + a * t - rx * Math.sin(t) * (0.9 + c.r() * 0.2), y + ry * Math.cos(t) * (0.9 + c.r() * 0.2)]);
  }
  return pts;
}

/** Dashes along a straight segment. */
export function dashSeg(c, x1, y1, x2, y2, step, extra) {
  const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / step)), j = () => (c.r() - 0.5) * c.fs * 0.03 * c.rough;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.2) / n, z = (i + 0.8) / n;
    out.push(S([[x1 + (x2 - x1) * a + j(), y1 + (y2 - y1) * a + j()], [x1 + (x2 - x1) * z + j(), y1 + (y2 - y1) * z + j()]], extra));
  }
  return out;
}

/** Dots along a straight segment. */
export function dotSeg(c, x1, y1, x2, y2, step, w = 1.6, extra) {
  const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / step));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(dotAt(c, x1 + (x2 - x1) * t + (c.r() - 0.5) * c.fs * 0.03 * c.rough, y1 + (y2 - y1) * t + (c.r() - 0.5) * c.fs * 0.03 * c.rough, w, extra));
  }
  return out;
}

/** Dashes along a list of points, used for dashed curves. */
export function dashPath(pts, every = 3, gap = 1, extra) {
  const out = [];
  for (let i = 0; i + every - 1 < pts.length; i += every - 1 + gap) out.push(S(pts.slice(i, i + every), extra));
  return out;
}

/** A plus sign, an x and an asterisk. */
export const plus = (c, x, y, r, extra) => [seg(x - r, y, x + r, y, extra), seg(x, y - r, x, y + r, extra)];
export const ex = (c, x, y, r, extra) => [seg(x - r, y - r, x + r, y + r, extra), seg(x + r, y - r, x - r, y + r, extra)];
export function aster(c, x, y, r, extra) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (Math.PI * i) / 3 + (c.r() - 0.5) * 0.16 * c.rough;
    out.push(seg(x + Math.cos(a) * r, y + Math.sin(a) * r, x - Math.cos(a) * r, y - Math.sin(a) * r, extra));
  }
  return out;
}

/** A hand-written question mark that stands on the baseline. */
export function qmark(c, x, top, base) {
  const e = c.fs;
  return [
    S([[x - e * 0.2, top + e * 0.2], [x - e * 0.05, top + e * 0.02], [x + e * 0.19, top + e * 0.13], [x + e * 0.13, top + e * 0.36], [x, top + e * 0.5], [x, base - e * 0.26]], { w: 1.2 }),
    dotAt(c, x, base - e * 0.04, 1.8),
  ];
}

/** An exclamation mark that stands on the baseline. */
export function emark(c, x, top, base, lean = 0) {
  return [S([[x + lean, top + c.fs * 0.02], [x + lean * 0.35, base - c.fs * 0.26]], { w: 1.3 }), dotAt(c, x, base - c.fs * 0.04, 1.9)];
}

/** A tick. x and y give the bottom of the V, s the size. */
export const tick = (c, x, y, s, extra) => S([[x - s * 0.34, y - s * 0.3], [x, y, 'c'], [x + s * 0.66, y - s * 0.78]], Object.assign({ w: 1.25 }, extra));

/**
 * Place a small drawing: returns a function that maps points written in units of s
 * around the origin to the page, optionally mirrored and rotated.
 */
export function place(ox, oy, s, deg = 0, mirror = 1) {
  const a = (deg * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a);
  return (pts) => pts.map((p) => {
    const x = p[0] * s * mirror, y = p[1] * s;
    const q = [ox + x * cs - y * sn, oy + x * sn + y * cs];
    if (p[2]) q.push(p[2]);
    return q;
  });
}

/** Points on a curve from a to b that passes through m half way. */
export function bend(a, m, b, n = 8) {
  const cx = 2 * m[0] - (a[0] + b[0]) / 2, cy = 2 * m[1] - (a[1] + b[1]) / 2, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]);
  }
  return pts;
}

/** Arrow head at the end of a list of points. */
export function tip(c, pts, size, extra) {
  const n = pts.length, p = pts[n - 1], q = pts[n - 2];
  return head(c, p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]), size, extra);
}

/** A rough guess of how wide a handwritten note will be. */
export const noteWidth = (text, size) => String(text).length * size * 0.42;

/** A plain rectangle as four corner points. */
export const rect = (x, y, x2, y2) => [[x, y], [x2, y], [x2, y2], [x, y2]];
