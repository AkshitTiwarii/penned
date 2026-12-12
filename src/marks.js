// The mark library. Every mark is a small function that receives the measured text
// and returns the strokes a pen would make, in drawing order.
//
// c.lines  one entry per line of text: { x, x2, w, top, bottom, base, mid, h }
// c.box    the box around all lines:   { x, y, x2, y2, w, h, cx, cy }
// c.fs     font size in px (written e below), c.pad padding, c.r seeded random, c.o options
import { line, wave, loop, roundRect, head, star, heart, S } from './draw.js';
import { TAU, clamp } from './util.js';

export const marks = {};
export const families = {
  lines: 'Underlines',
  highlights: 'Highlights',
  enclosures: 'Circles and boxes',
  brackets: 'Brackets and frames',
  strikes: 'Cross-outs',
  arrows: 'Arrows',
  notes: 'Notes and badges',
  margins: 'Margin marks',
  proof: 'Proofreading',
  accents: 'Accents',
  doodles: 'Doodles',
};

/** Register a mark. Use it to add your own. */
export function defineMark(name, def) {
  marks[name] = Object.assign({ family: 'accents', label: name, back: false, tint: false, fit: 'box' }, def);
  return marks[name];
}

const M = (name, family, label, draw, extra) => defineMark(name, Object.assign({ family, label, draw }, extra));
const each = (c, fn) => c.lines.flatMap((L, i) => fn(L, i) || []);
const jit = (c, a) => (c.r() - 0.5) * 2 * a * c.rough;
const grow = (c, k = 1) => {
  const b = c.box, p = c.pad * k;
  return { x: b.x - p, y: b.y - p, x2: b.x2 + p, y2: b.y2 + p, w: b.w + p * 2, h: b.h + p * 2, cx: b.cx, cy: b.cy };
};
const rot = (pts, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a);
  return pts.map((p) => {
    const q = [cx + (p[0] - cx) * cs - (p[1] - cy) * sn, cy + (p[0] - cx) * sn + (p[1] - cy) * cs];
    if (p[2]) q.push(p[2]);
    return q;
  });
};
const label = (c, text, x, y, anchor, va, size) => ({
  text: String(text), x, y, anchor, va,
  size: size || c.o.noteSize || clamp(13 + c.fs * 0.3, 16, 34),
  rot: -3 + c.r() * 2,
});

/* ───────────────────────── Underlines ───────────────────────── */

M('underline', 'lines', 'Underline', (c) =>
  each(c, (L) => line(c, L.x - c.fs * 0.04, L.base + c.fs * 0.17 + jit(c, c.fs * 0.02), L.x2 + c.fs * 0.04, L.base + c.fs * 0.15 + jit(c, c.fs * 0.02))),
  { fit: 'lines' });

M('double', 'lines', 'Double underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.14;
    return [
      line(c, L.x - e * 0.04, y + jit(c, e * 0.02), L.x2 + e * 0.05, y - e * 0.01),
      line(c, L.x2 + e * 0.02, y + e * 0.15, L.x + e * (0.05 + c.r() * 0.2), y + e * 0.16 + jit(c, e * 0.02)),
    ];
  }), { fit: 'lines' });

M('wavy', 'lines', 'Wavy underline', (c) =>
  each(c, (L) => wave(c, L.x - c.fs * 0.03, L.x2 + c.fs * 0.03, L.base + c.fs * 0.21, c.fs * 0.06, c.fs * 0.3, false)),
  { fit: 'lines' });

M('zigzag', 'lines', 'Zigzag underline', (c) =>
  each(c, (L) => wave(c, L.x - c.fs * 0.03, L.x2 + c.fs * 0.03, L.base + c.fs * 0.21, c.fs * 0.07, c.fs * 0.2, true)),
  { fit: 'lines' });

M('dashed', 'lines', 'Dashed underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.17, out = [];
    for (let x = L.x; x < L.x2 - e * 0.1; x += e * (0.62 + c.r() * 0.1)) {
      const x2 = Math.min(L.x2 + e * 0.04, x + e * (0.36 + c.r() * 0.08));
      out.push(S([[x, y + jit(c, e * 0.025)], [x2, y + jit(c, e * 0.025)]]));
    }
    return out;
  }), { fit: 'lines' });

M('dotted', 'lines', 'Dotted underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.19, out = [];
    for (let x = L.x + e * 0.05; x < L.x2; x += e * (0.3 + c.r() * 0.04)) {
      const yy = y + jit(c, e * 0.02);
      out.push(S([[x, yy], [x + e * 0.03, yy + e * 0.01]], { w: 1.7, dot: true }));
    }
    return out;
  }), { fit: 'lines' });

M('swoosh', 'lines', 'Swoosh', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.13, w = L.w;
    return S([
      [L.x - e * 0.05, y + e * 0.03], [L.x + w * 0.5, y - e * 0.01 + jit(c, e * 0.02)], [L.x2 + e * 0.1, y - e * 0.03, 'c'],
      [L.x + w * 0.52, y + e * 0.12], [L.x + w * (0.1 + c.r() * 0.08), y + e * 0.2, 'c'],
      [L.x + w * 0.5, y + e * 0.26], [L.x + w * (0.8 + c.r() * 0.08), y + e * 0.27],
    ]);
  }), { fit: 'lines' });

M('loop', 'lines', 'Loop underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.16, r = e * 0.3;
    const cx = L.x + L.w * (0.62 + c.r() * 0.12);
    if (L.w < e * 1.6) return line(c, L.x, y, L.x2, y);
    return S([
      [L.x - e * 0.04, y + jit(c, e * 0.02)], [cx - r * 2.4, y + e * 0.01], [cx - r * 0.2, y + r * 0.05],
      [cx + r * 1.1, y + r * 0.85], [cx + r * 0.15, y + r * 1.7], [cx - r * 0.9, y + r * 0.9],
      [cx + r * 0.1, y - r * 0.02], [cx + r * 2.2, y + e * 0.02], [L.x2 + e * 0.05, y - e * 0.01 + jit(c, e * 0.02)],
    ]);
  }), { fit: 'lines' });

M('scribble', 'lines', 'Scribbled underline', (c) =>
  each(c, (L) => {
    const e = c.fs, y = L.base + e * 0.12, pts = [];
    const passes = 4;
    for (let i = 0; i <= passes; i++) {
      const left = i % 2 === 0;
      const inset = L.w * (i === 0 || i === passes ? 0 : 0.02 + c.r() * 0.08);
      pts.push([left ? L.x + inset : L.x2 - inset, y + i * e * 0.055 + jit(c, e * 0.015)]);
    }
    return S(pts);
  }), { fit: 'lines' });

M('arrowline', 'lines', 'Arrow underline', (c) =>
  each(c, (L, i) => {
    const e = c.fs, y = L.base + e * 0.19;
    const l = line(c, L.x - e * 0.04, y + jit(c, e * 0.02), L.x2 + e * 0.3, y - e * 0.02);
    return i === c.lines.length - 1 ? [l, ...head(c, L.x2 + e * 0.3, y - e * 0.02, -0.03, e * 0.28)] : l;
  }), { fit: 'lines' });

M('overline', 'lines', 'Overline', (c) =>
  each(c, (L) => line(c, L.x - c.fs * 0.04, L.top - c.fs * 0.08 + jit(c, c.fs * 0.02), L.x2 + c.fs * 0.04, L.top - c.fs * 0.1)),
  { fit: 'lines' });

const braceH = (c, flip) => {
  const e = c.fs, b = c.box, d = e * 0.17 * flip;
  const y = flip > 0 ? b.y2 + e * 0.06 : b.y - e * 0.06;
  const x1 = b.x - e * 0.02, x2 = b.x2 + e * 0.02, cx = b.cx + jit(c, e * 0.1);
  const out = [S([
    [x1, y], [x1 + e * 0.1, y + d * 0.85], [x1 + e * 0.5, y + d], [cx - e * 0.3, y + d], [cx - e * 0.08, y + d * 1.3],
    [cx, y + d * 2.1, 'c'], [cx + e * 0.08, y + d * 1.3], [cx + e * 0.3, y + d], [x2 - e * 0.5, y + d], [x2 - e * 0.1, y + d * 0.85], [x2, y],
  ])];
  if (c.o.note) out.push(label(c, c.o.note, cx, y + d * 2.1 + (flip > 0 ? e * 0.15 : -e * 0.15), 'middle', flip > 0 ? 'below' : 'above'));
  return out;
};
M('underbrace', 'brackets', 'Brace below', (c) => braceH(c, 1), { note: true });
M('overbrace', 'brackets', 'Brace above', (c) => braceH(c, -1), { note: true });

M('sideline', 'margins', 'Margin line', (c) => {
  const e = c.fs, b = c.box, right = c.o.side === 'right';
  const x = right ? b.x2 + e * 0.55 : b.x - e * 0.55;
  return line(c, x + jit(c, e * 0.03), b.y - e * 0.05, x + jit(c, e * 0.03), b.y2 + e * 0.05);
});

/* ───────────────────────── Highlights ───────────────────────── */

M('highlight', 'highlights', 'Highlight', (c) =>
  each(c, (L) => {
    const e = c.fs;
    return line(c, L.x - e * 0.14, L.mid + e * 0.02 + jit(c, e * 0.03), L.x2 + e * 0.14, L.mid - e * 0.01 + jit(c, e * 0.03),
      { abs: e * 1.02, thick: true }, 0.5);
  }), { fit: 'lines', back: true, tint: true });

M('half', 'highlights', 'Low highlight', (c) =>
  each(c, (L) => {
    const e = c.fs;
    return line(c, L.x - e * 0.08, L.base - e * 0.07 + jit(c, e * 0.02), L.x2 + e * 0.08, L.base - e * 0.09 + jit(c, e * 0.02),
      { abs: e * 0.44, thick: true }, 0.5);
  }), { fit: 'lines', back: true, tint: true });

const hatchLines = (c, L, dir, gap) => {
  const e = c.fs, out = [], slant = e * 0.42 * dir;
  for (let x = L.x - Math.max(0, slant) + e * 0.05; x < L.x2 - Math.min(0, slant); x += e * (gap + c.r() * 0.04)) {
    const xa = clamp(x, L.x - e * 0.08, L.x2 + e * 0.08), xb = clamp(x + slant, L.x - e * 0.08, L.x2 + e * 0.08);
    const ya = L.bottom + e * 0.02 - ((xa - x) / (slant || 1)) * (L.bottom - L.top), yb = L.top - e * 0.02 + ((x + slant - xb) / (slant || 1)) * (L.bottom - L.top);
    out.push(S([[xa + jit(c, e * 0.02), ya], [xb + jit(c, e * 0.02), yb]], { w: 0.7, o: 0.6 }));
  }
  return out;
};
M('hatch', 'highlights', 'Hatching', (c) => each(c, (L) => hatchLines(c, L, 1, 0.24)), { fit: 'lines', back: true });
M('crosshatch', 'highlights', 'Cross hatching', (c) =>
  each(c, (L) => [...hatchLines(c, L, 1, 0.3), ...hatchLines(c, L, -1, 0.3)]), { fit: 'lines', back: true });

M('shade', 'highlights', 'Scribble fill', (c) =>
  each(c, (L) => {
    const e = c.fs, pts = [];
    const n = Math.max(3, Math.round(L.w / (e * 0.17)));
    for (let i = 0; i <= n; i++) {
      const up = i % 2;
      pts.push([L.x - e * 0.06 + ((L.w + e * 0.12) * i) / n + (up ? e * 0.12 : 0), (up ? L.top + e * 0.04 : L.bottom - e * 0.02) + jit(c, e * 0.05)]);
    }
    return S(pts, { w: 0.75, o: 0.6 });
  }), { fit: 'lines', back: true });

M('tape', 'highlights', 'Tape', (c) =>
  each(c, (L) => {
    const e = c.fs, x1 = L.x - e * 0.28, x2 = L.x2 + e * 0.28, y1 = L.mid - e * 0.58, y2 = L.mid + e * 0.6;
    const teeth = 5, pts = [[x1, y1, 'c'], [x2, y1, 'c']];
    for (let i = 1; i < teeth * 2; i++) pts.push([x2 + (i % 2 ? -e * 0.09 : 0), y1 + ((y2 - y1) * i) / (teeth * 2), 'c']);
    pts.push([x2, y2, 'c'], [x1, y2, 'c']);
    for (let i = teeth * 2 - 1; i > 0; i--) pts.push([x1 + (i % 2 ? e * 0.09 : 0), y1 + ((y2 - y1) * i) / (teeth * 2), 'c']);
    return S(rot(pts, (x1 + x2) / 2, L.mid, jit(c, 1.1)), { fill: true, closed: true, o: 0.55 });
  }), { fit: 'lines', back: true, tint: true });

M('blob', 'highlights', 'Blob', (c) =>
  each(c, (L) => {
    const e = c.fs, cx = (L.x + L.x2) / 2, rx = L.w / 2 + e * 0.32, ry = e * 0.66, pts = [];
    for (let i = 0; i < 14; i++) {
      const a = (TAU * i) / 14, cs = Math.cos(a), sn = Math.sin(a);
      pts.push([cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.55) * rx * (0.96 + c.r() * 0.08), L.mid + Math.sign(sn) * Math.pow(Math.abs(sn), 0.7) * ry * (0.9 + c.r() * 0.2)]);
    }
    return S(pts, { fill: true, closed: true, o: 0.5 });
  }), { fit: 'lines', back: true, tint: true });

/* ───────────────────────── Circles and boxes ───────────────────────── */

const ring = (c, turns) => {
  const b = grow(c), e = c.fs;
  return loop(c, b.cx, b.cy, b.w / 2 + e * 0.34, b.h / 2 + e * 0.2, turns);
};
M('circle', 'enclosures', 'Circle', (c) => ring(c, 1.1 + c.r() * 0.05));
M('rings', 'enclosures', 'Double circle', (c) => ring(c, 2.08 + c.r() * 0.05));

const boxLines = (c, b, over) => [
  line(c, b.x - over * c.r(), b.y + jit(c, c.fs * 0.02), b.x2 + over * c.r(), b.y + jit(c, c.fs * 0.02)),
  line(c, b.x2 + jit(c, c.fs * 0.02), b.y - over * c.r(), b.x2 + jit(c, c.fs * 0.02), b.y2 + over * c.r()),
  line(c, b.x2 + over * c.r(), b.y2 + jit(c, c.fs * 0.02), b.x - over * c.r(), b.y2 + jit(c, c.fs * 0.02)),
  line(c, b.x + jit(c, c.fs * 0.02), b.y2 + over * c.r(), b.x + jit(c, c.fs * 0.02), b.y - over * c.r()),
];
M('box', 'enclosures', 'Box', (c) => boxLines(c, grow(c, 1.2), c.fs * 0.14));

M('round', 'enclosures', 'Rounded box', (c) => {
  const b = grow(c, 1.3), e = c.fs;
  const pts = roundRect(b.x - e * 0.12, b.y, b.w + e * 0.24, b.h, Math.min(b.h / 2, e * 0.7)).map((p) => [p[0] + jit(c, e * 0.025), p[1] + jit(c, e * 0.025)]);
  pts.push([pts[0][0] + e * 0.3, pts[0][1] + e * 0.03]);
  return S(pts);
});

const cloudPts = (c) => {
  const b = grow(c, 1.4), e = c.fs;
  const base = roundRect(b.x - e * 0.2, b.y - e * 0.05, b.w + e * 0.4, b.h + e * 0.1, Math.min(b.h / 2, e * 0.8), 2);
  const per = [];
  for (let i = 0; i < base.length; i++) {
    const a = base[i], n = base[(i + 1) % base.length];
    const d = Math.hypot(n[0] - a[0], n[1] - a[1]), k = Math.max(1, Math.round(d / (e * 0.62)));
    for (let j = 0; j < k; j++) per.push([a[0] + ((n[0] - a[0]) * j) / k, a[1] + ((n[1] - a[1]) * j) / k]);
  }
  const pts = [];
  per.forEach((p, i) => {
    const n = per[(i + 1) % per.length], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1;
    const bump = Math.min(l * 0.42, e * 0.3) * (0.85 + c.r() * 0.3);
    pts.push([p[0], p[1], 'c'], [(p[0] + n[0]) / 2 + (dy / l) * bump, (p[1] + n[1]) / 2 - (dx / l) * bump]);
  });
  return pts;
};
M('cloud', 'enclosures', 'Cloud', (c) => S(cloudPts(c), { closed: true }));

const burstPts = (c) => {
  const b = grow(c), e = c.fs, rx = b.w / 2 + e * 0.6, ry = b.h / 2 + e * 0.5;
  const n = clamp(Math.round((b.w + b.h) / (e * 0.62)), 10, 30), pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (TAU * i) / (n * 2) - Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a);
    const k = i % 2 ? 0.86 + c.r() * 0.03 : 1.06 + c.r() * 0.08;
    const add = i % 2 ? 0 : e * 0.12;
    pts.push([b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.62) * (rx * k + add), b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.62) * (ry * k + add), 'c']);
  }
  return pts;
};
M('burst', 'enclosures', 'Starburst', (c) => S(burstPts(c), { closed: true }));

const sideSet = (c, all, dflt) => {
  const s = c.o.side;
  if (!s) return dflt;
  if (s === 'both') return dflt;
  if (s === 'all') return all;
  return String(s).split(/[\s,+-]+/).filter((x) => all.includes(x));
};
M('bracket', 'brackets', 'Brackets', (c) => {
  const b = grow(c, 1.2), e = c.fs, t = e * 0.24, out = [];
  const sides = sideSet(c, ['left', 'right', 'top', 'bottom'], ['left', 'right']);
  const u = e * 0.05;
  if (sides.includes('left')) out.push(S([[b.x + t, b.y - u + jit(c, u)], [b.x - u, b.y - u, 'c'], [b.x - u + jit(c, u), b.y2 + u, 'c'], [b.x + t, b.y2 + u + jit(c, u)]]));
  if (sides.includes('right')) out.push(S([[b.x2 - t, b.y - u + jit(c, u)], [b.x2 + u, b.y - u, 'c'], [b.x2 + u + jit(c, u), b.y2 + u, 'c'], [b.x2 - t, b.y2 + u + jit(c, u)]]));
  if (sides.includes('top')) out.push(S([[b.x - u, b.y + t], [b.x - u, b.y - u, 'c'], [b.x2 + u, b.y - u + jit(c, u), 'c'], [b.x2 + u, b.y + t]]));
  if (sides.includes('bottom')) out.push(S([[b.x - u, b.y2 - t], [b.x - u, b.y2 + u, 'c'], [b.x2 + u, b.y2 + u + jit(c, u), 'c'], [b.x2 + u, b.y2 - t]]));
  return out;
});

M('brace', 'brackets', 'Curly braces', (c) => {
  const b = grow(c, 1.2), e = c.fs, out = [];
  const one = (x, s) => S([
    [x + s * e * 0.26, b.y - e * 0.06], [x + s * e * 0.07, b.y + e * 0.06], [x + s * e * 0.06, b.cy - e * 0.2],
    [x - s * e * 0.14, b.cy + jit(c, e * 0.03), 'c'], [x + s * e * 0.06, b.cy + e * 0.2], [x + s * e * 0.07, b.y2 - e * 0.06], [x + s * e * 0.26, b.y2 + e * 0.06],
  ]);
  const sides = sideSet(c, ['left', 'right'], ['left', 'right']);
  if (sides.includes('left')) out.push(one(b.x - e * 0.12, 1));
  if (sides.includes('right')) out.push(one(b.x2 + e * 0.12, -1));
  return out;
});

M('parens', 'brackets', 'Parentheses', (c) => {
  const b = grow(c, 1.2), e = c.fs, out = [];
  const one = (x, s) => S([[x + s * e * 0.2, b.y - e * 0.1], [x - s * e * 0.1 + jit(c, e * 0.03), b.cy], [x + s * e * 0.2, b.y2 + e * 0.1]]);
  const sides = sideSet(c, ['left', 'right'], ['left', 'right']);
  if (sides.includes('left')) out.push(one(b.x - e * 0.1, 1));
  if (sides.includes('right')) out.push(one(b.x2 + e * 0.1, -1));
  return out;
});

M('corners', 'brackets', 'Corner marks', (c) => {
  const b = grow(c, 1.6), e = c.fs, a = Math.min(e * 0.42, b.w * 0.3, b.h * 0.42);
  const L = (x, y, sx, sy) => S([[x + sx * a, y + jit(c, e * 0.02)], [x, y, 'c'], [x + jit(c, e * 0.02), y + sy * a]]);
  return [L(b.x, b.y, 1, 1), L(b.x2, b.y, -1, 1), L(b.x2, b.y2, -1, -1), L(b.x, b.y2, 1, -1)];
});

M('lasso', 'enclosures', 'Lasso', (c) => {
  const s = ring(c, 1.02), e = c.fs, p = s.pts, last = p[p.length - 1];
  p.push([last[0] + e * 0.55, last[1] - e * 0.12], [last[0] + e * 1.0, last[1] - e * 0.5], [last[0] + e * 1.15, last[1] - e * 0.95 + jit(c, e * 0.05)]);
  return s;
});

M('bubble', 'enclosures', 'Speech bubble', (c) => {
  const b = grow(c, 1.5), e = c.fs;
  const x = b.x - e * 0.16, w = b.w + e * 0.32, rad = Math.min(b.h / 2, e * 0.6);
  const base = roundRect(x, b.y, w, b.h, rad);
  const tx = x + Math.min(e * 1.5, w * 0.34) + rad * 0.3, pts = [];
  let done = false;
  base.forEach((p) => {
    const q = [p[0] + jit(c, e * 0.02), p[1] + jit(c, e * 0.02)];
    if (!done && Math.abs(p[1] - b.y2) < 0.01 && p[0] < tx) {
      pts.push([tx + e * 0.42, b.y2, 'c'], [tx - e * 0.2, b.y2 + e * 0.62, 'c'], [tx - e * 0.08, b.y2, 'c']);
      done = true;
    }
    pts.push(q);
  });
  return S(pts, { closed: true });
});

M('stamp', 'enclosures', 'Stamp', (c) => {
  const b = grow(c, 1.6), e = c.fs, deg = -3 + jit(c, 1);
  const rr = (g) => rot(roundRect(b.x - e * 0.2 - g, b.y - g, b.w + e * 0.4 + g * 2, b.h + g * 2, e * 0.22 + g, 2), b.cx, b.cy, deg);
  return [S(rr(e * 0.17), { closed: true, w: 1.5 }), S(rr(0), { closed: true, w: 0.7 })];
});

M('quotes', 'brackets', 'Quote marks', (c) => {
  const b = c.box, e = c.fs, out = [];
  const tick = (x, y, s) => S([[x + s * e * 0.13, y - e * 0.02], [x + s * e * 0.03, y + e * 0.14], [x + jit(c, e * 0.02), y + e * 0.33]], { w: 1.5 });
  const first = c.lines[0], last = c.lines[c.lines.length - 1];
  out.push(tick(first.x - e * 0.62, first.top, 1), tick(first.x - e * 0.36, first.top, 1));
  out.push(tick(last.x2 + e * 0.2, last.top, 1), tick(last.x2 + e * 0.46, last.top, 1));
  return out;
});

M('shadow', 'enclosures', 'Shadow box', (c) => {
  const b = grow(c, 1.3), e = c.fs, out = boxLines(c, b, e * 0.06), d = e * 0.24;
  for (let x = b.x + d * 0.6; x < b.x2 + d * 0.5; x += e * 0.2) out.push(S([[x + jit(c, e * 0.02), b.y2 + e * 0.04], [Math.min(x + d, b.x2 + d), b.y2 + Math.min(d, b.x2 + d - x)]], { w: 0.7 }));
  for (let y = b.y + d * 0.6; y < b.y2; y += e * 0.2) out.push(S([[b.x2 + e * 0.04, y + jit(c, e * 0.02)], [b.x2 + d, y + d]], { w: 0.7 }));
  return out;
});

M('stitch', 'enclosures', 'Dashed box', (c) => {
  const b = grow(c, 1.3), e = c.fs, out = [];
  const run = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / (e * 0.6)));
    for (let i = 0; i < n; i++) {
      const a = (i + 0.2) / n, z = (i + 0.8) / n;
      out.push(S([[x1 + (x2 - x1) * a + jit(c, e * 0.015), y1 + (y2 - y1) * a + jit(c, e * 0.015)], [x1 + (x2 - x1) * z + jit(c, e * 0.015), y1 + (y2 - y1) * z + jit(c, e * 0.015)]]));
    }
  };
  run(b.x, b.y, b.x2, b.y); run(b.x2, b.y, b.x2, b.y2); run(b.x2, b.y2, b.x, b.y2); run(b.x, b.y2, b.x, b.y);
  return out;
});

/* ───────────────────────── Cross-outs ───────────────────────── */

M('strike', 'strikes', 'Strike through', (c) =>
  each(c, (L) => line(c, L.x - c.fs * 0.08, L.mid + c.fs * 0.03 + jit(c, c.fs * 0.03), L.x2 + c.fs * 0.08, L.mid - c.fs * 0.03 + jit(c, c.fs * 0.03))),
  { fit: 'lines' });

M('double-strike', 'strikes', 'Double strike', (c) =>
  each(c, (L) => {
    const e = c.fs;
    return [
      line(c, L.x - e * 0.08, L.mid - e * 0.06, L.x2 + e * 0.08, L.mid - e * 0.1 + jit(c, e * 0.02)),
      line(c, L.x2 + e * 0.06, L.mid + e * 0.07, L.x - e * 0.06, L.mid + e * 0.1 + jit(c, e * 0.02)),
    ];
  }), { fit: 'lines' });

M('wavy-strike', 'strikes', 'Wavy strike', (c) =>
  each(c, (L) => wave(c, L.x - c.fs * 0.06, L.x2 + c.fs * 0.06, L.mid, c.fs * 0.07, c.fs * 0.3, false)), { fit: 'lines' });

M('cross', 'strikes', 'Crossed off', (c) =>
  each(c, (L) => {
    const e = c.fs;
    return [
      line(c, L.x - e * 0.06, L.top + e * 0.06 + jit(c, e * 0.04), L.x2 + e * 0.06, L.bottom - e * 0.1 + jit(c, e * 0.04)),
      line(c, L.x2 + e * 0.06, L.top + e * 0.06 + jit(c, e * 0.04), L.x - e * 0.06, L.bottom - e * 0.1 + jit(c, e * 0.04)),
    ];
  }), { fit: 'lines' });

M('scratch', 'strikes', 'Scratched out', (c) =>
  each(c, (L) => {
    const e = c.fs;
    const a = wave(c, L.x - e * 0.05, L.x2 + e * 0.05, L.mid, e * 0.3, e * 0.26, false);
    const b = wave(c, L.x2 + e * 0.02, L.x - e * 0.02, L.mid + e * 0.02, e * 0.24, e * 0.33, false);
    return S([...a.pts, ...b.pts], { w: 0.85 });
  }), { fit: 'lines' });

M('slash', 'strikes', 'Slash', (c) =>
  each(c, (L) => line(c, L.x - c.fs * 0.05, L.bottom - c.fs * 0.02, L.x2 + c.fs * 0.05, L.top + c.fs * 0.04 + jit(c, c.fs * 0.04))),
  { fit: 'lines' });

M('redact', 'strikes', 'Blackout', (c) =>
  each(c, (L) => {
    const e = c.fs;
    return [
      line(c, L.x - e * 0.1, L.mid - e * 0.14, L.x2 + e * 0.1, L.mid - e * 0.16 + jit(c, e * 0.03), { abs: e * 0.72, thick: true, o: 1 }, 0.4),
      line(c, L.x2 + e * 0.08, L.mid + e * 0.2, L.x - e * 0.08, L.mid + e * 0.18 + jit(c, e * 0.03), { abs: e * 0.72, thick: true, o: 1 }, 0.4),
    ];
  }), { fit: 'lines' });

/* ───────────────────────── Arrows and notes ───────────────────────── */

const DIRS = {
  right: [1, 0], left: [-1, 0], top: [0, -1], bottom: [0, 1],
  'top-right': [0.74, -0.67], 'top-left': [-0.74, -0.67], 'bottom-right': [0.74, 0.67], 'bottom-left': [-0.74, 0.67],
};
const aim = (c, lenK, perpK) => {
  const e = c.fs, b = c.box, [dx, dy] = DIRS[c.o.side] || DIRS.right;
  const gap = e * 0.3 + c.pad;
  const tx = b.cx + dx * (b.w / 2 + gap), ty = b.cy + dy * (b.h / 2 + gap);
  const sgn = dx > 0 || (dx === 0 && dy > 0) ? -1 : 1;
  const px = -dy * sgn, py = dx * sgn;
  const len = e * (c.o.length || lenK);
  const sx = tx + dx * len + px * len * perpK, sy = ty + dy * len + py * len * perpK;
  return { e, dx, dy, px, py, tx, ty, sx, sy, len };
};
const noteAt = (c, a) => {
  if (!c.o.note) return [];
  const anchor = a.dx > 0.3 ? 'start' : a.dx < -0.3 ? 'end' : 'middle';
  const va = anchor !== 'middle' ? 'center' : a.dy < 0 ? 'above' : 'below';
  const g = a.e * 0.24;
  return [label(c, c.o.note, a.sx + a.dx * g, a.sy + (va === 'above' ? -g : va === 'below' ? g : 0), anchor, va)];
};
const arrow = (c, lenK, perpK, bulge) => {
  const a = aim(c, lenK, perpK);
  const mx = (a.sx + a.tx) / 2 - a.px * a.len * bulge, my = (a.sy + a.ty) / 2 - a.py * a.len * bulge;
  const ang = Math.atan2(a.ty - my, a.tx - mx);
  return [S([[a.sx, a.sy], [mx + jit(c, a.e * 0.04), my + jit(c, a.e * 0.04)], [a.tx, a.ty]]), ...head(c, a.tx, a.ty, ang, a.e * 0.34), ...noteAt(c, a)];
};
M('arrow', 'arrows', 'Arrow', (c) => arrow(c, 1.9, 0.42, 0.17), { note: true, side: true });
M('swoop', 'arrows', 'Swooping arrow', (c) => arrow(c, 1.7, 1.0, 0.42), { note: true, side: true });

M('pointer', 'arrows', 'Straight arrow', (c) => {
  const a = aim(c, 1.8, 0);
  return [line(c, a.sx, a.sy, a.tx, a.ty), ...head(c, a.tx, a.ty, Math.atan2(a.ty - a.sy, a.tx - a.sx), a.e * 0.32), ...noteAt(c, a)];
}, { note: true, side: true });

M('curl', 'arrows', 'Loop arrow', (c) => {
  const a = aim(c, 2.7, 0.2), e = a.e, r = e * 0.42;
  const ux = (a.tx - a.sx) / a.len, uy = (a.ty - a.sy) / a.len, nl = Math.hypot(ux, uy) || 1;
  const x = ux / nl, y = uy / nl, nx = -y, ny = x;
  const cx = a.sx + (a.tx - a.sx) * 0.48, cy = a.sy + (a.ty - a.sy) * 0.48;
  const P = (along, side) => [cx + x * along * r + nx * side * r, cy + y * along * r + ny * side * r];
  const pts = [[a.sx, a.sy], P(-1.6, 0.1), P(0.2, 0.1), P(1.0, -0.9), P(0.1, -1.8), P(-0.8, -0.9), P(0.3, 0.05), P(1.9, 0.15), [a.tx, a.ty]];
  const pv = pts[pts.length - 2];
  return [S(pts), ...head(c, a.tx, a.ty, Math.atan2(a.ty - pv[1], a.tx - pv[0]), e * 0.34), ...noteAt(c, a)];
}, { note: true, side: true });

M('note', 'notes', 'Note', (c) => {
  const o = c.o.note ? c.o : Object.assign({}, c.o, { note: 'Note' });
  const cc = Object.assign({}, c, { o });
  const a = aim(cc, 1.15, 0.3);
  return [line(c, a.sx - a.dx * a.e * 0.05, a.sy, a.tx + a.dx * a.e * 0.1, a.ty), ...noteAt(cc, a)];
}, { note: true, side: true });

M('caret', 'proof', 'Insert caret', (c) => {
  const e = c.fs, L = c.lines[c.lines.length - 1], x = L.x2 + e * 0.14;
  const out = [S([[x - e * 0.2, L.base + e * 0.3], [x + jit(c, e * 0.02), L.base - e * 0.04, 'c'], [x + e * 0.2, L.base + e * 0.3]])];
  if (c.o.note) out.push(label(c, c.o.note, x, L.top - e * 0.12, 'middle', 'above'));
  return out;
}, { note: true });

M('badge', 'notes', 'Number badge', (c) => {
  const e = c.fs, b = c.box, right = c.o.side === 'right';
  const cx = right ? b.x2 + e * 0.95 : b.x - e * 0.95, cy = c.lines[0].mid;
  return [loop(c, cx, cy, e * 0.55, e * 0.55, 1.1, null, 2), Object.assign(label(c, c.o.note || '1', cx, cy, 'middle', 'center', e * 0.8), { rot: 0 })];
}, { note: true, sample: '1' });

const beside = (c, w) => {
  const e = c.fs, b = c.box, right = c.o.side === 'right';
  return { e, x: right ? b.x2 + e * 0.3 : b.x - e * 0.3 - w * e, y: c.lines[0].mid };
};
M('check', 'notes', 'Check mark', (c) => {
  const { e, x, y } = beside(c, 0.8);
  return S([[x, y + e * 0.02], [x + e * 0.27 + jit(c, e * 0.02), y + e * 0.32, 'c'], [x + e * 0.8, y - e * 0.46 + jit(c, e * 0.04)]], { w: 1.25 });
});
M('xmark', 'notes', 'X mark', (c) => {
  const { e, x, y } = beside(c, 0.6), s = e * 0.6;
  return [line(c, x, y - s / 2, x + s, y + s / 2, { w: 1.25 }), line(c, x + s, y - s / 2 + jit(c, e * 0.03), x, y + s / 2, { w: 1.25 })];
});
const cornerPos = (c, k = 1) => {
  const e = c.fs, b = c.box, left = /left/.test(c.o.side || '');
  return { e, x: left ? b.x - e * 0.3 * k : b.x2 + e * 0.3 * k, y: b.y - e * 0.02, s: left ? -1 : 1 };
};
M('asterisk', 'notes', 'Asterisk', (c) => {
  const { e, x, y } = cornerPos(c), r = e * 0.24, out = [];
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (Math.PI * i) / 3 + jit(c, 0.08);
    out.push(S([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x - Math.cos(a) * r, y - Math.sin(a) * r]]));
  }
  return out;
});
M('question', 'notes', 'Question mark', (c) => {
  const e = c.fs, b = c.box, L = c.lines[c.lines.length - 1], x = L.x2 + e * 0.5;
  return [
    S([[x - e * 0.2, L.top + e * 0.2], [x - e * 0.05, L.top + e * 0.02], [x + e * 0.19, L.top + e * 0.13], [x + e * 0.13, L.top + e * 0.36], [x, L.top + e * 0.5], [x + jit(c, e * 0.02), L.base - e * 0.26]], { w: 1.2 }),
    S([[x, L.base - e * 0.04], [x + e * 0.02, L.base - e * 0.02]], { w: 1.8, dot: true }),
  ];
});
M('exclaim', 'notes', 'Exclamation marks', (c) => {
  const e = c.fs, L = c.lines[c.lines.length - 1], out = [];
  for (let i = 0; i < 2; i++) {
    const x = L.x2 + e * (0.36 + i * 0.3), lean = e * (0.05 + i * 0.07);
    out.push(S([[x + lean, L.top + e * 0.02], [x + lean * 0.35 + jit(c, e * 0.02), L.base - e * 0.26]], { w: 1.3 }));
    out.push(S([[x, L.base - e * 0.04], [x + e * 0.02, L.base - e * 0.02]], { w: 1.9, dot: true }));
  }
  return out;
});

/* ───────────────────────── Accents ───────────────────────── */

const spokes = (c, a0, a1, n, gapK) => {
  const b = grow(c), e = c.fs, out = [];
  const rx = b.w / 2 + e * gapK, ry = b.h / 2 + e * gapK * 0.85;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - (a1 - a0 >= TAU - 0.01 ? 0 : 1)) + jit(c, 0.03);
    const cs = Math.cos(a), sn = Math.sin(a);
    const x = b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.6) * rx, y = b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.6) * ry;
    const len = e * (i % 2 ? 0.3 : 0.46) * (0.9 + c.r() * 0.2);
    out.push(S([[x, y], [x + cs * len, y + sn * len]]));
  }
  return out;
};
M('rays', 'accents', 'Rays', (c) => spokes(c, Math.PI * 1.12, Math.PI * 1.88, clamp(Math.round(c.box.w / (c.fs * 0.8)), 5, 13), 0.3));
M('pop', 'accents', 'Pop lines', (c) => spokes(c, 0, TAU, clamp(Math.round((c.box.w + c.box.h) / (c.fs * 0.55)), 10, 26), 0.36));

M('accent', 'accents', 'Accent', (c) => {
  const e = c.fs, b = c.box, out = [];
  const sides = /both/.test(c.o.side || '') ? [1, -1] : [/left/.test(c.o.side || '') ? -1 : 1];
  sides.forEach((s) => {
    const ox = s > 0 ? b.x2 + e * 0.02 : b.x - e * 0.02, oy = b.y + e * 0.1;
    [[-80, 0.4], [-47, 0.56], [-14, 0.4]].forEach(([deg, len]) => {
      const a = ((deg + jit(c, 4)) * Math.PI) / 180, cs = Math.cos(a) * s, sn = Math.sin(a);
      out.push(S([[ox + cs * e * 0.2, oy + sn * e * 0.2], [ox + cs * e * (0.2 + len), oy + sn * e * (0.2 + len)]], { w: 1.1 }));
    });
  });
  return out;
}, { side: true });

const around = (c) => {
  const b = c.box, e = c.fs;
  return [
    [b.x2 + e * 0.42, b.y - e * 0.08, 1], [b.x - e * 0.4, b.y2 + e * 0.02, 0.66], [b.x2 + e * 0.95, b.y + e * 0.55, 0.45],
  ];
};
M('sparkle', 'accents', 'Sparkles', (c) =>
  around(c).map(([x, y, k]) => S(star(x, y, c.fs * 0.36 * k, 4, 0.28, -Math.PI / 2 + jit(c, 0.12)).map((p, i) => (i % 2 ? [p[0], p[1]] : p)), { closed: true })));
M('stars', 'doodles', 'Stars', (c) =>
  around(c).map(([x, y, k]) => S(star(x, y, c.fs * 0.3 * k, 5, 0.46, -Math.PI / 2 + jit(c, 0.25)), { closed: true })));
M('star', 'doodles', 'Star', (c) => {
  const { e, x, y } = cornerPos(c, 1.4);
  return S(star(x, y - e * 0.05, e * 0.36, 5, 0.46, -Math.PI / 2 + jit(c, 0.2)), { closed: true });
}, { side: true });
M('heart', 'doodles', 'Heart', (c) => {
  const { e, x, y } = cornerPos(c, 1.4);
  return S(rot(heart(x, y, e * 0.34), x, y, 12 + jit(c, 5)), { closed: true });
}, { side: true });
M('hearts', 'doodles', 'Hearts', (c) => {
  const e = c.fs, b = c.box;
  return [[0.35, 0.1, 0.3, 10], [0.85, -0.42, 0.22, -12], [0.5, -0.86, 0.15, 14]].map(([dx, dy, k, deg]) => {
    const x = b.x2 + e * dx, y = b.y + e * dy;
    return S(rot(heart(x, y, e * k), x, y, deg + jit(c, 5)), { closed: true });
  });
});
M('crown', 'doodles', 'Crown', (c) => {
  const e = c.fs, b = c.box, left = !/right/.test(c.o.side || '');
  const ox = left ? b.x - e * 0.6 : b.x2 - e * 0.2, oy = b.y - e * 0.04, s = e * 0.8;
  const pts = [[0, 0, 'c'], [-0.1, -0.52, 'c'], [0.22, -0.26, 'c'], [0.5, -0.66, 'c'], [0.78, -0.26, 'c'], [1.1, -0.52, 'c'], [1, 0, 'c']].map(([x, y, k]) => [ox + x * s, oy + y * s, k]);
  return S(rot(pts, ox + s * 0.5, oy, left ? -16 : 16), { closed: true });
}, { side: true });
M('speed', 'accents', 'Speed lines', (c) => {
  const e = c.fs, b = c.box, right = c.o.side === 'right', out = [];
  [[0.2, 0.8], [0.52, 1.25], [0.82, 0.6]].forEach(([t, len]) => {
    const y = b.y + b.h * t + jit(c, e * 0.03);
    const x = right ? b.x2 + e * 0.3 : b.x - e * 0.3, d = right ? 1 : -1;
    out.push(line(c, x + d * len * e, y, x, y));
  });
  return out;
}, { side: true });
M('confetti', 'accents', 'Confetti', (c) => {
  const b = grow(c), e = c.fs, out = [];
  const n = clamp(Math.round((b.w + b.h) / (e * 0.62)), 9, 22);
  for (let i = 0; i < n; i++) {
    const a = (TAU * (i + c.r() * 0.6)) / n, d = 0.5 + c.r() * 0.45;
    const x = b.cx + Math.cos(a) * (b.w / 2 + e * d), y = b.cy + Math.sin(a) * (b.h / 2 + e * d * 0.8);
    const t = i % 4, ra = c.r() * Math.PI, l = e * 0.13;
    if (t === 0) out.push(S([[x, y], [x + e * 0.02, y + e * 0.01]], { w: 1.8, dot: true }));
    else if (t === 1) out.push(S([[x - Math.cos(ra) * l, y - Math.sin(ra) * l], [x + Math.cos(ra) * l, y + Math.sin(ra) * l]]));
    else if (t === 2) out.push(S([[x - l, y], [x - l * 0.3, y - l * 0.7], [x + l * 0.3, y + l * 0.7], [x + l, y]]));
    else out.push(loop(c, x, y, e * 0.08, e * 0.08, 1.05, null, 2));
  }
  return out;
});
M('buzz', 'accents', 'Buzz', (c) => {
  const b = grow(c), e = c.fs, out = [];
  [1, -1].forEach((s) => {
    [0.25, 0.55].forEach((g, i) => {
      const x = (s > 0 ? b.x2 : b.x) + s * e * g, hh = b.h * (0.34 + i * 0.14);
      out.push(S([[x - s * e * 0.06, b.cy - hh], [x + s * e * 0.1 + jit(c, e * 0.02), b.cy], [x - s * e * 0.06, b.cy + hh]]));
    });
  });
  return out;
});

// Shared with the other mark files.
export { M, each, jit, grow, rot, label, hatchLines, ring, boxLines, cloudPts, burstPts, sideSet, DIRS, aim, noteAt, beside, cornerPos, spokes };
