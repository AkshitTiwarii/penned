/*! penned | MIT License | Akshit Tiwari (https://akshittiwari.cv) */

// src/util.js
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = s + 1831565813 >>> 0;
    let t = s;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
var f1 = (n) => Math.round(n * 10) / 10;
var TAU = Math.PI * 2;
function segments(pts, closed) {
  const n = pts.length;
  if (n < 2) return [];
  const at = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  const count = closed ? n : n - 1;
  const out = [];
  for (let i = 0; i < count; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    let c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    let c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    if (p1[2] === "c" || !closed && i === 0) c1 = [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3];
    if (p2[2] === "c" || !closed && i === count - 1) c2 = [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3];
    out.push([p1, c1, c2, p2]);
  }
  return out;
}
function toPath(pts, closed) {
  const s = segments(pts, closed);
  if (!s.length) return "";
  let d = `M${f1(s[0][0][0])} ${f1(s[0][0][1])}`;
  for (const [, c1, c2, p2] of s) d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  return closed ? d + "Z" : d;
}
function length(pts, closed) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (closed && pts.length > 2) l += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  return l * 1.06;
}
function jitter(pts, amp, r) {
  if (!amp) return pts;
  return pts.map((p) => {
    const q = [p[0] + (r() - 0.5) * 2 * amp, p[1] + (r() - 0.5) * 2 * amp];
    if (p[2]) q.push(p[2]);
    return q;
  });
}
function offset(pts, d) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const q = [p[0] - dy / l * d, p[1] + dx / l * d];
    if (p[2]) q.push(p[2]);
    return q;
  });
}
function trim(pts, a, b) {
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
function bounds(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1];
    if (p[1] > y1) y1 = p[1];
  }
  return [x0, y0, x1, y1];
}

// src/draw.js
var S = (pts, extra) => Object.assign({ pts }, extra);
function line(c, x1, y1, x2, y2, extra, bowK = 1) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const bow = (c.r() - 0.5) * Math.min(len * 0.035, c.fs * 0.14) * bowK * c.rough;
  const wob = Math.min(len * 8e-3, c.fs * 0.03) * c.rough;
  const n = len < c.fs * 2.2 ? 1 : len < c.fs * 7 ? 2 : len < c.fs * 16 ? 3 : 4;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const k = bow * Math.sin(Math.PI * t) + (i && i < n ? (c.r() - 0.5) * 2 * wob : 0);
    pts.push([x1 + (x2 - x1) * t + nx * k, y1 + (y2 - y1) * t + ny * k]);
  }
  return S(pts, extra);
}
function wave(c, x1, x2, y, amp, step, sharp, extra) {
  const n = Math.max(2, Math.round((x2 - x1) / step));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = x1 + (x2 - x1) * i / n;
    const dir = i % 2 ? 1 : -1;
    const p = [x + (c.r() - 0.5) * step * 0.12 * c.rough, y + dir * amp * (0.85 + c.r() * 0.3)];
    if (sharp && i && i < n) p.push("c");
    pts.push(p);
  }
  return S(pts, extra);
}
function loop(c, cx, cy, rx, ry, turns = 1.12, extra, pow = 2.5) {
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
function roundRect(x, y, w, h, rad, per = 4) {
  const r = Math.min(rad, w / 2, h / 2);
  const pts = [];
  const arc = (cx, cy, a0) => {
    for (let i = 0; i <= per; i++) {
      const a = a0 + Math.PI / 2 * (i / per);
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
function head(c, x, y, a, size, extra) {
  const spread = 0.48 + c.r() * 0.1;
  const p = (s) => [x - Math.cos(a + s) * size, y - Math.sin(a + s) * size];
  const l = p(spread), r = p(-spread);
  return [S([[l[0], l[1]], [x, y]], extra), S([[x, y], [r[0], r[1]]], extra)];
}
function star(cx, cy, R, n = 5, inner = 0.45, rot2 = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot2 + Math.PI * i / n;
    const k = i % 2 ? R * inner : R;
    pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k, "c"]);
  }
  return pts;
}
function heart(cx, cy, s) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = TAU * i / 16 + Math.PI;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const p = [cx + x / 17 * s, cy + y / 17 * s];
    if (i === 0 || i === 16 || i === 8) p.push("c");
    pts.push(p);
  }
  return pts;
}

// src/marks.js
var marks = {};
var families = {
  lines: "Underlines",
  highlights: "Highlights",
  enclosures: "Circles and boxes",
  brackets: "Brackets and frames",
  strikes: "Cross-outs",
  arrows: "Arrows",
  notes: "Notes and badges",
  margins: "Margin marks",
  proof: "Proofreading",
  accents: "Accents",
  doodles: "Doodles"
};
function defineMark(name, def) {
  marks[name] = Object.assign({ family: "accents", label: name, back: false, tint: false, fit: "box" }, def);
  return marks[name];
}
var M = (name, family, label2, draw, extra) => defineMark(name, Object.assign({ family, label: label2, draw }, extra));
var each = (c, fn) => c.lines.flatMap((L, i) => fn(L, i) || []);
var jit = (c, a) => (c.r() - 0.5) * 2 * a * c.rough;
var grow = (c, k = 1) => {
  const b = c.box, p = c.pad * k;
  return { x: b.x - p, y: b.y - p, x2: b.x2 + p, y2: b.y2 + p, w: b.w + p * 2, h: b.h + p * 2, cx: b.cx, cy: b.cy };
};
var rot = (pts, cx, cy, deg) => {
  const a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
  return pts.map((p) => {
    const q = [cx + (p[0] - cx) * cs - (p[1] - cy) * sn, cy + (p[0] - cx) * sn + (p[1] - cy) * cs];
    if (p[2]) q.push(p[2]);
    return q;
  });
};
var label = (c, text, x, y, anchor, va, size) => ({
  text: String(text),
  x,
  y,
  anchor,
  va,
  size: size || c.o.noteSize || clamp(13 + c.fs * 0.3, 16, 34),
  rot: -3 + c.r() * 2
});
M(
  "underline",
  "lines",
  "Underline",
  (c) => each(c, (L) => line(c, L.x - c.fs * 0.04, L.base + c.fs * 0.17 + jit(c, c.fs * 0.02), L.x2 + c.fs * 0.04, L.base + c.fs * 0.15 + jit(c, c.fs * 0.02))),
  { fit: "lines" }
);
M("double", "lines", "Double underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.14;
  return [
    line(c, L.x - e * 0.04, y + jit(c, e * 0.02), L.x2 + e * 0.05, y - e * 0.01),
    line(c, L.x2 + e * 0.02, y + e * 0.15, L.x + e * (0.05 + c.r() * 0.2), y + e * 0.16 + jit(c, e * 0.02))
  ];
}), { fit: "lines" });
M(
  "wavy",
  "lines",
  "Wavy underline",
  (c) => each(c, (L) => wave(c, L.x - c.fs * 0.03, L.x2 + c.fs * 0.03, L.base + c.fs * 0.21, c.fs * 0.06, c.fs * 0.3, false)),
  { fit: "lines" }
);
M(
  "zigzag",
  "lines",
  "Zigzag underline",
  (c) => each(c, (L) => wave(c, L.x - c.fs * 0.03, L.x2 + c.fs * 0.03, L.base + c.fs * 0.21, c.fs * 0.07, c.fs * 0.2, true)),
  { fit: "lines" }
);
M("dashed", "lines", "Dashed underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.17, out = [];
  for (let x = L.x; x < L.x2 - e * 0.1; x += e * (0.62 + c.r() * 0.1)) {
    const x2 = Math.min(L.x2 + e * 0.04, x + e * (0.36 + c.r() * 0.08));
    out.push(S([[x, y + jit(c, e * 0.025)], [x2, y + jit(c, e * 0.025)]]));
  }
  return out;
}), { fit: "lines" });
M("dotted", "lines", "Dotted underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.19, out = [];
  for (let x = L.x + e * 0.05; x < L.x2; x += e * (0.3 + c.r() * 0.04)) {
    const yy = y + jit(c, e * 0.02);
    out.push(S([[x, yy], [x + e * 0.03, yy + e * 0.01]], { w: 1.7, dot: true }));
  }
  return out;
}), { fit: "lines" });
M("swoosh", "lines", "Swoosh", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.13, w = L.w;
  return S([
    [L.x - e * 0.05, y + e * 0.03],
    [L.x + w * 0.5, y - e * 0.01 + jit(c, e * 0.02)],
    [L.x2 + e * 0.1, y - e * 0.03, "c"],
    [L.x + w * 0.52, y + e * 0.12],
    [L.x + w * (0.1 + c.r() * 0.08), y + e * 0.2, "c"],
    [L.x + w * 0.5, y + e * 0.26],
    [L.x + w * (0.8 + c.r() * 0.08), y + e * 0.27]
  ]);
}), { fit: "lines" });
M("loop", "lines", "Loop underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.16, r = e * 0.3;
  const cx = L.x + L.w * (0.62 + c.r() * 0.12);
  if (L.w < e * 1.6) return line(c, L.x, y, L.x2, y);
  return S([
    [L.x - e * 0.04, y + jit(c, e * 0.02)],
    [cx - r * 2.4, y + e * 0.01],
    [cx - r * 0.2, y + r * 0.05],
    [cx + r * 1.1, y + r * 0.85],
    [cx + r * 0.15, y + r * 1.7],
    [cx - r * 0.9, y + r * 0.9],
    [cx + r * 0.1, y - r * 0.02],
    [cx + r * 2.2, y + e * 0.02],
    [L.x2 + e * 0.05, y - e * 0.01 + jit(c, e * 0.02)]
  ]);
}), { fit: "lines" });
M("scribble", "lines", "Scribbled underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.12, pts = [];
  const passes = 4;
  for (let i = 0; i <= passes; i++) {
    const left = i % 2 === 0;
    const inset = L.w * (i === 0 || i === passes ? 0 : 0.02 + c.r() * 0.08);
    pts.push([left ? L.x + inset : L.x2 - inset, y + i * e * 0.055 + jit(c, e * 0.015)]);
  }
  return S(pts);
}), { fit: "lines" });
M("arrowline", "lines", "Arrow underline", (c) => each(c, (L, i) => {
  const e = c.fs, y = L.base + e * 0.19;
  const l = line(c, L.x - e * 0.04, y + jit(c, e * 0.02), L.x2 + e * 0.3, y - e * 0.02);
  return i === c.lines.length - 1 ? [l, ...head(c, L.x2 + e * 0.3, y - e * 0.02, -0.03, e * 0.28)] : l;
}), { fit: "lines" });
M(
  "overline",
  "lines",
  "Overline",
  (c) => each(c, (L) => line(c, L.x - c.fs * 0.04, L.top - c.fs * 0.08 + jit(c, c.fs * 0.02), L.x2 + c.fs * 0.04, L.top - c.fs * 0.1)),
  { fit: "lines" }
);
var braceH = (c, flip) => {
  const e = c.fs, b = c.box, d = e * 0.17 * flip;
  const y = flip > 0 ? b.y2 + e * 0.06 : b.y - e * 0.06;
  const x1 = b.x - e * 0.02, x2 = b.x2 + e * 0.02, cx = b.cx + jit(c, e * 0.1);
  const out = [S([
    [x1, y],
    [x1 + e * 0.1, y + d * 0.85],
    [x1 + e * 0.5, y + d],
    [cx - e * 0.3, y + d],
    [cx - e * 0.08, y + d * 1.3],
    [cx, y + d * 2.1, "c"],
    [cx + e * 0.08, y + d * 1.3],
    [cx + e * 0.3, y + d],
    [x2 - e * 0.5, y + d],
    [x2 - e * 0.1, y + d * 0.85],
    [x2, y]
  ])];
  if (c.o.note) out.push(label(c, c.o.note, cx, y + d * 2.1 + (flip > 0 ? e * 0.15 : -e * 0.15), "middle", flip > 0 ? "below" : "above"));
  return out;
};
M("underbrace", "brackets", "Brace below", (c) => braceH(c, 1), { note: true });
M("overbrace", "brackets", "Brace above", (c) => braceH(c, -1), { note: true });
M("sideline", "margins", "Margin line", (c) => {
  const e = c.fs, b = c.box, right = c.o.side === "right";
  const x = right ? b.x2 + e * 0.55 : b.x - e * 0.55;
  return line(c, x + jit(c, e * 0.03), b.y - e * 0.05, x + jit(c, e * 0.03), b.y2 + e * 0.05);
});
M("highlight", "highlights", "Highlight", (c) => each(c, (L) => {
  const e = c.fs;
  return line(
    c,
    L.x - e * 0.14,
    L.mid + e * 0.02 + jit(c, e * 0.03),
    L.x2 + e * 0.14,
    L.mid - e * 0.01 + jit(c, e * 0.03),
    { abs: e * 1.02, thick: true },
    0.5
  );
}), { fit: "lines", back: true, tint: true });
M("half", "highlights", "Low highlight", (c) => each(c, (L) => {
  const e = c.fs;
  return line(
    c,
    L.x - e * 0.08,
    L.base - e * 0.07 + jit(c, e * 0.02),
    L.x2 + e * 0.08,
    L.base - e * 0.09 + jit(c, e * 0.02),
    { abs: e * 0.44, thick: true },
    0.5
  );
}), { fit: "lines", back: true, tint: true });
var hatchLines = (c, L, dir, gap) => {
  const e = c.fs, out = [], slant = e * 0.42 * dir;
  for (let x = L.x - Math.max(0, slant) + e * 0.05; x < L.x2 - Math.min(0, slant); x += e * (gap + c.r() * 0.04)) {
    const xa = clamp(x, L.x - e * 0.08, L.x2 + e * 0.08), xb = clamp(x + slant, L.x - e * 0.08, L.x2 + e * 0.08);
    const ya = L.bottom + e * 0.02 - (xa - x) / (slant || 1) * (L.bottom - L.top), yb = L.top - e * 0.02 + (x + slant - xb) / (slant || 1) * (L.bottom - L.top);
    out.push(S([[xa + jit(c, e * 0.02), ya], [xb + jit(c, e * 0.02), yb]], { w: 0.7, o: 0.6 }));
  }
  return out;
};
M("hatch", "highlights", "Hatching", (c) => each(c, (L) => hatchLines(c, L, 1, 0.24)), { fit: "lines", back: true });
M("crosshatch", "highlights", "Cross hatching", (c) => each(c, (L) => [...hatchLines(c, L, 1, 0.3), ...hatchLines(c, L, -1, 0.3)]), { fit: "lines", back: true });
M("shade", "highlights", "Scribble fill", (c) => each(c, (L) => {
  const e = c.fs, pts = [];
  const n = Math.max(3, Math.round(L.w / (e * 0.17)));
  for (let i = 0; i <= n; i++) {
    const up = i % 2;
    pts.push([L.x - e * 0.06 + (L.w + e * 0.12) * i / n + (up ? e * 0.12 : 0), (up ? L.top + e * 0.04 : L.bottom - e * 0.02) + jit(c, e * 0.05)]);
  }
  return S(pts, { w: 0.75, o: 0.6 });
}), { fit: "lines", back: true });
M("tape", "highlights", "Tape", (c) => each(c, (L) => {
  const e = c.fs, x1 = L.x - e * 0.28, x2 = L.x2 + e * 0.28, y1 = L.mid - e * 0.58, y2 = L.mid + e * 0.6;
  const teeth = 5, pts = [[x1, y1, "c"], [x2, y1, "c"]];
  for (let i = 1; i < teeth * 2; i++) pts.push([x2 + (i % 2 ? -e * 0.09 : 0), y1 + (y2 - y1) * i / (teeth * 2), "c"]);
  pts.push([x2, y2, "c"], [x1, y2, "c"]);
  for (let i = teeth * 2 - 1; i > 0; i--) pts.push([x1 + (i % 2 ? e * 0.09 : 0), y1 + (y2 - y1) * i / (teeth * 2), "c"]);
  return S(rot(pts, (x1 + x2) / 2, L.mid, jit(c, 1.1)), { fill: true, closed: true, o: 0.55 });
}), { fit: "lines", back: true, tint: true });
M("blob", "highlights", "Blob", (c) => each(c, (L) => {
  const e = c.fs, cx = (L.x + L.x2) / 2, rx = L.w / 2 + e * 0.32, ry = e * 0.66, pts = [];
  for (let i = 0; i < 14; i++) {
    const a = TAU * i / 14, cs = Math.cos(a), sn = Math.sin(a);
    pts.push([cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.55) * rx * (0.96 + c.r() * 0.08), L.mid + Math.sign(sn) * Math.pow(Math.abs(sn), 0.7) * ry * (0.9 + c.r() * 0.2)]);
  }
  return S(pts, { fill: true, closed: true, o: 0.5 });
}), { fit: "lines", back: true, tint: true });
var ring = (c, turns) => {
  const b = grow(c), e = c.fs;
  return loop(c, b.cx, b.cy, b.w / 2 + e * 0.34, b.h / 2 + e * 0.2, turns);
};
M("circle", "enclosures", "Circle", (c) => ring(c, 1.1 + c.r() * 0.05));
M("rings", "enclosures", "Double circle", (c) => ring(c, 2.08 + c.r() * 0.05));
var boxLines = (c, b, over) => [
  line(c, b.x - over * c.r(), b.y + jit(c, c.fs * 0.02), b.x2 + over * c.r(), b.y + jit(c, c.fs * 0.02)),
  line(c, b.x2 + jit(c, c.fs * 0.02), b.y - over * c.r(), b.x2 + jit(c, c.fs * 0.02), b.y2 + over * c.r()),
  line(c, b.x2 + over * c.r(), b.y2 + jit(c, c.fs * 0.02), b.x - over * c.r(), b.y2 + jit(c, c.fs * 0.02)),
  line(c, b.x + jit(c, c.fs * 0.02), b.y2 + over * c.r(), b.x + jit(c, c.fs * 0.02), b.y - over * c.r())
];
M("box", "enclosures", "Box", (c) => boxLines(c, grow(c, 1.2), c.fs * 0.14));
M("round", "enclosures", "Rounded box", (c) => {
  const b = grow(c, 1.3), e = c.fs;
  const pts = roundRect(b.x - e * 0.12, b.y, b.w + e * 0.24, b.h, Math.min(b.h / 2, e * 0.7)).map((p) => [p[0] + jit(c, e * 0.025), p[1] + jit(c, e * 0.025)]);
  pts.push([pts[0][0] + e * 0.3, pts[0][1] + e * 0.03]);
  return S(pts);
});
var cloudPts = (c) => {
  const b = grow(c, 1.4), e = c.fs;
  const base = roundRect(b.x - e * 0.2, b.y - e * 0.05, b.w + e * 0.4, b.h + e * 0.1, Math.min(b.h / 2, e * 0.8), 2);
  const per = [];
  for (let i = 0; i < base.length; i++) {
    const a = base[i], n = base[(i + 1) % base.length];
    const d = Math.hypot(n[0] - a[0], n[1] - a[1]), k = Math.max(1, Math.round(d / (e * 0.62)));
    for (let j = 0; j < k; j++) per.push([a[0] + (n[0] - a[0]) * j / k, a[1] + (n[1] - a[1]) * j / k]);
  }
  const pts = [];
  per.forEach((p, i) => {
    const n = per[(i + 1) % per.length], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1;
    const bump = Math.min(l * 0.42, e * 0.3) * (0.85 + c.r() * 0.3);
    pts.push([p[0], p[1], "c"], [(p[0] + n[0]) / 2 + dy / l * bump, (p[1] + n[1]) / 2 - dx / l * bump]);
  });
  return pts;
};
M("cloud", "enclosures", "Cloud", (c) => S(cloudPts(c), { closed: true }));
var burstPts = (c) => {
  const b = grow(c), e = c.fs, rx = b.w / 2 + e * 0.6, ry = b.h / 2 + e * 0.5;
  const n = clamp(Math.round((b.w + b.h) / (e * 0.62)), 10, 30), pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = TAU * i / (n * 2) - Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a);
    const k = i % 2 ? 0.86 + c.r() * 0.03 : 1.06 + c.r() * 0.08;
    const add = i % 2 ? 0 : e * 0.12;
    pts.push([b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.62) * (rx * k + add), b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.62) * (ry * k + add), "c"]);
  }
  return pts;
};
M("burst", "enclosures", "Starburst", (c) => S(burstPts(c), { closed: true }));
var sideSet = (c, all, dflt) => {
  const s = c.o.side;
  if (!s) return dflt;
  if (s === "both") return dflt;
  if (s === "all") return all;
  return String(s).split(/[\s,+-]+/).filter((x) => all.includes(x));
};
M("bracket", "brackets", "Brackets", (c) => {
  const b = grow(c, 1.2), e = c.fs, t = e * 0.24, out = [];
  const sides = sideSet(c, ["left", "right", "top", "bottom"], ["left", "right"]);
  const u = e * 0.05;
  if (sides.includes("left")) out.push(S([[b.x + t, b.y - u + jit(c, u)], [b.x - u, b.y - u, "c"], [b.x - u + jit(c, u), b.y2 + u, "c"], [b.x + t, b.y2 + u + jit(c, u)]]));
  if (sides.includes("right")) out.push(S([[b.x2 - t, b.y - u + jit(c, u)], [b.x2 + u, b.y - u, "c"], [b.x2 + u + jit(c, u), b.y2 + u, "c"], [b.x2 - t, b.y2 + u + jit(c, u)]]));
  if (sides.includes("top")) out.push(S([[b.x - u, b.y + t], [b.x - u, b.y - u, "c"], [b.x2 + u, b.y - u + jit(c, u), "c"], [b.x2 + u, b.y + t]]));
  if (sides.includes("bottom")) out.push(S([[b.x - u, b.y2 - t], [b.x - u, b.y2 + u, "c"], [b.x2 + u, b.y2 + u + jit(c, u), "c"], [b.x2 + u, b.y2 - t]]));
  return out;
});
M("brace", "brackets", "Curly braces", (c) => {
  const b = grow(c, 1.2), e = c.fs, out = [];
  const one = (x, s) => S([
    [x + s * e * 0.26, b.y - e * 0.06],
    [x + s * e * 0.07, b.y + e * 0.06],
    [x + s * e * 0.06, b.cy - e * 0.2],
    [x - s * e * 0.14, b.cy + jit(c, e * 0.03), "c"],
    [x + s * e * 0.06, b.cy + e * 0.2],
    [x + s * e * 0.07, b.y2 - e * 0.06],
    [x + s * e * 0.26, b.y2 + e * 0.06]
  ]);
  const sides = sideSet(c, ["left", "right"], ["left", "right"]);
  if (sides.includes("left")) out.push(one(b.x - e * 0.12, 1));
  if (sides.includes("right")) out.push(one(b.x2 + e * 0.12, -1));
  return out;
});
M("parens", "brackets", "Parentheses", (c) => {
  const b = grow(c, 1.2), e = c.fs, out = [];
  const one = (x, s) => S([[x + s * e * 0.2, b.y - e * 0.1], [x - s * e * 0.1 + jit(c, e * 0.03), b.cy], [x + s * e * 0.2, b.y2 + e * 0.1]]);
  const sides = sideSet(c, ["left", "right"], ["left", "right"]);
  if (sides.includes("left")) out.push(one(b.x - e * 0.1, 1));
  if (sides.includes("right")) out.push(one(b.x2 + e * 0.1, -1));
  return out;
});
M("corners", "brackets", "Corner marks", (c) => {
  const b = grow(c, 1.6), e = c.fs, a = Math.min(e * 0.42, b.w * 0.3, b.h * 0.42);
  const L = (x, y, sx, sy) => S([[x + sx * a, y + jit(c, e * 0.02)], [x, y, "c"], [x + jit(c, e * 0.02), y + sy * a]]);
  return [L(b.x, b.y, 1, 1), L(b.x2, b.y, -1, 1), L(b.x2, b.y2, -1, -1), L(b.x, b.y2, 1, -1)];
});
M("lasso", "enclosures", "Lasso", (c) => {
  const s = ring(c, 1.02), e = c.fs, p = s.pts, last = p[p.length - 1];
  p.push([last[0] + e * 0.55, last[1] - e * 0.12], [last[0] + e * 1, last[1] - e * 0.5], [last[0] + e * 1.15, last[1] - e * 0.95 + jit(c, e * 0.05)]);
  return s;
});
M("bubble", "enclosures", "Speech bubble", (c) => {
  const b = grow(c, 1.5), e = c.fs;
  const x = b.x - e * 0.16, w = b.w + e * 0.32, rad = Math.min(b.h / 2, e * 0.6);
  const base = roundRect(x, b.y, w, b.h, rad);
  const tx = x + Math.min(e * 1.5, w * 0.34) + rad * 0.3, pts = [];
  let done = false;
  base.forEach((p) => {
    const q = [p[0] + jit(c, e * 0.02), p[1] + jit(c, e * 0.02)];
    if (!done && Math.abs(p[1] - b.y2) < 0.01 && p[0] < tx) {
      pts.push([tx + e * 0.42, b.y2, "c"], [tx - e * 0.2, b.y2 + e * 0.62, "c"], [tx - e * 0.08, b.y2, "c"]);
      done = true;
    }
    pts.push(q);
  });
  return S(pts, { closed: true });
});
M("stamp", "enclosures", "Stamp", (c) => {
  const b = grow(c, 1.6), e = c.fs, deg = -3 + jit(c, 1);
  const rr = (g) => rot(roundRect(b.x - e * 0.2 - g, b.y - g, b.w + e * 0.4 + g * 2, b.h + g * 2, e * 0.22 + g, 2), b.cx, b.cy, deg);
  return [S(rr(e * 0.17), { closed: true, w: 1.5 }), S(rr(0), { closed: true, w: 0.7 })];
});
M("quotes", "brackets", "Quote marks", (c) => {
  const b = c.box, e = c.fs, out = [];
  const tick = (x, y, s) => S([[x + s * e * 0.13, y - e * 0.02], [x + s * e * 0.03, y + e * 0.14], [x + jit(c, e * 0.02), y + e * 0.33]], { w: 1.5 });
  const first = c.lines[0], last = c.lines[c.lines.length - 1];
  out.push(tick(first.x - e * 0.62, first.top, 1), tick(first.x - e * 0.36, first.top, 1));
  out.push(tick(last.x2 + e * 0.2, last.top, 1), tick(last.x2 + e * 0.46, last.top, 1));
  return out;
});
M("shadow", "enclosures", "Shadow box", (c) => {
  const b = grow(c, 1.3), e = c.fs, out = boxLines(c, b, e * 0.06), d = e * 0.24;
  for (let x = b.x + d * 0.6; x < b.x2 + d * 0.5; x += e * 0.2) out.push(S([[x + jit(c, e * 0.02), b.y2 + e * 0.04], [Math.min(x + d, b.x2 + d), b.y2 + Math.min(d, b.x2 + d - x)]], { w: 0.7 }));
  for (let y = b.y + d * 0.6; y < b.y2; y += e * 0.2) out.push(S([[b.x2 + e * 0.04, y + jit(c, e * 0.02)], [b.x2 + d, y + d]], { w: 0.7 }));
  return out;
});
M("stitch", "enclosures", "Dashed box", (c) => {
  const b = grow(c, 1.3), e = c.fs, out = [];
  const run = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / (e * 0.6)));
    for (let i = 0; i < n; i++) {
      const a = (i + 0.2) / n, z = (i + 0.8) / n;
      out.push(S([[x1 + (x2 - x1) * a + jit(c, e * 0.015), y1 + (y2 - y1) * a + jit(c, e * 0.015)], [x1 + (x2 - x1) * z + jit(c, e * 0.015), y1 + (y2 - y1) * z + jit(c, e * 0.015)]]));
    }
  };
  run(b.x, b.y, b.x2, b.y);
  run(b.x2, b.y, b.x2, b.y2);
  run(b.x2, b.y2, b.x, b.y2);
  run(b.x, b.y2, b.x, b.y);
  return out;
});
M(
  "strike",
  "strikes",
  "Strike through",
  (c) => each(c, (L) => line(c, L.x - c.fs * 0.08, L.mid + c.fs * 0.03 + jit(c, c.fs * 0.03), L.x2 + c.fs * 0.08, L.mid - c.fs * 0.03 + jit(c, c.fs * 0.03))),
  { fit: "lines" }
);
M("double-strike", "strikes", "Double strike", (c) => each(c, (L) => {
  const e = c.fs;
  return [
    line(c, L.x - e * 0.08, L.mid - e * 0.06, L.x2 + e * 0.08, L.mid - e * 0.1 + jit(c, e * 0.02)),
    line(c, L.x2 + e * 0.06, L.mid + e * 0.07, L.x - e * 0.06, L.mid + e * 0.1 + jit(c, e * 0.02))
  ];
}), { fit: "lines" });
M("wavy-strike", "strikes", "Wavy strike", (c) => each(c, (L) => wave(c, L.x - c.fs * 0.06, L.x2 + c.fs * 0.06, L.mid, c.fs * 0.07, c.fs * 0.3, false)), { fit: "lines" });
M("cross", "strikes", "Crossed off", (c) => each(c, (L) => {
  const e = c.fs;
  return [
    line(c, L.x - e * 0.06, L.top + e * 0.06 + jit(c, e * 0.04), L.x2 + e * 0.06, L.bottom - e * 0.1 + jit(c, e * 0.04)),
    line(c, L.x2 + e * 0.06, L.top + e * 0.06 + jit(c, e * 0.04), L.x - e * 0.06, L.bottom - e * 0.1 + jit(c, e * 0.04))
  ];
}), { fit: "lines" });
M("scratch", "strikes", "Scratched out", (c) => each(c, (L) => {
  const e = c.fs;
  const a = wave(c, L.x - e * 0.05, L.x2 + e * 0.05, L.mid, e * 0.3, e * 0.26, false);
  const b = wave(c, L.x2 + e * 0.02, L.x - e * 0.02, L.mid + e * 0.02, e * 0.24, e * 0.33, false);
  return S([...a.pts, ...b.pts], { w: 0.85 });
}), { fit: "lines" });
M(
  "slash",
  "strikes",
  "Slash",
  (c) => each(c, (L) => line(c, L.x - c.fs * 0.05, L.bottom - c.fs * 0.02, L.x2 + c.fs * 0.05, L.top + c.fs * 0.04 + jit(c, c.fs * 0.04))),
  { fit: "lines" }
);
M("redact", "strikes", "Blackout", (c) => each(c, (L) => {
  const e = c.fs;
  return [
    line(c, L.x - e * 0.1, L.mid - e * 0.14, L.x2 + e * 0.1, L.mid - e * 0.16 + jit(c, e * 0.03), { abs: e * 0.72, thick: true, o: 1 }, 0.4),
    line(c, L.x2 + e * 0.08, L.mid + e * 0.2, L.x - e * 0.08, L.mid + e * 0.18 + jit(c, e * 0.03), { abs: e * 0.72, thick: true, o: 1 }, 0.4)
  ];
}), { fit: "lines" });
var DIRS = {
  right: [1, 0],
  left: [-1, 0],
  top: [0, -1],
  bottom: [0, 1],
  "top-right": [0.74, -0.67],
  "top-left": [-0.74, -0.67],
  "bottom-right": [0.74, 0.67],
  "bottom-left": [-0.74, 0.67]
};
var aim = (c, lenK, perpK) => {
  const e = c.fs, b = c.box, [dx, dy] = DIRS[c.o.side] || DIRS.right;
  const gap = e * 0.3 + c.pad;
  const tx = b.cx + dx * (b.w / 2 + gap), ty = b.cy + dy * (b.h / 2 + gap);
  const sgn = dx > 0 || dx === 0 && dy > 0 ? -1 : 1;
  const px = -dy * sgn, py = dx * sgn;
  const len = e * (c.o.length || lenK);
  const sx = tx + dx * len + px * len * perpK, sy = ty + dy * len + py * len * perpK;
  return { e, dx, dy, px, py, tx, ty, sx, sy, len };
};
var noteAt = (c, a) => {
  if (!c.o.note) return [];
  const anchor = a.dx > 0.3 ? "start" : a.dx < -0.3 ? "end" : "middle";
  const va = anchor !== "middle" ? "center" : a.dy < 0 ? "above" : "below";
  const g = a.e * 0.24;
  return [label(c, c.o.note, a.sx + a.dx * g, a.sy + (va === "above" ? -g : va === "below" ? g : 0), anchor, va)];
};
var arrow = (c, lenK, perpK, bulge) => {
  const a = aim(c, lenK, perpK);
  const mx = (a.sx + a.tx) / 2 - a.px * a.len * bulge, my = (a.sy + a.ty) / 2 - a.py * a.len * bulge;
  const ang = Math.atan2(a.ty - my, a.tx - mx);
  return [S([[a.sx, a.sy], [mx + jit(c, a.e * 0.04), my + jit(c, a.e * 0.04)], [a.tx, a.ty]]), ...head(c, a.tx, a.ty, ang, a.e * 0.34), ...noteAt(c, a)];
};
M("arrow", "arrows", "Arrow", (c) => arrow(c, 1.9, 0.42, 0.17), { note: true, side: true });
M("swoop", "arrows", "Swooping arrow", (c) => arrow(c, 1.7, 1, 0.42), { note: true, side: true });
M("pointer", "arrows", "Straight arrow", (c) => {
  const a = aim(c, 1.8, 0);
  return [line(c, a.sx, a.sy, a.tx, a.ty), ...head(c, a.tx, a.ty, Math.atan2(a.ty - a.sy, a.tx - a.sx), a.e * 0.32), ...noteAt(c, a)];
}, { note: true, side: true });
M("curl", "arrows", "Loop arrow", (c) => {
  const a = aim(c, 2.7, 0.2), e = a.e, r = e * 0.42;
  const ux = (a.tx - a.sx) / a.len, uy = (a.ty - a.sy) / a.len, nl = Math.hypot(ux, uy) || 1;
  const x = ux / nl, y = uy / nl, nx = -y, ny = x;
  const cx = a.sx + (a.tx - a.sx) * 0.48, cy = a.sy + (a.ty - a.sy) * 0.48;
  const P = (along, side) => [cx + x * along * r + nx * side * r, cy + y * along * r + ny * side * r];
  const pts = [[a.sx, a.sy], P(-1.6, 0.1), P(0.2, 0.1), P(1, -0.9), P(0.1, -1.8), P(-0.8, -0.9), P(0.3, 0.05), P(1.9, 0.15), [a.tx, a.ty]];
  const pv = pts[pts.length - 2];
  return [S(pts), ...head(c, a.tx, a.ty, Math.atan2(a.ty - pv[1], a.tx - pv[0]), e * 0.34), ...noteAt(c, a)];
}, { note: true, side: true });
M("note", "notes", "Note", (c) => {
  const o = c.o.note ? c.o : Object.assign({}, c.o, { note: "Note" });
  const cc = Object.assign({}, c, { o });
  const a = aim(cc, 1.15, 0.3);
  return [line(c, a.sx - a.dx * a.e * 0.05, a.sy, a.tx + a.dx * a.e * 0.1, a.ty), ...noteAt(cc, a)];
}, { note: true, side: true });
M("caret", "proof", "Insert caret", (c) => {
  const e = c.fs, L = c.lines[c.lines.length - 1], x = L.x2 + e * 0.14;
  const out = [S([[x - e * 0.2, L.base + e * 0.3], [x + jit(c, e * 0.02), L.base - e * 0.04, "c"], [x + e * 0.2, L.base + e * 0.3]])];
  if (c.o.note) out.push(label(c, c.o.note, x, L.top - e * 0.12, "middle", "above"));
  return out;
}, { note: true });
M("badge", "notes", "Number badge", (c) => {
  const e = c.fs, b = c.box, right = c.o.side === "right";
  const cx = right ? b.x2 + e * 0.95 : b.x - e * 0.95, cy = c.lines[0].mid;
  return [loop(c, cx, cy, e * 0.55, e * 0.55, 1.1, null, 2), Object.assign(label(c, c.o.note || "1", cx, cy, "middle", "center", e * 0.8), { rot: 0 })];
}, { note: true, sample: "1" });
var beside = (c, w) => {
  const e = c.fs, b = c.box, right = c.o.side === "right";
  return { e, x: right ? b.x2 + e * 0.3 : b.x - e * 0.3 - w * e, y: c.lines[0].mid };
};
M("check", "notes", "Check mark", (c) => {
  const { e, x, y } = beside(c, 0.8);
  return S([[x, y + e * 0.02], [x + e * 0.27 + jit(c, e * 0.02), y + e * 0.32, "c"], [x + e * 0.8, y - e * 0.46 + jit(c, e * 0.04)]], { w: 1.25 });
});
M("xmark", "notes", "X mark", (c) => {
  const { e, x, y } = beside(c, 0.6), s = e * 0.6;
  return [line(c, x, y - s / 2, x + s, y + s / 2, { w: 1.25 }), line(c, x + s, y - s / 2 + jit(c, e * 0.03), x, y + s / 2, { w: 1.25 })];
});
var cornerPos = (c, k = 1) => {
  const e = c.fs, b = c.box, left = /left/.test(c.o.side || "");
  return { e, x: left ? b.x - e * 0.3 * k : b.x2 + e * 0.3 * k, y: b.y - e * 0.02, s: left ? -1 : 1 };
};
M("asterisk", "notes", "Asterisk", (c) => {
  const { e, x, y } = cornerPos(c), r = e * 0.24, out = [];
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + Math.PI * i / 3 + jit(c, 0.08);
    out.push(S([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x - Math.cos(a) * r, y - Math.sin(a) * r]]));
  }
  return out;
});
M("question", "notes", "Question mark", (c) => {
  const e = c.fs, b = c.box, L = c.lines[c.lines.length - 1], x = L.x2 + e * 0.5;
  return [
    S([[x - e * 0.2, L.top + e * 0.2], [x - e * 0.05, L.top + e * 0.02], [x + e * 0.19, L.top + e * 0.13], [x + e * 0.13, L.top + e * 0.36], [x, L.top + e * 0.5], [x + jit(c, e * 0.02), L.base - e * 0.26]], { w: 1.2 }),
    S([[x, L.base - e * 0.04], [x + e * 0.02, L.base - e * 0.02]], { w: 1.8, dot: true })
  ];
});
M("exclaim", "notes", "Exclamation marks", (c) => {
  const e = c.fs, L = c.lines[c.lines.length - 1], out = [];
  for (let i = 0; i < 2; i++) {
    const x = L.x2 + e * (0.36 + i * 0.3), lean = e * (0.05 + i * 0.07);
    out.push(S([[x + lean, L.top + e * 0.02], [x + lean * 0.35 + jit(c, e * 0.02), L.base - e * 0.26]], { w: 1.3 }));
    out.push(S([[x, L.base - e * 0.04], [x + e * 0.02, L.base - e * 0.02]], { w: 1.9, dot: true }));
  }
  return out;
});
var spokes = (c, a0, a1, n, gapK) => {
  const b = grow(c), e = c.fs, out = [];
  const rx = b.w / 2 + e * gapK, ry = b.h / 2 + e * gapK * 0.85;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / Math.max(1, n - (a1 - a0 >= TAU - 0.01 ? 0 : 1)) + jit(c, 0.03);
    const cs = Math.cos(a), sn = Math.sin(a);
    const x = b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.6) * rx, y = b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.6) * ry;
    const len = e * (i % 2 ? 0.3 : 0.46) * (0.9 + c.r() * 0.2);
    out.push(S([[x, y], [x + cs * len, y + sn * len]]));
  }
  return out;
};
M("rays", "accents", "Rays", (c) => spokes(c, Math.PI * 1.12, Math.PI * 1.88, clamp(Math.round(c.box.w / (c.fs * 0.8)), 5, 13), 0.3));
M("pop", "accents", "Pop lines", (c) => spokes(c, 0, TAU, clamp(Math.round((c.box.w + c.box.h) / (c.fs * 0.55)), 10, 26), 0.36));
M("accent", "accents", "Accent", (c) => {
  const e = c.fs, b = c.box, out = [];
  const sides = /both/.test(c.o.side || "") ? [1, -1] : [/left/.test(c.o.side || "") ? -1 : 1];
  sides.forEach((s) => {
    const ox = s > 0 ? b.x2 + e * 0.02 : b.x - e * 0.02, oy = b.y + e * 0.1;
    [[-80, 0.4], [-47, 0.56], [-14, 0.4]].forEach(([deg, len]) => {
      const a = (deg + jit(c, 4)) * Math.PI / 180, cs = Math.cos(a) * s, sn = Math.sin(a);
      out.push(S([[ox + cs * e * 0.2, oy + sn * e * 0.2], [ox + cs * e * (0.2 + len), oy + sn * e * (0.2 + len)]], { w: 1.1 }));
    });
  });
  return out;
}, { side: true });
var around = (c) => {
  const b = c.box, e = c.fs;
  return [
    [b.x2 + e * 0.42, b.y - e * 0.08, 1],
    [b.x - e * 0.4, b.y2 + e * 0.02, 0.66],
    [b.x2 + e * 0.95, b.y + e * 0.55, 0.45]
  ];
};
M("sparkle", "accents", "Sparkles", (c) => around(c).map(([x, y, k]) => S(star(x, y, c.fs * 0.36 * k, 4, 0.28, -Math.PI / 2 + jit(c, 0.12)).map((p, i) => i % 2 ? [p[0], p[1]] : p), { closed: true })));
M("stars", "doodles", "Stars", (c) => around(c).map(([x, y, k]) => S(star(x, y, c.fs * 0.3 * k, 5, 0.46, -Math.PI / 2 + jit(c, 0.25)), { closed: true })));
M("star", "doodles", "Star", (c) => {
  const { e, x, y } = cornerPos(c, 1.4);
  return S(star(x, y - e * 0.05, e * 0.36, 5, 0.46, -Math.PI / 2 + jit(c, 0.2)), { closed: true });
}, { side: true });
M("heart", "doodles", "Heart", (c) => {
  const { e, x, y } = cornerPos(c, 1.4);
  return S(rot(heart(x, y, e * 0.34), x, y, 12 + jit(c, 5)), { closed: true });
}, { side: true });
M("hearts", "doodles", "Hearts", (c) => {
  const e = c.fs, b = c.box;
  return [[0.35, 0.1, 0.3, 10], [0.85, -0.42, 0.22, -12], [0.5, -0.86, 0.15, 14]].map(([dx, dy, k, deg]) => {
    const x = b.x2 + e * dx, y = b.y + e * dy;
    return S(rot(heart(x, y, e * k), x, y, deg + jit(c, 5)), { closed: true });
  });
});
M("crown", "doodles", "Crown", (c) => {
  const e = c.fs, b = c.box, left = !/right/.test(c.o.side || "");
  const ox = left ? b.x - e * 0.6 : b.x2 - e * 0.2, oy = b.y - e * 0.04, s = e * 0.8;
  const pts = [[0, 0, "c"], [-0.1, -0.52, "c"], [0.22, -0.26, "c"], [0.5, -0.66, "c"], [0.78, -0.26, "c"], [1.1, -0.52, "c"], [1, 0, "c"]].map(([x, y, k]) => [ox + x * s, oy + y * s, k]);
  return S(rot(pts, ox + s * 0.5, oy, left ? -16 : 16), { closed: true });
}, { side: true });
M("speed", "accents", "Speed lines", (c) => {
  const e = c.fs, b = c.box, right = c.o.side === "right", out = [];
  [[0.2, 0.8], [0.52, 1.25], [0.82, 0.6]].forEach(([t, len]) => {
    const y = b.y + b.h * t + jit(c, e * 0.03);
    const x = right ? b.x2 + e * 0.3 : b.x - e * 0.3, d = right ? 1 : -1;
    out.push(line(c, x + d * len * e, y, x, y));
  });
  return out;
}, { side: true });
M("confetti", "accents", "Confetti", (c) => {
  const b = grow(c), e = c.fs, out = [];
  const n = clamp(Math.round((b.w + b.h) / (e * 0.62)), 9, 22);
  for (let i = 0; i < n; i++) {
    const a = TAU * (i + c.r() * 0.6) / n, d = 0.5 + c.r() * 0.45;
    const x = b.cx + Math.cos(a) * (b.w / 2 + e * d), y = b.cy + Math.sin(a) * (b.h / 2 + e * d * 0.8);
    const t = i % 4, ra = c.r() * Math.PI, l = e * 0.13;
    if (t === 0) out.push(S([[x, y], [x + e * 0.02, y + e * 0.01]], { w: 1.8, dot: true }));
    else if (t === 1) out.push(S([[x - Math.cos(ra) * l, y - Math.sin(ra) * l], [x + Math.cos(ra) * l, y + Math.sin(ra) * l]]));
    else if (t === 2) out.push(S([[x - l, y], [x - l * 0.3, y - l * 0.7], [x + l * 0.3, y + l * 0.7], [x + l, y]]));
    else out.push(loop(c, x, y, e * 0.08, e * 0.08, 1.05, null, 2));
  }
  return out;
});
M("buzz", "accents", "Buzz", (c) => {
  const b = grow(c), e = c.fs, out = [];
  [1, -1].forEach((s) => {
    [0.25, 0.55].forEach((g, i) => {
      const x = (s > 0 ? b.x2 : b.x) + s * e * g, hh = b.h * (0.34 + i * 0.14);
      out.push(S([[x - s * e * 0.06, b.cy - hh], [x + s * e * 0.1 + jit(c, e * 0.02), b.cy], [x - s * e * 0.06, b.cy + hh]]));
    });
  });
  return out;
});

// src/pens.js
var pens = {};
function definePen(name, def) {
  pens[name] = Object.assign({ label: name, w: 1, passes: [[1, 1, 1]], cap: "round", o: 1 }, def);
  return pens[name];
}
definePen("ink", { label: "Ink pen", w: 1, passes: [[1, 0.55, 1], [0.72, 1.25, 0.78]] });
definePen("ballpoint", { label: "Ballpoint", w: 0.6, passes: [[1, 0.7, 0.95], [1, 1.5, 0.8], [0.9, 2.2, 0.55]] });
definePen("pencil", { label: "Pencil", w: 0.85, passes: [[1, 0.7, 0.92], [0.9, 1.5, 0.7]], grain: [1.1, 1.5, -2.5, 2.05] });
definePen("crayon", { label: "Crayon", w: 2.2, passes: [[1, 0.9, 0.96]], grain: [2.3, 1.05, -3, 2.35] });
definePen("marker", { label: "Marker", w: 2.3, passes: [[1, 0.45, 0.94]] });
definePen("brush", { label: "Brush", w: 2.7, passes: [[1, 0.5, 0.95]], bristles: 5 });
definePen("chalk", { label: "Chalk", w: 1.8, passes: [[1, 0.9, 0.95], [0.8, 1.7, 0.55]], grain: [1.7, 0.8, -3.6, 2.5] });
definePen("highlighter", { label: "Highlighter", w: 3.6, passes: [[1, 0.4, 0.5]], cap: "butt", tint: true });
function strokes(shape, pen2, c) {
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
    if (pen2.bristles) {
      const n = pen2.bristles + 2;
      for (let i = 0; i < n; i++) {
        const d = (i / (n - 1) - 0.5) * w * 0.86;
        const pts2 = trim(jitter(offset(shape.pts, d), amp * 0.5, c.r), c.r() * 0.04, c.r() * 0.05);
        out.push({ d: toPath(pts2), w: w / n * 1.5, o: o * (0.8 + c.r() * 0.25), cap: "butt", len: length(pts2) });
      }
      return out;
    }
    const pts = jitter(shape.pts, amp * 0.5, c.r);
    out.push({ d: toPath(pts), w, o, cap: "butt", len: length(pts) });
    if (pen2.passes.length > 1 && o < 1) {
      const p2 = trim(jitter(offset(shape.pts, w * 0.08), amp, c.r), 0.02, 0.03);
      out.push({ d: toPath(p2), w: w * 0.84, o: o * 0.35, cap: "butt", len: length(p2) });
    }
    return out;
  }
  const base = c.bw * pen2.w * (shape.w || 1);
  if (shape.dot) {
    const pts = shape.pts;
    out.push({ d: toPath(pts), w: Math.max(base, c.bw * 1.6), o: pen2.passes[0][2] * (shape.o || 1), cap: "round", len: 0, dot: true });
    return out;
  }
  if (pen2.bristles && !closed) {
    const n = pen2.bristles;
    for (let i = 0; i < n; i++) {
      const d = (i / (n - 1) - 0.5) * base * 0.82;
      const pts = trim(jitter(offset(shape.pts, d), amp * 0.35, c.r), c.r() * 0.05, c.r() * 0.07);
      out.push({ d: toPath(pts), w: base / n * 1.55, o: 0.78 + c.r() * 0.22, cap: "round", len: length(pts) });
    }
    return out;
  }
  for (const [wm, jm, op] of pen2.passes) {
    const pts = jitter(shape.pts, amp * jm, c.r);
    out.push({ d: toPath(pts, closed), w: base * wm, o: op * (shape.o || 1), cap: pen2.cap, len: length(pts, closed) });
  }
  return out;
}

// src/core.js
var NS = "http://www.w3.org/2000/svg";
var DOM = typeof window !== "undefined" && typeof document !== "undefined";
var REPLACED = /^(img|input|textarea|select|video|canvas|iframe|hr|br|svg|object|embed|meter|progress|audio|picture)$/i;
var EASE = "cubic-bezier(.45,.05,.25,1)";
var colors = {
  red: "#e5484d",
  orange: "#f76b15",
  amber: "#f5a623",
  yellow: "#ffd21f",
  lime: "#99d52a",
  green: "#30a46c",
  teal: "#12a594",
  cyan: "#0aa5c2",
  blue: "#3e63dd",
  indigo: "#5b5bd6",
  purple: "#8e4ec6",
  pink: "#e93d82",
  brown: "#a0714f",
  graphite: "#6b6e76",
  black: "#1b1b1f",
  white: "#ffffff"
};
var defaults = {
  mark: "underline",
  pen: "ink",
  on: "view",
  color: "",
  width: 1,
  rough: 1,
  speed: 1,
  delay: 0,
  repeat: false,
  stagger: true,
  fit: "auto",
  wrap: 22
};
var TRIGGERS = ["view", "load", "hover", "click", "manual"];
var SIDES = ["left", "right", "top", "bottom", "top-left", "top-right", "bottom-left", "bottom-right", "both", "all"];
var NUMERIC = ["width", "rough", "speed", "delay", "duration", "padding", "seed", "length", "wrap", "noteSize", "opacity"];
function parse(str) {
  const o = {};
  String(str || "").trim().split(/\s+/).filter(Boolean).forEach((raw) => {
    const t = raw.toLowerCase();
    let m;
    if (marks[t] && !o.mark) o.mark = t;
    else if (pens[t]) o.pen = t;
    else if (TRIGGERS.includes(t)) o.on = t;
    else if (SIDES.includes(t)) o.side = t;
    else if (t === "repeat") o.repeat = true;
    else if (t === "fit-box") o.fit = "box";
    else if (t === "fit-text") o.fit = "text";
    else if (t === "front") o.layer = "front";
    else if (t === "behind") o.layer = "back";
    else if (m = /^(\d*\.?\d+)(ms|s)$/.exec(t)) o.duration = m[2] === "s" ? +m[1] * 1e3 : +m[1];
    else if (m = /^x(\d*\.?\d+)$/.exec(t)) o.width = +m[1];
    else o.color = raw;
  });
  return o;
}
function normalise(opts) {
  const o = Object.assign({}, defaults, typeof opts === "string" ? parse(opts) : opts);
  if (o.trigger && !opts.on) o.on = o.trigger;
  if (!marks[o.mark]) o.mark = defaults.mark;
  if (!pens[o.pen]) o.pen = defaults.pen;
  NUMERIC.forEach((k) => {
    if (typeof o[k] === "string" && o[k] !== "") {
      const s = o[k].trim();
      o[k] = /s$/.test(s) && !/ms$/.test(s) ? parseFloat(s) * 1e3 : parseFloat(s);
    }
  });
  return o;
}
var live = /* @__PURE__ */ new Set();
var byEl = DOM ? /* @__PURE__ */ new WeakMap() : null;
var hosts = DOM ? /* @__PURE__ */ new WeakMap() : null;
var uid = 0;
var styled = false;
var frame = 0;
var ro;
var io;
var wired = false;
var queueFree = 0;
var roCount = DOM ? /* @__PURE__ */ new WeakMap() : null;
var fontCache = /* @__PURE__ */ new Map();
var ctx2d;
var CSS = '.penned-host{position:relative}.penned-iso{isolation:isolate}svg.penned{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;-webkit-user-select:none;user-select:none;z-index:1;fill:none}svg.penned-back{z-index:-1}svg.penned text{font-family:var(--pen-font,"Caveat","Shantell Sans","Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive);font-weight:var(--pen-font-weight,500);font-style:normal;letter-spacing:0;fill:currentColor;stroke:none}.penned-plain{background:none;color:inherit;text-decoration:none}';
function setup() {
  if (!styled) {
    styled = true;
    const s = document.createElement("style");
    s.setAttribute("data-penned", "");
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  if (wired) return;
  wired = true;
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("load", schedule);
  if (document.fonts) {
    const again = () => {
      fontCache.clear();
      schedule();
    };
    if (document.fonts.ready) document.fonts.ready.then(again);
    if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", again);
  }
  if (typeof ResizeObserver !== "undefined") ro = new ResizeObserver(schedule);
}
function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    live.forEach((a) => a.refresh());
  });
}
function refresh() {
  if (DOM) schedule();
}
var reduced = () => DOM && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function fontMetrics(cs) {
  const key = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
  let m = fontCache.get(key);
  if (m) return m;
  m = { a: 0.92, d: 0.24, cap: 0.71, xh: 0.5, desc: 0.21 };
  try {
    ctx2d = ctx2d || document.createElement("canvas").getContext("2d");
    ctx2d.font = key;
    const t = ctx2d.measureText("Hxp");
    if (t.fontBoundingBoxAscent) {
      m.a = t.fontBoundingBoxAscent / 100;
      m.d = t.fontBoundingBoxDescent / 100;
    }
    const H = ctx2d.measureText("H").actualBoundingBoxAscent, x = ctx2d.measureText("x").actualBoundingBoxAscent;
    const p = ctx2d.measureText("p").actualBoundingBoxDescent;
    if (H > 20) m.cap = H / 100;
    if (x > 15) m.xh = x / 100;
    if (p > 5) m.desc = p / 100;
  } catch (e) {
  }
  fontCache.set(key, m);
  return m;
}
function blockOf(el2) {
  let n = el2;
  while (n && n.parentElement && /^inline$|^contents$/.test(getComputedStyle(n).display)) n = n.parentElement;
  return n || el2;
}
function textRects(el2) {
  const out = [];
  const walker = document.createTreeWalker(el2, NodeFilter.SHOW_TEXT, {
    acceptNode(n2) {
      if (!n2.nodeValue || !n2.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const p = n2.parentElement;
      if (!p || p.closest("svg.penned,script,style,[data-pen-skip]")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const range = document.createRange();
  let n;
  while (n = walker.nextNode()) {
    range.selectNodeContents(n);
    const rs = range.getClientRects();
    for (let i = 0; i < rs.length; i++) if (rs[i].width > 0.5 && rs[i].height > 0.5) out.push(rs[i]);
  }
  return out;
}
function onlyInline(el2) {
  for (const ch of el2.children) {
    if (ch.classList.contains("penned")) continue;
    const d = getComputedStyle(ch).display;
    if (!/^inline|^contents$|^ruby/.test(d) || d === "inline-block" || d === "inline-flex" || d === "inline-grid") {
      if (d !== "none") return false;
    }
  }
  return true;
}
function el(name, attrs) {
  const n = document.createElementNS(NS, name);
  if (attrs) {
    for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
  }
  return n;
}
function ownText(node) {
  let out = "";
  for (const n of node.childNodes) {
    if (n.nodeType === 3) out += n.nodeValue;
    else if (n.nodeType === 1 && !(n.classList && n.classList.contains("penned"))) out += ownText(n);
    if (out.length > 64) break;
  }
  return out;
}
function colorOf(o, mark, pen2) {
  if (o.color) return colors[String(o.color).toLowerCase()] || o.color;
  return mark.tint || pen2.tint ? "var(--pen-highlight, #ffd21f)" : "var(--pen-color, currentColor)";
}
var Annotation = class {
  constructor(target, opts) {
    this.el = target;
    this.o = normalise(opts);
    this.id = ++uid;
    this.state = "idle";
    this.anims = [];
    this.sig = "";
    this.total = 0;
    this.token = 0;
    this.off = [];
    this.mount();
    this.arm();
    live.add(this);
    let set = byEl.get(target);
    if (!set) byEl.set(target, set = /* @__PURE__ */ new Set());
    set.add(this);
  }
  get mark() {
    return marks[this.o.mark];
  }
  get pen() {
    return pens[this.o.pen];
  }
  get shown() {
    return this.state === "shown" || this.state === "showing";
  }
  get back() {
    return this.o.layer ? this.o.layer === "back" : this.mark.back;
  }
  mount() {
    const t = this.el;
    this.replaced = REPLACED.test(t.tagName);
    const host = this.host = this.replaced ? t.parentElement || t : t;
    const info = hosts.get(host) || { n: 0, rel: false, iso: 0 };
    if (!info.n && getComputedStyle(host).position === "static") {
      host.classList.add("penned-host");
      info.rel = true;
    }
    info.n++;
    if (this.back && !this.replaced) {
      info.iso++;
      host.classList.add("penned-iso");
    }
    hosts.set(host, info);
    this.svg = el("svg", { class: "penned" + (this.back ? " penned-back" : ""), "aria-hidden": "true", focusable: "false", "data-penned": this.o.mark });
    this.block = blockOf(t);
    if (ro) {
      roCount.set(this.block, (roCount.get(this.block) || 0) + 1);
      ro.observe(this.block);
    }
    if (typeof MutationObserver !== "undefined") {
      this.mo = new MutationObserver(schedule);
      this.mo.observe(t, { childList: true, characterData: true, subtree: true });
    }
  }
  attach() {
    const s = this.svg;
    if (this.replaced) {
      if (s.previousSibling !== this.el || !s.isConnected) this.el.after(s);
    } else if (s.parentNode !== this.host) this.host.appendChild(s);
  }
  arm() {
    this.off.forEach((f) => f());
    this.off = [];
    const on = this.o.on, t = this.el;
    const listen = (node, type, fn) => {
      node.addEventListener(type, fn);
      this.off.push(() => node.removeEventListener(type, fn));
    };
    if (on === "load") {
      if (document.readyState === "loading") listen(document, "DOMContentLoaded", () => this.show());
      else requestAnimationFrame(() => this.state === "idle" && this.show());
    } else if (on === "hover" || on === "click") {
      let target = t;
      if (this.o.target) target = typeof this.o.target === "string" ? t.closest(this.o.target) || document.querySelector(this.o.target) || t : this.o.target;
      if (on === "hover") {
        listen(target, "pointerenter", () => this.show());
        listen(target, "pointerleave", () => this.hide());
        listen(target, "focusin", () => this.show());
        listen(target, "focusout", () => this.hide());
      } else listen(target, "click", () => this.toggle());
    } else if (on === "view") {
      if (typeof IntersectionObserver === "undefined") {
        requestAnimationFrame(() => this.show());
        return;
      }
      io = io || new IntersectionObserver(seen, { rootMargin: "0px 0px -6% 0px", threshold: [0.01, 0.4, 0.75] });
      io.observe(t);
      this.off.push(() => io.unobserve(t));
    }
  }
  /** Measure the element. Returns nothing when it has no size yet. */
  measure() {
    const t = this.el, o = this.o, svg = this.svg;
    this.attach();
    let ox = 0, oy = 0, sx = 1, sy = 1;
    const m = svg.getScreenCTM && svg.getScreenCTM();
    if (m && (m.a || m.b)) {
      ox = m.e;
      oy = m.f;
      sx = Math.hypot(m.a, m.b) || 1;
      sy = Math.hypot(m.c, m.d) || 1;
    } else {
      const b = svg.getBoundingClientRect();
      ox = b.left;
      oy = b.top;
    }
    const loc = (r) => ({ x: (r.left - ox) / sx, y: (r.top - oy) / sy, x2: (r.right - ox) / sx, y2: (r.bottom - oy) / sy });
    const cs = getComputedStyle(t);
    let lines = [], fs = parseFloat(cs.fontSize) || 16;
    const wantText = o.fit === "text" || o.fit !== "box" && !this.replaced && onlyInline(t);
    const rects = wantText ? textRects(t) : [];
    if (rects.length) {
      const fm = fontMetrics(cs);
      const rows = [];
      rects.map(loc).sort((p, q) => p.y - q.y || p.x - q.x).forEach((r) => {
        const h = r.y2 - r.y;
        const row = rows.find((L) => Math.min(L.y2, r.y2) - Math.max(L.y, r.y) > Math.min(h, L.y2 - L.y) * 0.5);
        if (!row) rows.push(Object.assign({}, r));
        else {
          row.x = Math.min(row.x, r.x);
          row.x2 = Math.max(row.x2, r.x2);
          if (h > row.y2 - row.y) {
            row.y = r.y;
            row.y2 = r.y2;
          }
        }
      });
      fs = 0;
      lines = rows.map((L) => {
        const e = (L.y2 - L.y) / (fm.a + fm.d), base = L.y + fm.a * e;
        fs = Math.max(fs, e);
        const top = base - (fm.cap + 0.04) * e, bottom = base + fm.desc * e;
        return { x: L.x, x2: L.x2, w: L.x2 - L.x, top, bottom, base, mid: base - fm.xh * 0.52 * e, h: bottom - top, fs: e };
      });
    } else {
      const r = loc(t.getBoundingClientRect());
      if (r.x2 - r.x < 1 || r.y2 - r.y < 1) return null;
      lines = [{ x: r.x, x2: r.x2, w: r.x2 - r.x, top: r.y, bottom: r.y2, base: r.y2, mid: (r.y + r.y2) / 2, h: r.y2 - r.y, fs, boxed: true }];
    }
    const x = Math.min(...lines.map((L) => L.x)), x2 = Math.max(...lines.map((L) => L.x2));
    const y = lines[0].top, y2 = lines[lines.length - 1].bottom;
    const box = { x, y, x2, y2, w: x2 - x, h: y2 - y, cx: (x + x2) / 2, cy: (y + y2) / 2 };
    const sig = lines.map((L) => [L.x, L.x2, L.top, L.bottom].map(Math.round).join(",")).join("|") + "/" + Math.round(fs);
    return { lines, box, fs, sig };
  }
  /** Build the SVG for the current size. Returns false when there is nothing to draw yet. */
  build(geo) {
    geo = geo || this.measure();
    if (!geo) return false;
    const o = this.o, mark = this.mark, pen2 = this.pen, svg = this.svg;
    const seed = o.seed != null && !isNaN(o.seed) ? +o.seed : hash(o.mark + "|" + ownText(this.el).trim().slice(0, 48));
    const c = {
      lines: geo.lines,
      box: geo.box,
      fs: geo.fs,
      o,
      pad: o.padding != null && !isNaN(o.padding) ? +o.padding : geo.fs * 0.1,
      bw: clamp(1 + geo.fs * 0.034, 1.2, 5) * (o.width || 1),
      rough: o.rough == null ? 1 : +o.rough,
      r: rng(seed * 7919 + 13)
    };
    let shapes = mark.draw(c);
    shapes = (Array.isArray(shapes) ? shapes : [shapes]).flat(3).filter(Boolean);
    this.cancel();
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.style.color = colorOf(o, mark, pen2);
    if (o.opacity != null && !isNaN(o.opacity)) svg.style.opacity = o.opacity;
    const g = el("g", { stroke: "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    const parts = [];
    let box = [Infinity, Infinity, -Infinity, -Infinity], maxW = 0;
    shapes.forEach((s) => {
      if (s.text != null) {
        parts.push(this.label(s, c));
        return;
      }
      const nodes = [];
      let len = 0;
      const b = bounds(s.pts);
      box = [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])];
      strokes(s, pen2, c).forEach((k) => {
        const p = el("path", { d: k.d });
        if (k.fill) {
          p.setAttribute("fill", "currentColor");
          p.setAttribute("stroke", "none");
        } else {
          p.setAttribute("stroke-width", f1(k.w));
          if (k.cap && k.cap !== "round") p.setAttribute("stroke-linecap", k.cap);
          if (!k.dot) {
            p.setAttribute("pathLength", "1");
            p.style.strokeDasharray = "1";
          }
          maxW = Math.max(maxW, k.w);
        }
        if (k.o < 1) p.setAttribute("opacity", f1(k.o * 100) / 100);
        p._o = k.o;
        p._kind = k.fill || k.dot ? "fade" : "draw";
        g.appendChild(p);
        nodes.push(p);
        len = Math.max(len, k.len);
      });
      parts.push({ nodes, weight: s.fill ? c.fs * 5 : s.dot ? c.fs * 0.7 : Math.max(len, c.fs * 1.2) });
    });
    if (pen2.grain && g.firstChild) {
      const [warp, freq, slope, cut] = pen2.grain, id = "penned-g" + this.id, pad = maxW + warp * 2 + 6;
      const f = el("filter", { id, filterUnits: "userSpaceOnUse", x: f1(box[0] - pad), y: f1(box[1] - pad), width: f1(box[2] - box[0] + pad * 2), height: f1(box[3] - box[1] + pad * 2), "color-interpolation-filters": "sRGB" });
      f.appendChild(el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.04", numOctaves: "2", seed: seed % 997, result: "w" }));
      f.appendChild(el("feDisplacementMap", { in: "SourceGraphic", in2: "w", scale: warp, xChannelSelector: "R", yChannelSelector: "G", result: "r" }));
      f.appendChild(el("feTurbulence", { type: "fractalNoise", baseFrequency: freq, numOctaves: "2", seed: seed % 997 + 11, result: "n" }));
      f.appendChild(el("feColorMatrix", { in: "n", type: "matrix", values: `0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${slope} 0 0 0 ${cut}`, result: "m" }));
      f.appendChild(el("feComposite", { in: "r", in2: "m", operator: "in" }));
      const defs = el("defs");
      defs.appendChild(f);
      svg.appendChild(defs);
      g.setAttribute("filter", `url(#${id})`);
    }
    svg.appendChild(g);
    parts.forEach((p) => p.text && svg.appendChild(p.nodes[0]));
    this.parts = parts;
    this.sig = geo.sig;
    this.len = parts.reduce((n, p) => n + p.weight, 0);
    if (o.note && !this.described && !this.el.hasAttribute("aria-description")) {
      this.el.setAttribute("aria-description", o.note);
      this.described = true;
    }
    return true;
  }
  label(s, c) {
    const words = String(s.text).split(/\s+/), max = Math.max(6, +this.o.wrap || 22), rows = [];
    let cur = "";
    String(s.text).split("\n").forEach((para) => {
      cur = "";
      para.split(/\s+/).forEach((w) => {
        if (cur && (cur + " " + w).length > max) {
          rows.push(cur);
          cur = w;
        } else cur = cur ? cur + " " + w : w;
      });
      rows.push(cur);
    });
    const lh = s.size * 1.02, n = rows.length;
    const y0 = s.va === "above" ? s.y - (n - 1) * lh - s.size * 0.26 : s.va === "below" ? s.y + s.size * 0.78 : s.y - (n - 1) * lh / 2 + s.size * 0.3;
    const t = el("text", { x: f1(s.x), y: f1(y0), "text-anchor": s.anchor || "start", "font-size": f1(s.size), transform: s.rot ? `rotate(${f1(s.rot)} ${f1(s.x)} ${f1(s.y)})` : null });
    rows.forEach((row, i) => {
      const ts = el("tspan", { x: f1(s.x), dy: i ? f1(lh) : 0 });
      ts.textContent = row;
      t.appendChild(ts);
    });
    t._o = 1;
    t._kind = "fade";
    return { nodes: [t], weight: c.fs * 4 + words.length * c.fs, text: true };
  }
  cancel() {
    this.anims.forEach((a) => {
      try {
        a.cancel();
      } catch (e) {
      }
    });
    this.anims = [];
  }
  /** Create the drawing animations. With paused set they wait for progress(). */
  animate(extraDelay, paused) {
    const o = this.o;
    const base = o.duration != null && !isNaN(o.duration) ? +o.duration : clamp(260 + this.len * 1.05, 380, 1500) / (o.speed || 1);
    let t = (o.delay || 0) + (extraDelay || 0);
    const sum = this.len || 1;
    this.parts.forEach((p) => {
      const d = Math.max(60, base * p.weight / sum);
      p.nodes.forEach((n, j) => {
        const op = n._o == null ? 1 : n._o;
        const frames = n._kind === "draw" ? [{ strokeDashoffset: 1, opacity: 0 }, { opacity: op, offset: 0.06 }, { strokeDashoffset: 0, opacity: op }] : [{ opacity: 0 }, { opacity: op }];
        const a = n.animate(frames, { duration: n._kind === "draw" ? d : Math.max(d * 0.6, 140), delay: t + (n._kind === "draw" ? j * d * 0.07 : 0), easing: n._kind === "draw" ? EASE : "ease-out", fill: "both" });
        if (paused) a.pause();
        this.anims.push(a);
      });
      t += d;
    });
    this.total = t;
  }
  emit(name) {
    this.el.dispatchEvent(new CustomEvent("penned:" + name, { bubbles: true, detail: { annotation: this, mark: this.o.mark } }));
  }
  /** Draw the mark. Resolves when the drawing has finished. */
  show(opt) {
    if (this.state === "shown" || this.state === "showing") return this.finished || Promise.resolve(this);
    const token = ++this.token;
    if (!this.build()) {
      this.state = "waiting";
      return Promise.resolve(this);
    }
    this.el.classList.add("penned-on");
    this.emit("show");
    const instant = opt && opt.instant || reduced() && this.o.motion !== "always" || !this.svg.animate;
    if (instant) {
      this.state = "shown";
      this.total = 0;
      this.emit("shown");
      return this.finished = Promise.resolve(this);
    }
    this.state = "showing";
    this.animate(opt && opt.delay);
    return this.finished = Promise.all(this.anims.map((a) => a.finished)).then(() => {
      if (token === this.token) {
        this.state = "shown";
        this.emit("shown");
      }
      return this;
    }, () => this);
  }
  /** Erase the mark by running the drawing backwards. */
  hide(opt) {
    if (this.state === "idle" || this.state === "hiding") return Promise.resolve(this);
    const token = ++this.token;
    const clear = () => {
      if (token !== this.token) return this;
      this.cancel();
      while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);
      this.state = "idle";
      this.sig = "";
      this.el.classList.remove("penned-on");
      this.emit("hidden");
      return this;
    };
    this.emit("hide");
    if (this.state === "waiting" || !this.anims.length || opt && opt.instant || reduced()) return Promise.resolve(clear());
    this.state = "hiding";
    this.anims.forEach((a) => {
      a.playbackRate = -2.6;
      a.play();
    });
    return Promise.all(this.anims.map((a) => a.finished)).then(clear, clear);
  }
  toggle() {
    return this.shown ? this.hide() : this.show();
  }
  /** Erase at once and draw again. */
  replay(opt) {
    this.token++;
    this.cancel();
    this.state = "idle";
    return this.show(opt);
  }
  /** Set how much of the drawing is visible, from 0 to 1. Useful for scroll-linked drawing. */
  progress(p) {
    if (!this.paused || this.state !== "scrub") {
      this.token++;
      if (!this.build()) return this;
      this.el.classList.add("penned-on");
      if (this.svg.animate) this.animate(0, true);
      this.state = "scrub";
      this.paused = true;
    }
    const t = clamp(p, 0, 1) * this.total;
    this.anims.forEach((a) => {
      a.currentTime = t;
    });
    return this;
  }
  /** Change options. A visible mark is redrawn in place. */
  update(opts) {
    const was = this.shown || this.state === "scrub";
    const prevOn = this.o.on, prevBack = this.back;
    this.o = normalise(Object.assign({}, this.o, typeof opts === "string" ? parse(opts) : opts));
    if (this.back !== prevBack) {
      this.svg.setAttribute("class", "penned" + (this.back ? " penned-back" : ""));
      if (this.back && !this.replaced) {
        const i = hosts.get(this.host);
        i.iso++;
        this.host.classList.add("penned-iso");
      }
    }
    this.svg.setAttribute("data-penned", this.o.mark);
    if (this.o.on !== prevOn) this.arm();
    this.paused = false;
    if (was) {
      this.token++;
      this.cancel();
      this.state = "idle";
      this.show({ instant: true });
    }
    return this;
  }
  /** Called when the layout may have changed. Redraws only when the text really moved. */
  refresh() {
    if (!this.el.isConnected) return;
    if (this.state === "waiting") {
      this.state = "idle";
      this.show();
      return;
    }
    if (this.state !== "shown" && this.state !== "showing" && this.state !== "scrub") return;
    const geo = this.measure();
    if (!geo || geo.sig === this.sig) return;
    if (this.state === "scrub") {
      const p = this.total && this.anims[0] ? (this.anims[0].currentTime || 0) / this.total : 1;
      this.paused = false;
      this.state = "idle";
      this.progress(p);
      return;
    }
    this.token++;
    this.build(geo);
    this.state = "shown";
  }
  /** Remove the mark and everything Penned added for it. */
  remove() {
    this.token++;
    this.cancel();
    this.off.forEach((f) => f());
    if (this.mo) this.mo.disconnect();
    if (ro && this.block) {
      const n = (roCount.get(this.block) || 1) - 1;
      roCount.set(this.block, n);
      if (n <= 0) ro.unobserve(this.block);
    }
    this.svg.remove();
    const info = hosts.get(this.host);
    if (info) {
      info.n--;
      if (this.back && !this.replaced) info.iso--;
      if (info.iso <= 0) this.host.classList.remove("penned-iso");
      if (info.n <= 0) {
        if (info.rel) this.host.classList.remove("penned-host");
        hosts.delete(this.host);
      }
    }
    this.el.classList.remove("penned-on");
    if (this.described) this.el.removeAttribute("aria-description");
    live.delete(this);
    const set = byEl.get(this.el);
    if (set) set.delete(this);
    this.state = "removed";
  }
};
function seen(entries) {
  const list = [];
  entries.forEach((e) => {
    const set = byEl.get(e.target);
    if (!set) return;
    const vh = e.rootBounds && e.rootBounds.height || window.innerHeight;
    const inView = e.isIntersecting && (e.intersectionRatio >= 0.7 || e.intersectionRect.height > vh * 0.3);
    set.forEach((a) => {
      if (a.o.on !== "view") return;
      if (inView && a.state === "idle") list.push([a, e.boundingClientRect]);
      else if (!e.isIntersecting && a.o.repeat && a.shown) a.hide({ instant: true });
    });
  });
  list.sort((p, q) => p[1].top - q[1].top || p[1].left - q[1].left || p[0].id - q[0].id);
  const now = performance.now();
  list.forEach(([a]) => {
    if (!a.o.repeat) io.unobserve(a.el);
    if (!a.o.stagger) {
      a.show();
      return;
    }
    const at = Math.max(now, Math.min(queueFree, now + 2400));
    a.show({ delay: at - now });
    queueFree = at + Math.min((a.total - (at - now) - (a.o.delay || 0)) * 0.62, 620);
  });
}
var NOOP = { show: () => Promise.resolve(), hide: () => Promise.resolve(), toggle() {
}, replay() {
}, progress() {
}, update() {
}, refresh() {
}, remove() {
} };
function resolve(target) {
  if (!DOM || !target) return [];
  if (typeof target === "string") return Array.from(document.querySelectorAll(target));
  if (target.nodeType === 1) return [target];
  return Array.from(target).filter((n) => n && n.nodeType === 1);
}
function pen(target, opts) {
  const t = resolve(target)[0];
  if (!t) return NOOP;
  setup();
  return new Annotation(t, opts || {});
}
pen.all = function(target, opts) {
  return group(resolve(target).map((t) => pen(t, opts)));
};
pen.get = function(target) {
  const t = resolve(target)[0];
  return t && byEl.get(t) ? Array.from(byEl.get(t)) : [];
};
function unpen(target) {
  resolve(target).forEach((t) => pen.get(t).forEach((a) => a.remove()));
}
function group(items, opts) {
  const list = Array.from(items || []);
  const gap = opts && opts.gap || 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  return {
    items: list,
    async show() {
      for (const a of list) {
        await a.show();
        if (gap) await wait(gap);
      }
      return this;
    },
    hide: () => Promise.all(list.map((a) => a.hide())),
    async replay() {
      list.forEach((a) => a.hide({ instant: true }));
      return this.show();
    },
    update: (o) => list.forEach((a) => a.update(o)),
    remove: () => list.forEach((a) => a.remove())
  };
}

// src/auto.js
var camel = (s) => s.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
function read(node) {
  const extra = {};
  for (const a of node.attributes) {
    if (a.name.startsWith("data-pen-")) extra[camel(a.name.slice(9))] = a.value;
  }
  const list = (node.getAttribute("data-pen") || "").split(";").map((s) => s.trim());
  return list.filter((s, i) => s || i === 0).map((s) => Object.assign({}, extra, parse(s)));
}
function auto(root) {
  if (typeof document === "undefined") return { stop() {
  } };
  root = root || document;
  const managed = /* @__PURE__ */ new Map();
  const sync = (node) => {
    const key = Array.from(node.attributes).filter((a) => a.name.startsWith("data-pen")).map((a) => a.name + "=" + a.value).join("&");
    const cur = managed.get(node);
    if (cur && cur.key === key) return;
    if (cur) cur.items.forEach((a) => a.remove());
    if (!node.hasAttribute("data-pen")) {
      managed.delete(node);
      return;
    }
    managed.set(node, { key, items: read(node).map((o) => pen(node, o)) });
  };
  const scan = (node) => {
    if (node.nodeType !== 1 && node.nodeType !== 9) return;
    if (node.nodeType === 1 && node.hasAttribute("data-pen")) sync(node);
    node.querySelectorAll("[data-pen]").forEach(sync);
  };
  const sweep = () => {
    managed.forEach((v, node) => {
      if (!node.isConnected) {
        v.items.forEach((a) => a.remove());
        managed.delete(node);
      }
    });
  };
  scan(root);
  let mo;
  if (typeof MutationObserver !== "undefined") {
    mo = new MutationObserver((list) => {
      let removed = false;
      for (const m of list) {
        if (m.type === "attributes") {
          if (m.attributeName && m.attributeName.startsWith("data-pen")) sync(m.target);
          continue;
        }
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1 && !(n.classList && n.classList.contains("penned"))) scan(n);
        });
        if (m.removedNodes.length) removed = true;
      }
      if (removed) sweep();
    });
    mo.observe(root.nodeType === 9 ? root.documentElement : root, { childList: true, subtree: true, attributes: true });
  }
  return {
    stop() {
      if (mo) mo.disconnect();
      managed.forEach((v) => v.items.forEach((a) => a.remove()));
      managed.clear();
    }
  };
}
var proseMarks = { mark: "highlight", u: "underline", ins: "underline green", del: "strike red", s: "strike" };
function prose(root, map) {
  if (typeof document === "undefined") return { items: [], remove() {
  } };
  const node = typeof root === "string" ? document.querySelector(root) : root || document.body;
  const rules = Object.assign({}, proseMarks, map);
  const items = [];
  const touched = [];
  if (node) {
    Object.keys(rules).forEach((sel) => {
      if (!rules[sel]) return;
      node.querySelectorAll(sel).forEach((t) => {
        if (t.hasAttribute("data-pen") || t.closest("[data-pen-skip]")) return;
        t.classList.add("penned-plain");
        touched.push(t);
        items.push(pen(t, rules[sel]));
      });
    });
  }
  return {
    items,
    remove() {
      items.forEach((a) => a.remove());
      touched.forEach((t) => t.classList.remove("penned-plain"));
    }
  };
}

// src/lite.js
var version = "0.1.1";
export {
  auto,
  colors,
  defaults,
  defineMark,
  definePen,
  families,
  group,
  marks,
  parse,
  pen,
  pens,
  prose,
  proseMarks,
  refresh,
  unpen,
  version
};
