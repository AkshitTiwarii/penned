// More underlines, highlights and cross-outs.
import { line, wave, loop, roundRect, head, S } from './draw.js';
import { TAU, clamp } from './util.js';
import { M, each, jit, grow, rot, label, hatchLines, ring, boxLines, cloudPts, burstPts } from './marks.js';
import { seg, dotAt, circ, poly, ell, zig, coil, dashSeg, dotSeg, ex, rect } from './kit.js';

const LINES = { fit: 'lines' };
const BACK = { fit: 'lines', back: true };
const TINT = { fit: 'lines', back: true, tint: true };

/* ───────────────────────── Underlines ───────────────────────── */

M('triple', 'lines', 'Triple underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.13;
    return [0, 1, 2].map((i) => (i % 2
      ? line(c, L.x2 + e * 0.03, y + i * e * 0.13, L.x + e * (0.02 + c.r() * 0.14), y + i * e * 0.13 + jit(c, e * 0.02))
      : line(c, L.x - e * 0.04, y + i * e * 0.13 + jit(c, e * 0.02), L.x2 + e * 0.05 - (i ? e * c.r() * 0.2 : 0), y + i * e * 0.13)));
  }), LINES);

M('thick', 'lines', 'Bold underline', (c) =>
  each(c, (L) => line(c, L.x - c.fs * 0.03, L.base + c.fs * 0.2, L.x2 + c.fs * 0.03, L.base + c.fs * 0.19 + jit(c, c.fs * 0.02), { abs: c.fs * 0.15, thick: true, o: 0.92 }, 0.5)), LINES);

M('taper', 'lines', 'Brush stroke', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.1, x1 = L.x - e * 0.04, x2 = L.x2 + e * 0.12, m = (x1 + x2) / 2;
    return S([[x1, y + e * 0.01, 'c'], [m, y + jit(c, e * 0.02)], [x2, y + e * 0.07, 'c'], [m, y + e * 0.12], [x1 + e * 0.04, y + e * 0.18, 'c'], [x1 - e * 0.03, y + e * 0.09]], { fill: true, closed: true, o: 0.92 });
  }), LINES);

M('curve', 'lines', 'Curved underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.1;
    return S([[L.x - e * 0.02, y], [(L.x + L.x2) / 2 + jit(c, e * 0.2), y + e * 0.1 + Math.min(e * 0.18, L.w * 0.05)], [L.x2 + e * 0.02, y - e * 0.01]]);
  }), LINES);

M('squiggle', 'lines', 'Spell-check squiggle', (c) =>
  each(c, (L) => wave(c, L.x, L.x2, L.base + c.fs * 0.2, c.fs * 0.045, c.fs * 0.13, false, { w: 0.8 })), LINES);

M('double-wavy', 'lines', 'Double wavy underline', (c) =>
  each(c, (L) => [0, 1].map((i) => wave(c, L.x - c.fs * 0.03, L.x2 + c.fs * 0.03, L.base + c.fs * (0.17 + i * 0.16), c.fs * 0.05, c.fs * 0.3, false))), LINES);

M('coil', 'lines', 'Coil underline', (c) =>
  each(c, (L) => S(coil(c, L.x, L.x2, L.base + c.fs * 0.25, c.fs * 0.13, c.fs * 0.1, c.fs * 0.34), { w: 0.85 })), LINES);

M('braid', 'lines', 'Braided underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.22, n = Math.max(2, Math.round(L.w / (e * 0.3))) * 2, a = [], b = [];
    for (let i = 0; i <= n; i++) {
      const x = L.x + (L.w * i) / n, k = Math.sin((Math.PI * i) / 2) * e * 0.07;
      a.push([x, y + k]); b.push([x, y - k]);
    }
    return [S(a, { w: 0.85 }), S(b, { w: 0.85 })];
  }), LINES);

M('dashdot', 'lines', 'Dash and dot underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.18, out = [];
    for (let x = L.x; x < L.x2 - e * 0.2; x += e * 0.84) {
      out.push(seg(x, y + jit(c, e * 0.02), Math.min(L.x2, x + e * 0.42), y + jit(c, e * 0.02)));
      if (x + e * 0.63 < L.x2) out.push(dotAt(c, x + e * 0.63, y, 1.6));
    }
    return out;
  }), LINES);

M('trail', 'lines', 'Trailing dashes', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.18, n = clamp(Math.round(L.w / (e * 0.55)), 4, 12), q = 0.8, out = [];
    let sum = 0;
    for (let i = 0; i < n; i++) sum += Math.pow(q, i) * 1.35;
    const u = L.w / sum;
    let x = L.x;
    for (let i = 0; i < n; i++) {
      const d = Math.pow(q, i) * u;
      if (d < e * 0.1) out.push(dotAt(c, x + d * 0.4, y, 1.5));
      else out.push(seg(x, y + jit(c, e * 0.02), x + d, y + jit(c, e * 0.02)));
      x += d * 1.35;
    }
    return out;
  }), LINES);

M('ticks', 'lines', 'Ruler underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.15, out = [line(c, L.x - e * 0.03, y, L.x2 + e * 0.03, y)];
    const n = Math.max(2, Math.round(L.w / (e * 0.36)));
    for (let i = 0; i <= n; i++) {
      const x = L.x + (L.w * i) / n;
      out.push(seg(x, y, x + jit(c, e * 0.015), y + e * (i % 2 ? 0.1 : 0.17), { w: 0.75 }));
    }
    return out;
  }), LINES);

M('rail', 'lines', 'Railway underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.14, out = [line(c, L.x - e * 0.03, y, L.x2 + e * 0.03, y, { w: 0.85 }), line(c, L.x - e * 0.03, y + e * 0.15, L.x2 + e * 0.03, y + e * 0.15, { w: 0.85 })];
    const n = Math.max(2, Math.round(L.w / (e * 0.3)));
    for (let i = 0; i <= n; i++) {
      const x = L.x + (L.w * i) / n;
      out.push(seg(x + jit(c, e * 0.02), y - e * 0.04, x + jit(c, e * 0.02), y + e * 0.19, { w: 0.7 }));
    }
    return out;
  }), LINES);

M('scallop', 'lines', 'Scalloped underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.1, n = Math.max(2, Math.round(L.w / (e * 0.62))), st = L.w / n, pts = [];
    for (let i = 0; i < n; i++) pts.push([L.x + st * i, y, 'c'], [L.x + st * (i + 0.2), y + e * 0.17], [L.x + st * (i + 0.5), y + e * 0.23 + jit(c, e * 0.015)], [L.x + st * (i + 0.8), y + e * 0.17]);
    pts.push([L.x2, y, 'c']);
    return S(pts);
  }), LINES);

M('castle', 'lines', 'Square wave underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.27))), st = L.w / n, pts = [];
    for (let i = 0; i < n; i++) {
      const yy = y + (i % 2 ? -1 : 1) * e * 0.05;
      pts.push([L.x + st * i, yy, 'c'], [L.x + st * (i + 1), yy + jit(c, e * 0.012), 'c']);
    }
    return S(pts);
  }), LINES);

M('sawtooth', 'lines', 'Sawtooth underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.3))), st = L.w / n, pts = [];
    for (let i = 0; i < n; i++) pts.push([L.x + st * i, y + e * 0.06, 'c'], [L.x + st * (i + 1), y - e * 0.07 + jit(c, e * 0.012), 'c']);
    pts.push([L.x2, y + e * 0.06, 'c']);
    return S(pts);
  }), LINES);

M('bunting', 'lines', 'Bunting', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.12, sag = Math.min(e * 0.12, L.w * 0.04), cx = (L.x + L.x2) / 2;
    const at = (x) => y + sag * 4 * ((x - L.x) / L.w) * (1 - (x - L.x) / L.w);
    const out = [S([[L.x - e * 0.05, y], [cx, y + sag], [L.x2 + e * 0.05, y]], { w: 0.8 })];
    const n = Math.max(2, Math.round(L.w / (e * 0.5)));
    for (let i = 0; i < n; i++) {
      const x = L.x + (L.w * (i + 0.5)) / n, yy = at(x);
      out.push(poly([[x - e * 0.11, yy], [x + e * 0.11, yy], [x + jit(c, e * 0.02), yy + e * 0.2]], { w: 0.85 }));
    }
    return out;
  }), LINES);

M('beads', 'lines', 'Beaded underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.55))), out = [];
    let px = L.x - e * 0.04;
    for (let i = 0; i < n; i++) {
      const x = L.x + (L.w * (i + 0.5)) / n;
      out.push(seg(px, y + jit(c, e * 0.015), x - e * 0.08, y + jit(c, e * 0.015)), circ(c, x, y, e * 0.075, { w: 0.85 }));
      px = x + e * 0.08;
    }
    out.push(seg(px, y, L.x2 + e * 0.04, y + jit(c, e * 0.015)));
    return out;
  }), LINES);

M('chain', 'lines', 'Chain underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.21, n = Math.max(2, Math.round(L.w / (e * 0.44))), out = [];
    for (let i = 0; i < n; i++) out.push(loop(c, L.x + (L.w * (i + 0.5)) / n, y + jit(c, e * 0.01), (L.w / n) * 0.56, e * (i % 2 ? 0.05 : 0.09), 1.04, { w: 0.75 }, 2));
    return out;
  }), LINES);

M('stitches', 'lines', 'Cross-stitch underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.32))), out = [];
    for (let i = 0; i <= n; i++) out.push(...ex(c, L.x + (L.w * i) / n, y + jit(c, e * 0.015), e * 0.065, { w: 0.85 }));
    return out;
  }), LINES);

M('grass', 'lines', 'Grass', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.3, out = [];
    for (let x = L.x; x <= L.x2; x += e * (0.15 + c.r() * 0.07)) out.push(seg(x, y, x + jit(c, e * 0.07), y - e * (0.1 + c.r() * 0.15), { w: 0.7 }));
    return out;
  }), LINES);

M('ground', 'lines', 'Ground line', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.14, out = [line(c, L.x - e * 0.06, y, L.x2 + e * 0.06, y)];
    for (let x = L.x + e * 0.1; x <= L.x2 + e * 0.04; x += e * 0.21) out.push(seg(x, y + e * 0.02, x - e * 0.11 + jit(c, e * 0.015), y + e * 0.15, { w: 0.7 }));
    return out;
  }), LINES);

M('pulse', 'lines', 'Heartbeat line', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.27, cx = (L.x + L.x2) / 2;
    if (L.w < e * 1.8) return line(c, L.x, y, L.x2, y);
    return S([[L.x - e * 0.04, y], [cx - e * 0.48, y + jit(c, e * 0.01), 'c'], [cx - e * 0.33, y - e * 0.1, 'c'], [cx - e * 0.17, y + e * 0.2, 'c'], [cx, y - e * 0.2, 'c'], [cx + e * 0.15, y + e * 0.08, 'c'], [cx + e * 0.27, y, 'c'], [L.x2 + e * 0.04, y + jit(c, e * 0.01)]]);
  }), LINES);

M('flourish', 'lines', 'Flourish', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.2, x1 = L.x, x2 = L.x2;
    return S([[x1 + e * 0.1, y - e * 0.12], [x1 - e * 0.02, y - e * 0.2], [x1 - e * 0.15, y - e * 0.1], [x1 - e * 0.1, y + e * 0.02], [x1 + e * 0.12, y], [(x1 + x2) / 2, y + jit(c, e * 0.02)],
      [x2 - e * 0.12, y], [x2 + e * 0.1, y - e * 0.02], [x2 + e * 0.15, y + e * 0.1], [x2 + e * 0.02, y + e * 0.2], [x2 - e * 0.1, y + e * 0.12]]);
  }), LINES);

M('flick', 'lines', 'Underline with a flick', (c) =>
  each(c, (L, i) => {
    const e = c.fs, y = L.base + e * 0.17;
    if (i < c.lines.length - 1) return line(c, L.x - e * 0.04, y, L.x2 + e * 0.04, y);
    return S([[L.x - e * 0.04, y + e * 0.02], [(L.x + L.x2) / 2, y + jit(c, e * 0.02)], [L.x2 + e * 0.06, y - e * 0.01, 'c'], [L.x2 + e * 0.34, y - e * 0.46]]);
  }), LINES);

M('measure', 'lines', 'Measure line', (c) => {
  const e = c.fs, b = c.box, y = b.y2 + e * 0.12;
  const out = [seg(b.x, y - e * 0.12, b.x, y + e * 0.12), line(c, b.x, y, b.x2, y), seg(b.x2, y - e * 0.12, b.x2, y + e * 0.12)];
  if (c.o.note) out.push(label(c, c.o.note, b.cx, y + e * 0.12, 'middle', 'below'));
  return out;
}, { note: true, sample: '120 px' });

M('rules', 'lines', 'Rules above and below', (c) => {
  const e = c.fs, b = c.box;
  return [line(c, b.x - e * 0.06, b.y - e * 0.12 + jit(c, e * 0.02), b.x2 + e * 0.06, b.y - e * 0.13), line(c, b.x2 + e * 0.06, b.y2 + e * 0.02, b.x - e * 0.06, b.y2 + e * 0.03 + jit(c, e * 0.02))];
});

/* ───────────────────────── Highlights ───────────────────────── */

const thickLine = (c, L, y, h, o, dx = 0.12) => line(c, L.x - c.fs * dx, y + jit(c, c.fs * 0.02), L.x2 + c.fs * dx, y + jit(c, c.fs * 0.02), { abs: h, thick: true, o }, 0.5);
const fill = (pts, o = 0.5) => S(pts, { fill: true, closed: true, o });
const sharp = (pts) => pts.map((p) => [p[0], p[1], 'c']);

M('offset', 'highlights', 'Block with a shadow', (c) =>
  each(c, (L) => {
    const e = c.fs, x1 = L.x - e * 0.14, x2 = L.x2 + e * 0.14, y1 = L.mid - e * 0.6, y2 = L.mid + e * 0.6, d = e * 0.13;
    return [fill(sharp([[x2, y1 + d], [x2 + d, y1 + d], [x2 + d, y2 + d], [x1 + d, y2 + d], [x1 + d, y2], [x2, y2]]), 0.95), fill(sharp(rect(x1, y1, x2, y2)), 0.45)];
  }), TINT);

M('underlight', 'highlights', 'Highlighter underline', (c) => each(c, (L) => thickLine(c, L, L.base + c.fs * 0.13, c.fs * 0.2, 0.75, 0.04)), TINT);

M('sweep', 'highlights', 'Double sweep', (c) =>
  each(c, (L) => {
    const e = c.fs;
    return [
      line(c, L.x - e * 0.16, L.mid - e * 0.2, L.x2 + e * 0.1, L.mid - e * 0.22 + jit(c, e * 0.02), { abs: e * 0.66, thick: true, o: 0.34 }, 0.5),
      line(c, L.x2 + e * 0.18, L.mid + e * 0.22, L.x - e * 0.08, L.mid + e * 0.24 + jit(c, e * 0.02), { abs: e * 0.66, thick: true, o: 0.34 }, 0.5),
    ];
  }), TINT);

M('block', 'highlights', 'Block', (c) => each(c, (L) => fill(sharp(rect(L.x - c.fs * 0.12, L.mid - c.fs * 0.6, L.x2 + c.fs * 0.12, L.mid + c.fs * 0.6)))), TINT);

M('skew', 'highlights', 'Slanted block', (c) =>
  each(c, (L) => {
    const e = c.fs, s = e * 0.2;
    return fill(sharp([[L.x - e * 0.12 + s, L.mid - e * 0.6], [L.x2 + e * 0.14 + s, L.mid - e * 0.6], [L.x2 + e * 0.14 - s, L.mid + e * 0.6], [L.x - e * 0.12 - s, L.mid + e * 0.6]]));
  }), TINT);

M('pillfill', 'highlights', 'Pill', (c) => each(c, (L) => fill(roundRect(L.x - c.fs * 0.4, L.mid - c.fs * 0.64, L.w + c.fs * 0.8, c.fs * 1.28, c.fs * 0.64))), TINT);

M('glow', 'highlights', 'Glow', (c) =>
  each(c, (L) => [1.25, 1, 0.75].map((k) => fill(ell((L.x + L.x2) / 2, L.mid, (L.w / 2) * (0.75 + k * 0.25) + c.fs * 0.38 * k, c.fs * 0.78 * k, 18), 0.17))), TINT);

M('stripes', 'highlights', 'Ruled fill', (c) =>
  each(c, (L) => [0, 1, 2, 3, 4].map((i) => line(c, L.x - c.fs * 0.06, L.top + (L.h * i) / 4 + jit(c, c.fs * 0.015), L.x2 + c.fs * 0.06, L.top + (L.h * i) / 4, { w: 0.7, o: 0.6 }))), BACK);

M('bars', 'highlights', 'Upright hatching', (c) =>
  each(c, (L) => {
    const e = c.fs, out = [];
    for (let x = L.x - e * 0.03; x <= L.x2 + e * 0.05; x += e * (0.15 + c.r() * 0.03)) out.push(seg(x + jit(c, e * 0.02), L.top - e * 0.03, x + jit(c, e * 0.02), L.bottom + e * 0.03, { w: 0.7, o: 0.6 }));
    return out;
  }), BACK);

M('dots', 'highlights', 'Dotted fill', (c) =>
  each(c, (L) => {
    const e = c.fs, out = [];
    [0.04, 0.34, 0.64, 0.94].forEach((t, r) => {
      for (let x = L.x - e * 0.02 + (r % 2 ? e * 0.12 : 0); x <= L.x2 + e * 0.04; x += e * 0.24) out.push(dotAt(c, x, L.top + L.h * t, 1.15, { o: 0.65 }));
    });
    return out;
  }), BACK);

M('waves', 'highlights', 'Wavy fill', (c) =>
  each(c, (L) => [0.08, 0.5, 0.92].map((t) => wave(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.top + L.h * t, c.fs * 0.07, c.fs * 0.3, false, { w: 0.7, o: 0.6 }))), BACK);

M('loopfill', 'highlights', 'Loopy fill', (c) =>
  each(c, (L) => S(coil(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.mid, c.fs * 0.26, c.fs * 0.5, c.fs * 0.3), { w: 0.7, o: 0.6 })), BACK);

M('sticky', 'highlights', 'Sticky note', (c) => {
  const b = grow(c, 1), e = c.fs, x1 = b.x - e * 0.4, x2 = b.x2 + e * 0.4, y1 = b.y - e * 0.34, y2 = b.y2 + e * 0.34, f = e * 0.36, deg = -1.5 + jit(c, 1);
  const r = (pts) => rot(sharp(pts), b.cx, b.cy, deg);
  return [fill(r([[x1, y1], [x2, y1], [x2, y2 - f], [x2 - f, y2], [x1, y2]]), 0.5), fill(r([[x2, y2 - f], [x2 - f, y2], [x2 - f, y2 - f]]), 0.3)];
}, { back: true, tint: true });

M('ribbon', 'highlights', 'Ribbon', (c) =>
  each(c, (L) => {
    const e = c.fs, x1 = L.x - e * 0.55, x2 = L.x2 + e * 0.55, y1 = L.mid - e * 0.62, y2 = L.mid + e * 0.62, n = e * 0.24;
    return fill(rot(sharp([[x1, y1], [x2, y1], [x2 - n, L.mid], [x2, y2], [x1, y2], [x1 + n, L.mid]]), (x1 + x2) / 2, L.mid, jit(c, 1)));
  }), TINT);

M('tagfill', 'highlights', 'Tag', (c) =>
  each(c, (L) => {
    const e = c.fs, x1 = L.x - e * 0.2, x2 = L.x2 + e * 0.28, y1 = L.mid - e * 0.62, y2 = L.mid + e * 0.62;
    return fill(sharp([[x1 - e * 0.44, L.mid], [x1, y1], [x2, y1], [x2, y2], [x1, y2]]));
  }), TINT);

M('torn', 'highlights', 'Torn paper', (c) =>
  each(c, (L) => {
    const e = c.fs, x1 = L.x - e * 0.22, x2 = L.x2 + e * 0.22, y1 = L.mid - e * 0.62, y2 = L.mid + e * 0.62, pts = [];
    const n = Math.max(3, Math.round((x2 - x1) / (e * 0.2)));
    for (let i = 0; i <= n; i++) pts.push([x1 + ((x2 - x1) * i) / n, y1 + (c.r() - 0.5) * e * 0.13, 'c']);
    for (let i = n; i >= 0; i--) pts.push([x1 + ((x2 - x1) * i) / n, y2 + (c.r() - 0.5) * e * 0.13, 'c']);
    return fill(pts);
  }), TINT);

M('edge', 'highlights', 'Bar and tint', (c) =>
  each(c, (L) => {
    const e = c.fs, x1 = L.x - e * 0.2;
    return [fill(sharp(rect(x1, L.mid - e * 0.62, L.x2 + e * 0.16, L.mid + e * 0.62)), 0.3), fill(sharp(rect(x1 - e * 0.12, L.mid - e * 0.62, x1, L.mid + e * 0.62)), 0.95)];
  }), TINT);

M('drybrush', 'highlights', 'Dry brush', (c) =>
  each(c, (L) => [0, 1, 2, 3, 4].map((i) => {
    const e = c.fs, y = L.mid - e * 0.44 + i * e * 0.22;
    return line(c, L.x - e * (0.02 + c.r() * 0.3), y + jit(c, e * 0.02), L.x2 + e * (0.02 + c.r() * 0.34), y + jit(c, e * 0.02), { abs: e * 0.23, thick: true, o: 0.5 }, 0.5);
  })), TINT);

M('starfill', 'highlights', 'Burst behind', (c) => fill(burstPts(c)), { back: true, tint: true });
M('cloudfill', 'highlights', 'Cloud behind', (c) => fill(cloudPts(c)), { back: true, tint: true });

/* ───────────────────────── Cross-outs ───────────────────────── */

M('zigzag-strike', 'strikes', 'Zigzag strike', (c) =>
  each(c, (L) => wave(c, L.x - c.fs * 0.06, L.x2 + c.fs * 0.06, L.mid, c.fs * 0.13, c.fs * 0.22, true)), LINES);

M('loop-strike', 'strikes', 'Looped strike', (c) =>
  each(c, (L) => S(coil(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.mid, c.fs * 0.17, c.fs * 0.2, c.fs * 0.42), { w: 0.9 })), LINES);

M('dashed-strike', 'strikes', 'Dashed strike', (c) => each(c, (L) => dashSeg(c, L.x - c.fs * 0.06, L.mid, L.x2 + c.fs * 0.06, L.mid, c.fs * 0.5)), LINES);

M('dotted-strike', 'strikes', 'Dotted strike', (c) => each(c, (L) => dotSeg(c, L.x, L.mid, L.x2, L.mid, c.fs * 0.26, 1.7)), LINES);

M('heavy-strike', 'strikes', 'Heavy strike', (c) => each(c, (L) => thickLine(c, L, L.mid, c.fs * 0.17, 0.92, 0.08)), LINES);

M('xxx', 'strikes', 'Typewriter x-out', (c) =>
  each(c, (L) => {
    const e = c.fs, n = Math.max(1, Math.round(L.w / (e * 0.5))), out = [];
    for (let i = 0; i < n; i++) out.push(...ex(c, L.x + (L.w * (i + 0.5)) / n, L.mid + jit(c, e * 0.03), e * 0.2));
    return out;
  }), LINES);

M('scribble-out', 'strikes', 'Scribbled out', (c) =>
  each(c, (L) => [S(coil(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.mid, c.fs * 0.24, c.fs * 0.44, c.fs * 0.3), { w: 0.85 })]), LINES);

M('hatch-out', 'strikes', 'Hatched out', (c) =>
  each(c, (L) => hatchLines(c, L, 1, 0.2).map((s) => Object.assign(s, { w: 0.85, o: 1 }))), LINES);

M('no', 'strikes', 'No sign', (c) => {
  const b = grow(c), e = c.fs, rx = b.w / 2 + e * 0.34, ry = b.h / 2 + e * 0.2, k = Math.SQRT1_2 * 0.96;
  return [ring(c, 1.08), line(c, b.cx - rx * k, b.cy - ry * k, b.cx + rx * k, b.cy + ry * k)];
});

M('void', 'strikes', 'Boxed and crossed', (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return [...boxLines(c, b, e * 0.1), line(c, b.x, b.y, b.x2, b.y2, { w: 0.85 }), line(c, b.x2, b.y, b.x, b.y2, { w: 0.85 })];
});

M('correct', 'strikes', 'Correction', (c) => {
  const e = c.fs, F = c.lines[0];
  const out = each(c, (L) => line(c, L.x - e * 0.08, L.mid + e * 0.03 + jit(c, e * 0.03), L.x2 + e * 0.08, L.mid - e * 0.03 + jit(c, e * 0.03)));
  out.push(label(c, c.o.note || 'fix', (F.x + F.x2) / 2, F.top - e * 0.14, 'middle', 'above'));
  return out;
}, { note: true, sample: 'fixed' });

M('zorro', 'strikes', 'Z strike', (c) => {
  const b = c.box, e = c.fs;
  return S([[b.x - e * 0.06, b.y + e * 0.06], [b.x2 + e * 0.06, b.y + e * 0.02 + jit(c, e * 0.03), 'c'], [b.x - e * 0.04, b.y2 - e * 0.04 + jit(c, e * 0.03), 'c'], [b.x2 + e * 0.1, b.y2 - e * 0.08]]);
});
