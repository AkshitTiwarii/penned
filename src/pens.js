// Pens decide how a stroke looks: its weight, how many times the pen goes over the line,
// how much the hand shakes and whether the line has grain like pencil, crayon or chalk.
import { jitter, offset, trim, toPath, length } from './util.js';

export const pens = {};

/**
 * Register a pen.
 * w        stroke weight, relative to the ink pen
 * passes   one entry per pass over the line: [width, shake, opacity]
 * grain    [warp, frequency, slope, cut] for a paper grain filter, or nothing for a clean line
 * bristles number of hairs for a dry brush look
 * cap      'round' or 'butt'
 * tint     true when the pen should use the highlight colour by default
 */
export function definePen(name, def) {
  pens[name] = Object.assign({ label: name, w: 1, passes: [[1, 1, 1]], cap: 'round', o: 1 }, def);
  return pens[name];
}

definePen('ink', { label: 'Ink pen', w: 1, passes: [[1, 0.55, 1], [0.72, 1.25, 0.78]] });
definePen('ballpoint', { label: 'Ballpoint', w: 0.6, passes: [[1, 0.7, 0.95], [1, 1.5, 0.8], [0.9, 2.2, 0.55]] });
definePen('pencil', { label: 'Pencil', w: 0.85, passes: [[1, 0.7, 0.92], [0.9, 1.5, 0.7]], grain: [1.1, 1.5, -2.5, 2.05] });
definePen('crayon', { label: 'Crayon', w: 2.2, passes: [[1, 0.9, 0.96]], grain: [2.3, 1.05, -3.0, 2.35] });
definePen('marker', { label: 'Marker', w: 2.3, passes: [[1, 0.45, 0.94]] });
definePen('brush', { label: 'Brush', w: 2.7, passes: [[1, 0.5, 0.95]], bristles: 5 });
definePen('chalk', { label: 'Chalk', w: 1.8, passes: [[1, 0.9, 0.95], [0.8, 1.7, 0.55]], grain: [1.7, 0.8, -3.6, 2.5] });
definePen('highlighter', { label: 'Highlighter', w: 3.6, passes: [[1, 0.4, 0.5]], cap: 'butt', tint: true });

/**
 * Turn one shape into the strokes a pen makes for it.
 * Returns a list of { d, w, o, cap, fill, len } ready to become SVG paths.
 */
export function strokes(shape, pen, c) {
  const amp = c.rough * (0.3 + c.fs * 0.012);
  const closed = !!shape.closed;
  const out = [];

  if (shape.fill) {
    const pts = jitter(shape.pts, amp * 0.8, c.r);
    out.push({ d: toPath(pts, true), fill: true, o: shape.o == null ? 0.5 : shape.o, len: length(pts, true) * 0.5 });
    return out;
  }

  if (shape.thick) {
    const o = shape.o == null ? 0.46 : shape.o;
    const w = shape.abs * (c.o.width || 1);
    if (pen.bristles) {
      const n = pen.bristles + 2;
      for (let i = 0; i < n; i++) {
        const d = (i / (n - 1) - 0.5) * w * 0.86;
        const pts = trim(jitter(offset(shape.pts, d), amp * 0.5, c.r), c.r() * 0.04, c.r() * 0.05);
        out.push({ d: toPath(pts), w: (w / n) * 1.5, o: o * (0.8 + c.r() * 0.25), cap: 'butt', len: length(pts) });
      }
      return out;
    }
    const pts = jitter(shape.pts, amp * 0.5, c.r);
    out.push({ d: toPath(pts), w, o, cap: 'butt', len: length(pts) });
    if (pen.passes.length > 1 && o < 1) {
      const p2 = trim(jitter(offset(shape.pts, w * 0.08), amp, c.r), 0.02, 0.03);
      out.push({ d: toPath(p2), w: w * 0.84, o: o * 0.35, cap: 'butt', len: length(p2) });
    }
    return out;
  }

  const base = c.bw * pen.w * (shape.w || 1);
  if (shape.dot) {
    const pts = shape.pts;
    out.push({ d: toPath(pts), w: Math.max(base, c.bw * 1.6), o: pen.passes[0][2] * (shape.o || 1), cap: 'round', len: 0, dot: true });
    return out;
  }

  if (pen.bristles && !closed) {
    const n = pen.bristles;
    for (let i = 0; i < n; i++) {
      const d = (i / (n - 1) - 0.5) * base * 0.82;
      const pts = trim(jitter(offset(shape.pts, d), amp * 0.35, c.r), c.r() * 0.05, c.r() * 0.07);
      out.push({ d: toPath(pts), w: (base / n) * 1.55, o: 0.78 + c.r() * 0.22, cap: 'round', len: length(pts) });
    }
    return out;
  }

  for (const [wm, jm, op] of pen.passes) {
    const pts = jitter(shape.pts, amp * jm, c.r);
    out.push({ d: toPath(pts, closed), w: base * wm, o: op * (shape.o || 1), cap: pen.cap, len: length(pts, closed) });
  }
  return out;
}
