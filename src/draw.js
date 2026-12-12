// Building blocks that marks are made of. Every helper returns a shape:
// { pts, closed, w, abs, o, cap, fill, text, ... } in pixels local to the annotated element.
import { TAU } from './util.js';

const S = (pts, extra) => Object.assign({ pts }, extra);

/** A hand-drawn straight line: a slight bow and a little wobble along the way. */
export function line(c, x1, y1, x2, y2, extra, bowK = 1) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const bow = (c.r() - 0.5) * Math.min(len * 0.035, c.fs * 0.14) * bowK * c.rough;
  const wob = Math.min(len * 0.008, c.fs * 0.03) * c.rough;
  const n = len < c.fs * 2.2 ? 1 : len < c.fs * 7 ? 2 : len < c.fs * 16 ? 3 : 4;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const k = bow * Math.sin(Math.PI * t) + (i && i < n ? (c.r() - 0.5) * 2 * wob : 0);
    pts.push([x1 + (x2 - x1) * t + nx * k, y1 + (y2 - y1) * t + ny * k]);
  }
  return S(pts, extra);
}

/** A wave or zigzag between two x positions. */
export function wave(c, x1, x2, y, amp, step, sharp, extra) {
  const n = Math.max(2, Math.round((x2 - x1) / step));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n;
    const dir = i % 2 ? 1 : -1;
    const p = [x + (c.r() - 0.5) * step * 0.12 * c.rough, y + dir * amp * (0.85 + c.r() * 0.3)];
    if (sharp && i && i < n) p.push('c');
    pts.push(p);
  }
  return S(pts, extra);
}

/**
 * A loop around a box, the way a pen circles a word: it starts near the top left,
 * goes round once and a little more, and drifts outward so the end overlaps the start.
 */
export function loop(c, cx, cy, rx, ry, turns = 1.12, extra, pow = 2.5) {
  const start = -TAU * (0.33 + c.r() * 0.06);
  const steps = Math.round(13 * turns);
  const drift = 0.05 + c.r() * 0.03;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = start + TAU * turns * t;
    const k = 1 - drift / 2 + drift * t;
    const cs = Math.cos(a), sn = Math.sin(a);
    const x = Math.sign(cs) * Math.pow(Math.abs(cs), 2 / pow) * rx * k;
    const y = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / pow) * ry * k;
    pts.push([cx + x + (c.r() - 0.5) * c.fs * 0.04 * c.rough, cy + y + (c.r() - 0.5) * c.fs * 0.04 * c.rough]);
  }
  return S(pts, extra);
}

/** Points along a rounded rectangle, starting on the top edge. */
export function roundRect(x, y, w, h, rad, per = 4) {
  const r = Math.min(rad, w / 2, h / 2);
  const pts = [];
  const arc = (cx, cy, a0) => {
    for (let i = 0; i <= per; i++) {
      const a = a0 + (Math.PI / 2) * (i / per);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  pts.push([x + w * 0.5, y]);
  arc(x + w - r, y + r, -Math.PI / 2);
  arc(x + w - r, y + h - r, 0);
  arc(x + r, y + h - r, Math.PI / 2);
  arc(x + r, y + r, Math.PI);
  return pts;
}

/** An arrow head made of two short strokes at the tip, pointing along angle a. */
export function head(c, x, y, a, size, extra) {
  const spread = 0.48 + c.r() * 0.1;
  const p = (s) => [x - Math.cos(a + s) * size, y - Math.sin(a + s) * size];
  const l = p(spread), r = p(-spread);
  return [S([[l[0], l[1]], [x, y]], extra), S([[x, y], [r[0], r[1]]], extra)];
}

/** A star outline with n points. */
export function star(cx, cy, R, n = 5, inner = 0.45, rot = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n;
    const k = i % 2 ? R * inner : R;
    pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k, 'c']);
  }
  return pts;
}

/** A heart outline. */
export function heart(cx, cy, s) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = (TAU * i) / 16 + Math.PI;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const p = [cx + (x / 17) * s, cy + (y / 17) * s];
    if (i === 0 || i === 16 || i === 8) p.push('c');
    pts.push(p);
  }
  return pts;
}

export { S };
