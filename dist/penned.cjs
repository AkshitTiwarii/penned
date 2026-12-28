/*! penned | MIT License | Akshit Tiwari (https://akshittiwari.cv) */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  auto: () => auto,
  colors: () => colors,
  defaults: () => defaults,
  defineMark: () => defineMark,
  definePen: () => definePen,
  families: () => families,
  group: () => group,
  marks: () => marks,
  parse: () => parse,
  pen: () => pen,
  pens: () => pens,
  prose: () => prose,
  proseMarks: () => proseMarks,
  refresh: () => refresh,
  unpen: () => unpen,
  version: () => version
});
module.exports = __toCommonJS(index_exports);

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
  const out2 = [];
  for (let i = 0; i < count; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    let c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    let c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    if (p1[2] === "c" || !closed && i === 0) c1 = [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3];
    if (p2[2] === "c" || !closed && i === count - 1) c2 = [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3];
    out2.push([p1, c1, c2, p2]);
  }
  return out2;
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
  const out2 = pts.map((p) => p.slice());
  const p0 = pts[0], p1 = pts[1], q0 = pts[n - 1], q1 = pts[n - 2];
  const k = n - 1;
  out2[0][0] = p0[0] + (p1[0] - p0[0]) * Math.min(0.9, a * k);
  out2[0][1] = p0[1] + (p1[1] - p0[1]) * Math.min(0.9, a * k);
  out2[n - 1][0] = q0[0] + (q1[0] - q0[0]) * Math.min(0.9, b * k);
  out2[n - 1][1] = q0[1] + (q1[1] - q0[1]) * Math.min(0.9, b * k);
  return out2;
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
  const wob3 = Math.min(len * 8e-3, c.fs * 0.03) * c.rough;
  const n = len < c.fs * 2.2 ? 1 : len < c.fs * 7 ? 2 : len < c.fs * 16 ? 3 : 4;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const k = bow * Math.sin(Math.PI * t) + (i && i < n ? (c.r() - 0.5) * 2 * wob3 : 0);
    pts.push([x1 + (x2 - x1) * t + nx * k, y1 + (y2 - y1) * t + ny * k]);
  }
  return S(pts, extra);
}
function wave(c, x1, x2, y, amp, step, sharp2, extra) {
  const n = Math.max(2, Math.round((x2 - x1) / step));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = x1 + (x2 - x1) * i / n;
    const dir = i % 2 ? 1 : -1;
    const p = [x + (c.r() - 0.5) * step * 0.12 * c.rough, y + dir * amp * (0.85 + c.r() * 0.3)];
    if (sharp2 && i && i < n) p.push("c");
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
  const arc2 = (cx, cy, a0) => {
    for (let i = 0; i <= per; i++) {
      const a = a0 + Math.PI / 2 * (i / per);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  pts.push([x + w * 0.5, y]);
  arc2(x + w - r, y + r, -Math.PI / 2);
  arc2(x + w - r, y + h - r, 0);
  arc2(x + r, y + h - r, Math.PI / 2);
  arc2(x + r, y + r, Math.PI);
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
  const e = c.fs, y = L.base + e * 0.17, out2 = [];
  for (let x = L.x; x < L.x2 - e * 0.1; x += e * (0.62 + c.r() * 0.1)) {
    const x2 = Math.min(L.x2 + e * 0.04, x + e * (0.36 + c.r() * 0.08));
    out2.push(S([[x, y + jit(c, e * 0.025)], [x2, y + jit(c, e * 0.025)]]));
  }
  return out2;
}), { fit: "lines" });
M("dotted", "lines", "Dotted underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.19, out2 = [];
  for (let x = L.x + e * 0.05; x < L.x2; x += e * (0.3 + c.r() * 0.04)) {
    const yy = y + jit(c, e * 0.02);
    out2.push(S([[x, yy], [x + e * 0.03, yy + e * 0.01]], { w: 1.7, dot: true }));
  }
  return out2;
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
  const out2 = [S([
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
  if (c.o.note) out2.push(label(c, c.o.note, cx, y + d * 2.1 + (flip > 0 ? e * 0.15 : -e * 0.15), "middle", flip > 0 ? "below" : "above"));
  return out2;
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
  const e = c.fs, out2 = [], slant = e * 0.42 * dir;
  for (let x = L.x - Math.max(0, slant) + e * 0.05; x < L.x2 - Math.min(0, slant); x += e * (gap + c.r() * 0.04)) {
    const xa = clamp(x, L.x - e * 0.08, L.x2 + e * 0.08), xb = clamp(x + slant, L.x - e * 0.08, L.x2 + e * 0.08);
    const ya = L.bottom + e * 0.02 - (xa - x) / (slant || 1) * (L.bottom - L.top), yb = L.top - e * 0.02 + (x + slant - xb) / (slant || 1) * (L.bottom - L.top);
    out2.push(S([[xa + jit(c, e * 0.02), ya], [xb + jit(c, e * 0.02), yb]], { w: 0.7, o: 0.6 }));
  }
  return out2;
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
  const b = grow(c, 1.2), e = c.fs, t = e * 0.24, out2 = [];
  const sides = sideSet(c, ["left", "right", "top", "bottom"], ["left", "right"]);
  const u = e * 0.05;
  if (sides.includes("left")) out2.push(S([[b.x + t, b.y - u + jit(c, u)], [b.x - u, b.y - u, "c"], [b.x - u + jit(c, u), b.y2 + u, "c"], [b.x + t, b.y2 + u + jit(c, u)]]));
  if (sides.includes("right")) out2.push(S([[b.x2 - t, b.y - u + jit(c, u)], [b.x2 + u, b.y - u, "c"], [b.x2 + u + jit(c, u), b.y2 + u, "c"], [b.x2 - t, b.y2 + u + jit(c, u)]]));
  if (sides.includes("top")) out2.push(S([[b.x - u, b.y + t], [b.x - u, b.y - u, "c"], [b.x2 + u, b.y - u + jit(c, u), "c"], [b.x2 + u, b.y + t]]));
  if (sides.includes("bottom")) out2.push(S([[b.x - u, b.y2 - t], [b.x - u, b.y2 + u, "c"], [b.x2 + u, b.y2 + u + jit(c, u), "c"], [b.x2 + u, b.y2 - t]]));
  return out2;
});
M("brace", "brackets", "Curly braces", (c) => {
  const b = grow(c, 1.2), e = c.fs, out2 = [];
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
  if (sides.includes("left")) out2.push(one(b.x - e * 0.12, 1));
  if (sides.includes("right")) out2.push(one(b.x2 + e * 0.12, -1));
  return out2;
});
M("parens", "brackets", "Parentheses", (c) => {
  const b = grow(c, 1.2), e = c.fs, out2 = [];
  const one = (x, s) => S([[x + s * e * 0.2, b.y - e * 0.1], [x - s * e * 0.1 + jit(c, e * 0.03), b.cy], [x + s * e * 0.2, b.y2 + e * 0.1]]);
  const sides = sideSet(c, ["left", "right"], ["left", "right"]);
  if (sides.includes("left")) out2.push(one(b.x - e * 0.1, 1));
  if (sides.includes("right")) out2.push(one(b.x2 + e * 0.1, -1));
  return out2;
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
  const b = c.box, e = c.fs, out2 = [];
  const tick2 = (x, y, s) => S([[x + s * e * 0.13, y - e * 0.02], [x + s * e * 0.03, y + e * 0.14], [x + jit(c, e * 0.02), y + e * 0.33]], { w: 1.5 });
  const first = c.lines[0], last = c.lines[c.lines.length - 1];
  out2.push(tick2(first.x - e * 0.62, first.top, 1), tick2(first.x - e * 0.36, first.top, 1));
  out2.push(tick2(last.x2 + e * 0.2, last.top, 1), tick2(last.x2 + e * 0.46, last.top, 1));
  return out2;
});
M("shadow", "enclosures", "Shadow box", (c) => {
  const b = grow(c, 1.3), e = c.fs, out2 = boxLines(c, b, e * 0.06), d = e * 0.24;
  for (let x = b.x + d * 0.6; x < b.x2 + d * 0.5; x += e * 0.2) out2.push(S([[x + jit(c, e * 0.02), b.y2 + e * 0.04], [Math.min(x + d, b.x2 + d), b.y2 + Math.min(d, b.x2 + d - x)]], { w: 0.7 }));
  for (let y = b.y + d * 0.6; y < b.y2; y += e * 0.2) out2.push(S([[b.x2 + e * 0.04, y + jit(c, e * 0.02)], [b.x2 + d, y + d]], { w: 0.7 }));
  return out2;
});
M("stitch", "enclosures", "Dashed box", (c) => {
  const b = grow(c, 1.3), e = c.fs, out2 = [];
  const run = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / (e * 0.6)));
    for (let i = 0; i < n; i++) {
      const a = (i + 0.2) / n, z = (i + 0.8) / n;
      out2.push(S([[x1 + (x2 - x1) * a + jit(c, e * 0.015), y1 + (y2 - y1) * a + jit(c, e * 0.015)], [x1 + (x2 - x1) * z + jit(c, e * 0.015), y1 + (y2 - y1) * z + jit(c, e * 0.015)]]));
    }
  };
  run(b.x, b.y, b.x2, b.y);
  run(b.x2, b.y, b.x2, b.y2);
  run(b.x2, b.y2, b.x, b.y2);
  run(b.x, b.y2, b.x, b.y);
  return out2;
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
  const P2 = (along, side) => [cx + x * along * r + nx * side * r, cy + y * along * r + ny * side * r];
  const pts = [[a.sx, a.sy], P2(-1.6, 0.1), P2(0.2, 0.1), P2(1, -0.9), P2(0.1, -1.8), P2(-0.8, -0.9), P2(0.3, 0.05), P2(1.9, 0.15), [a.tx, a.ty]];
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
  const out2 = [S([[x - e * 0.2, L.base + e * 0.3], [x + jit(c, e * 0.02), L.base - e * 0.04, "c"], [x + e * 0.2, L.base + e * 0.3]])];
  if (c.o.note) out2.push(label(c, c.o.note, x, L.top - e * 0.12, "middle", "above"));
  return out2;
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
  const { e, x, y } = cornerPos(c), r = e * 0.24, out2 = [];
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + Math.PI * i / 3 + jit(c, 0.08);
    out2.push(S([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x - Math.cos(a) * r, y - Math.sin(a) * r]]));
  }
  return out2;
});
M("question", "notes", "Question mark", (c) => {
  const e = c.fs, b = c.box, L = c.lines[c.lines.length - 1], x = L.x2 + e * 0.5;
  return [
    S([[x - e * 0.2, L.top + e * 0.2], [x - e * 0.05, L.top + e * 0.02], [x + e * 0.19, L.top + e * 0.13], [x + e * 0.13, L.top + e * 0.36], [x, L.top + e * 0.5], [x + jit(c, e * 0.02), L.base - e * 0.26]], { w: 1.2 }),
    S([[x, L.base - e * 0.04], [x + e * 0.02, L.base - e * 0.02]], { w: 1.8, dot: true })
  ];
});
M("exclaim", "notes", "Exclamation marks", (c) => {
  const e = c.fs, L = c.lines[c.lines.length - 1], out2 = [];
  for (let i = 0; i < 2; i++) {
    const x = L.x2 + e * (0.36 + i * 0.3), lean = e * (0.05 + i * 0.07);
    out2.push(S([[x + lean, L.top + e * 0.02], [x + lean * 0.35 + jit(c, e * 0.02), L.base - e * 0.26]], { w: 1.3 }));
    out2.push(S([[x, L.base - e * 0.04], [x + e * 0.02, L.base - e * 0.02]], { w: 1.9, dot: true }));
  }
  return out2;
});
var spokes = (c, a0, a1, n, gapK) => {
  const b = grow(c), e = c.fs, out2 = [];
  const rx = b.w / 2 + e * gapK, ry = b.h / 2 + e * gapK * 0.85;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / Math.max(1, n - (a1 - a0 >= TAU - 0.01 ? 0 : 1)) + jit(c, 0.03);
    const cs = Math.cos(a), sn = Math.sin(a);
    const x = b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.6) * rx, y = b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.6) * ry;
    const len = e * (i % 2 ? 0.3 : 0.46) * (0.9 + c.r() * 0.2);
    out2.push(S([[x, y], [x + cs * len, y + sn * len]]));
  }
  return out2;
};
M("rays", "accents", "Rays", (c) => spokes(c, Math.PI * 1.12, Math.PI * 1.88, clamp(Math.round(c.box.w / (c.fs * 0.8)), 5, 13), 0.3));
M("pop", "accents", "Pop lines", (c) => spokes(c, 0, TAU, clamp(Math.round((c.box.w + c.box.h) / (c.fs * 0.55)), 10, 26), 0.36));
M("accent", "accents", "Accent", (c) => {
  const e = c.fs, b = c.box, out2 = [];
  const sides = /both/.test(c.o.side || "") ? [1, -1] : [/left/.test(c.o.side || "") ? -1 : 1];
  sides.forEach((s) => {
    const ox = s > 0 ? b.x2 + e * 0.02 : b.x - e * 0.02, oy = b.y + e * 0.1;
    [[-80, 0.4], [-47, 0.56], [-14, 0.4]].forEach(([deg, len]) => {
      const a = (deg + jit(c, 4)) * Math.PI / 180, cs = Math.cos(a) * s, sn = Math.sin(a);
      out2.push(S([[ox + cs * e * 0.2, oy + sn * e * 0.2], [ox + cs * e * (0.2 + len), oy + sn * e * (0.2 + len)]], { w: 1.1 }));
    });
  });
  return out2;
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
  const e = c.fs, b = c.box, right = c.o.side === "right", out2 = [];
  [[0.2, 0.8], [0.52, 1.25], [0.82, 0.6]].forEach(([t, len]) => {
    const y = b.y + b.h * t + jit(c, e * 0.03);
    const x = right ? b.x2 + e * 0.3 : b.x - e * 0.3, d = right ? 1 : -1;
    out2.push(line(c, x + d * len * e, y, x, y));
  });
  return out2;
}, { side: true });
M("confetti", "accents", "Confetti", (c) => {
  const b = grow(c), e = c.fs, out2 = [];
  const n = clamp(Math.round((b.w + b.h) / (e * 0.62)), 9, 22);
  for (let i = 0; i < n; i++) {
    const a = TAU * (i + c.r() * 0.6) / n, d = 0.5 + c.r() * 0.45;
    const x = b.cx + Math.cos(a) * (b.w / 2 + e * d), y = b.cy + Math.sin(a) * (b.h / 2 + e * d * 0.8);
    const t = i % 4, ra = c.r() * Math.PI, l = e * 0.13;
    if (t === 0) out2.push(S([[x, y], [x + e * 0.02, y + e * 0.01]], { w: 1.8, dot: true }));
    else if (t === 1) out2.push(S([[x - Math.cos(ra) * l, y - Math.sin(ra) * l], [x + Math.cos(ra) * l, y + Math.sin(ra) * l]]));
    else if (t === 2) out2.push(S([[x - l, y], [x - l * 0.3, y - l * 0.7], [x + l * 0.3, y + l * 0.7], [x + l, y]]));
    else out2.push(loop(c, x, y, e * 0.08, e * 0.08, 1.05, null, 2));
  }
  return out2;
});
M("buzz", "accents", "Buzz", (c) => {
  const b = grow(c), e = c.fs, out2 = [];
  [1, -1].forEach((s) => {
    [0.25, 0.55].forEach((g, i) => {
      const x = (s > 0 ? b.x2 : b.x) + s * e * g, hh = b.h * (0.34 + i * 0.14);
      out2.push(S([[x - s * e * 0.06, b.cy - hh], [x + s * e * 0.1 + jit(c, e * 0.02), b.cy], [x - s * e * 0.06, b.cy + hh]]));
    });
  });
  return out2;
});

// src/kit.js
var seg = (x1, y1, x2, y2, extra) => S([[x1, y1], [x2, y2]], extra);
var dotAt = (c, x, y, w = 1.7, extra) => S([[x, y], [x + c.fs * 0.03, y + c.fs * 0.01]], Object.assign({ w, dot: true }, extra));
var circ = (c, x, y, r, extra) => loop(c, x, y, r, r, 1.06, extra, 2);
var poly = (pts, extra) => S(pts.map((p) => [p[0], p[1], "c"]), Object.assign({ closed: true }, extra));
function arc(cx, cy, rx, ry, a0, a1, n = 6) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return pts;
}
var ell = (cx, cy, rx, ry, n = 16, a0 = -Math.PI / 2) => arc(cx, cy, rx, ry, a0, a0 + TAU - TAU / n, n - 1);
function zig(c, x1, y1, x2, y2, amp, step, sharp2) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const n = Math.max(2, Math.round(len / step));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp * (0.85 + c.r() * 0.3);
    const p = [x1 + (x2 - x1) * t + nx * k, y1 + (y2 - y1) * t + ny * k];
    if (sharp2 && i && i < n) p.push("c");
    pts.push(p);
  }
  return pts;
}
function coil(c, x1, x2, y, rx, ry, pitch) {
  const n = Math.max(1, Math.round((x2 - x1) / pitch)), a = (x2 - x1) / (TAU * n);
  const pts = [];
  for (let k = 0; k <= n * 8; k++) {
    const t = k * Math.PI / 4;
    pts.push([x1 + a * t - rx * Math.sin(t) * (0.9 + c.r() * 0.2), y + ry * Math.cos(t) * (0.9 + c.r() * 0.2)]);
  }
  return pts;
}
function dashSeg(c, x1, y1, x2, y2, step, extra) {
  const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / step)), j = () => (c.r() - 0.5) * c.fs * 0.03 * c.rough;
  const out2 = [];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.2) / n, z = (i + 0.8) / n;
    out2.push(S([[x1 + (x2 - x1) * a + j(), y1 + (y2 - y1) * a + j()], [x1 + (x2 - x1) * z + j(), y1 + (y2 - y1) * z + j()]], extra));
  }
  return out2;
}
function dotSeg(c, x1, y1, x2, y2, step, w = 1.6, extra) {
  const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / step));
  const out2 = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out2.push(dotAt(c, x1 + (x2 - x1) * t + (c.r() - 0.5) * c.fs * 0.03 * c.rough, y1 + (y2 - y1) * t + (c.r() - 0.5) * c.fs * 0.03 * c.rough, w, extra));
  }
  return out2;
}
function dashPath(pts, every = 3, gap = 1, extra) {
  const out2 = [];
  for (let i = 0; i + every - 1 < pts.length; i += every - 1 + gap) out2.push(S(pts.slice(i, i + every), extra));
  return out2;
}
var plus = (c, x, y, r, extra) => [seg(x - r, y, x + r, y, extra), seg(x, y - r, x, y + r, extra)];
var ex = (c, x, y, r, extra) => [seg(x - r, y - r, x + r, y + r, extra), seg(x + r, y - r, x - r, y + r, extra)];
function aster(c, x, y, r, extra) {
  const out2 = [];
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + Math.PI * i / 3 + (c.r() - 0.5) * 0.16 * c.rough;
    out2.push(seg(x + Math.cos(a) * r, y + Math.sin(a) * r, x - Math.cos(a) * r, y - Math.sin(a) * r, extra));
  }
  return out2;
}
function qmark(c, x, top, base) {
  const e = c.fs;
  return [
    S([[x - e * 0.2, top + e * 0.2], [x - e * 0.05, top + e * 0.02], [x + e * 0.19, top + e * 0.13], [x + e * 0.13, top + e * 0.36], [x, top + e * 0.5], [x, base - e * 0.26]], { w: 1.2 }),
    dotAt(c, x, base - e * 0.04, 1.8)
  ];
}
function emark(c, x, top, base, lean = 0) {
  return [S([[x + lean, top + c.fs * 0.02], [x + lean * 0.35, base - c.fs * 0.26]], { w: 1.3 }), dotAt(c, x, base - c.fs * 0.04, 1.9)];
}
var tick = (c, x, y, s, extra) => S([[x - s * 0.34, y - s * 0.3], [x, y, "c"], [x + s * 0.66, y - s * 0.78]], Object.assign({ w: 1.25 }, extra));
function place(ox, oy, s, deg = 0, mirror = 1) {
  const a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
  return (pts) => pts.map((p) => {
    const x = p[0] * s * mirror, y = p[1] * s;
    const q = [ox + x * cs - y * sn, oy + x * sn + y * cs];
    if (p[2]) q.push(p[2]);
    return q;
  });
}
function bend(a, m, b, n = 8) {
  const cx = 2 * m[0] - (a[0] + b[0]) / 2, cy = 2 * m[1] - (a[1] + b[1]) / 2, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]);
  }
  return pts;
}
function tip(c, pts, size, extra) {
  const n = pts.length, p = pts[n - 1], q = pts[n - 2];
  return head(c, p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]), size, extra);
}
var noteWidth = (text, size) => String(text).length * size * 0.42;
var rect = (x, y, x2, y2) => [[x, y], [x2, y], [x2, y2], [x, y2]];

// src/marks-text.js
var LINES = { fit: "lines" };
var BACK = { fit: "lines", back: true };
var TINT = { fit: "lines", back: true, tint: true };
M("triple", "lines", "Triple underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.13;
  return [0, 1, 2].map((i) => i % 2 ? line(c, L.x2 + e * 0.03, y + i * e * 0.13, L.x + e * (0.02 + c.r() * 0.14), y + i * e * 0.13 + jit(c, e * 0.02)) : line(c, L.x - e * 0.04, y + i * e * 0.13 + jit(c, e * 0.02), L.x2 + e * 0.05 - (i ? e * c.r() * 0.2 : 0), y + i * e * 0.13));
}), LINES);
M("thick", "lines", "Bold underline", (c) => each(c, (L) => line(c, L.x - c.fs * 0.03, L.base + c.fs * 0.2, L.x2 + c.fs * 0.03, L.base + c.fs * 0.19 + jit(c, c.fs * 0.02), { abs: c.fs * 0.15, thick: true, o: 0.92 }, 0.5)), LINES);
M("taper", "lines", "Brush stroke", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.1, x1 = L.x - e * 0.04, x2 = L.x2 + e * 0.12, m = (x1 + x2) / 2;
  return S([[x1, y + e * 0.01, "c"], [m, y + jit(c, e * 0.02)], [x2, y + e * 0.07, "c"], [m, y + e * 0.12], [x1 + e * 0.04, y + e * 0.18, "c"], [x1 - e * 0.03, y + e * 0.09]], { fill: true, closed: true, o: 0.92 });
}), LINES);
M("curve", "lines", "Curved underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.1;
  return S([[L.x - e * 0.02, y], [(L.x + L.x2) / 2 + jit(c, e * 0.2), y + e * 0.1 + Math.min(e * 0.18, L.w * 0.05)], [L.x2 + e * 0.02, y - e * 0.01]]);
}), LINES);
M("squiggle", "lines", "Spell-check squiggle", (c) => each(c, (L) => wave(c, L.x, L.x2, L.base + c.fs * 0.2, c.fs * 0.045, c.fs * 0.13, false, { w: 0.8 })), LINES);
M("double-wavy", "lines", "Double wavy underline", (c) => each(c, (L) => [0, 1].map((i) => wave(c, L.x - c.fs * 0.03, L.x2 + c.fs * 0.03, L.base + c.fs * (0.17 + i * 0.16), c.fs * 0.05, c.fs * 0.3, false))), LINES);
M("coil", "lines", "Coil underline", (c) => each(c, (L) => S(coil(c, L.x, L.x2, L.base + c.fs * 0.25, c.fs * 0.13, c.fs * 0.1, c.fs * 0.34), { w: 0.85 })), LINES);
M("braid", "lines", "Braided underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.22, n = Math.max(2, Math.round(L.w / (e * 0.3))) * 2, a = [], b = [];
  for (let i = 0; i <= n; i++) {
    const x = L.x + L.w * i / n, k = Math.sin(Math.PI * i / 2) * e * 0.07;
    a.push([x, y + k]);
    b.push([x, y - k]);
  }
  return [S(a, { w: 0.85 }), S(b, { w: 0.85 })];
}), LINES);
M("dashdot", "lines", "Dash and dot underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.18, out2 = [];
  for (let x = L.x; x < L.x2 - e * 0.2; x += e * 0.84) {
    out2.push(seg(x, y + jit(c, e * 0.02), Math.min(L.x2, x + e * 0.42), y + jit(c, e * 0.02)));
    if (x + e * 0.63 < L.x2) out2.push(dotAt(c, x + e * 0.63, y, 1.6));
  }
  return out2;
}), LINES);
M("trail", "lines", "Trailing dashes", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.18, n = clamp(Math.round(L.w / (e * 0.55)), 4, 12), q = 0.8, out2 = [];
  let sum = 0;
  for (let i = 0; i < n; i++) sum += Math.pow(q, i) * 1.35;
  const u = L.w / sum;
  let x = L.x;
  for (let i = 0; i < n; i++) {
    const d = Math.pow(q, i) * u;
    if (d < e * 0.1) out2.push(dotAt(c, x + d * 0.4, y, 1.5));
    else out2.push(seg(x, y + jit(c, e * 0.02), x + d, y + jit(c, e * 0.02)));
    x += d * 1.35;
  }
  return out2;
}), LINES);
M("ticks", "lines", "Ruler underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.15, out2 = [line(c, L.x - e * 0.03, y, L.x2 + e * 0.03, y)];
  const n = Math.max(2, Math.round(L.w / (e * 0.36)));
  for (let i = 0; i <= n; i++) {
    const x = L.x + L.w * i / n;
    out2.push(seg(x, y, x + jit(c, e * 0.015), y + e * (i % 2 ? 0.1 : 0.17), { w: 0.75 }));
  }
  return out2;
}), LINES);
M("rail", "lines", "Railway underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.14, out2 = [line(c, L.x - e * 0.03, y, L.x2 + e * 0.03, y, { w: 0.85 }), line(c, L.x - e * 0.03, y + e * 0.15, L.x2 + e * 0.03, y + e * 0.15, { w: 0.85 })];
  const n = Math.max(2, Math.round(L.w / (e * 0.3)));
  for (let i = 0; i <= n; i++) {
    const x = L.x + L.w * i / n;
    out2.push(seg(x + jit(c, e * 0.02), y - e * 0.04, x + jit(c, e * 0.02), y + e * 0.19, { w: 0.7 }));
  }
  return out2;
}), LINES);
M("scallop", "lines", "Scalloped underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.1, n = Math.max(2, Math.round(L.w / (e * 0.62))), st = L.w / n, pts = [];
  for (let i = 0; i < n; i++) pts.push([L.x + st * i, y, "c"], [L.x + st * (i + 0.2), y + e * 0.17], [L.x + st * (i + 0.5), y + e * 0.23 + jit(c, e * 0.015)], [L.x + st * (i + 0.8), y + e * 0.17]);
  pts.push([L.x2, y, "c"]);
  return S(pts);
}), LINES);
M("castle", "lines", "Square wave underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.27))), st = L.w / n, pts = [];
  for (let i = 0; i < n; i++) {
    const yy = y + (i % 2 ? -1 : 1) * e * 0.05;
    pts.push([L.x + st * i, yy, "c"], [L.x + st * (i + 1), yy + jit(c, e * 0.012), "c"]);
  }
  return S(pts);
}), LINES);
M("sawtooth", "lines", "Sawtooth underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.3))), st = L.w / n, pts = [];
  for (let i = 0; i < n; i++) pts.push([L.x + st * i, y + e * 0.06, "c"], [L.x + st * (i + 1), y - e * 0.07 + jit(c, e * 0.012), "c"]);
  pts.push([L.x2, y + e * 0.06, "c"]);
  return S(pts);
}), LINES);
M("bunting", "lines", "Bunting", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.12, sag = Math.min(e * 0.12, L.w * 0.04), cx = (L.x + L.x2) / 2;
  const at = (x) => y + sag * 4 * ((x - L.x) / L.w) * (1 - (x - L.x) / L.w);
  const out2 = [S([[L.x - e * 0.05, y], [cx, y + sag], [L.x2 + e * 0.05, y]], { w: 0.8 })];
  const n = Math.max(2, Math.round(L.w / (e * 0.5)));
  for (let i = 0; i < n; i++) {
    const x = L.x + L.w * (i + 0.5) / n, yy = at(x);
    out2.push(poly([[x - e * 0.11, yy], [x + e * 0.11, yy], [x + jit(c, e * 0.02), yy + e * 0.2]], { w: 0.85 }));
  }
  return out2;
}), LINES);
M("beads", "lines", "Beaded underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.55))), out2 = [];
  let px = L.x - e * 0.04;
  for (let i = 0; i < n; i++) {
    const x = L.x + L.w * (i + 0.5) / n;
    out2.push(seg(px, y + jit(c, e * 0.015), x - e * 0.08, y + jit(c, e * 0.015)), circ(c, x, y, e * 0.075, { w: 0.85 }));
    px = x + e * 0.08;
  }
  out2.push(seg(px, y, L.x2 + e * 0.04, y + jit(c, e * 0.015)));
  return out2;
}), LINES);
M("chain", "lines", "Chain underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.21, n = Math.max(2, Math.round(L.w / (e * 0.44))), out2 = [];
  for (let i = 0; i < n; i++) out2.push(loop(c, L.x + L.w * (i + 0.5) / n, y + jit(c, e * 0.01), L.w / n * 0.56, e * (i % 2 ? 0.05 : 0.09), 1.04, { w: 0.75 }, 2));
  return out2;
}), LINES);
M("stitches", "lines", "Cross-stitch underline", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.2, n = Math.max(2, Math.round(L.w / (e * 0.32))), out2 = [];
  for (let i = 0; i <= n; i++) out2.push(...ex(c, L.x + L.w * i / n, y + jit(c, e * 0.015), e * 0.065, { w: 0.85 }));
  return out2;
}), LINES);
M("grass", "lines", "Grass", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.3, out2 = [];
  for (let x = L.x; x <= L.x2; x += e * (0.15 + c.r() * 0.07)) out2.push(seg(x, y, x + jit(c, e * 0.07), y - e * (0.1 + c.r() * 0.15), { w: 0.7 }));
  return out2;
}), LINES);
M("ground", "lines", "Ground line", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.14, out2 = [line(c, L.x - e * 0.06, y, L.x2 + e * 0.06, y)];
  for (let x = L.x + e * 0.1; x <= L.x2 + e * 0.04; x += e * 0.21) out2.push(seg(x, y + e * 0.02, x - e * 0.11 + jit(c, e * 0.015), y + e * 0.15, { w: 0.7 }));
  return out2;
}), LINES);
M("pulse", "lines", "Heartbeat line", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.27, cx = (L.x + L.x2) / 2;
  if (L.w < e * 1.8) return line(c, L.x, y, L.x2, y);
  return S([[L.x - e * 0.04, y], [cx - e * 0.48, y + jit(c, e * 0.01), "c"], [cx - e * 0.33, y - e * 0.1, "c"], [cx - e * 0.17, y + e * 0.2, "c"], [cx, y - e * 0.2, "c"], [cx + e * 0.15, y + e * 0.08, "c"], [cx + e * 0.27, y, "c"], [L.x2 + e * 0.04, y + jit(c, e * 0.01)]]);
}), LINES);
M("flourish", "lines", "Flourish", (c) => each(c, (L) => {
  const e = c.fs, y = L.base + e * 0.2, x1 = L.x, x2 = L.x2;
  return S([
    [x1 + e * 0.1, y - e * 0.12],
    [x1 - e * 0.02, y - e * 0.2],
    [x1 - e * 0.15, y - e * 0.1],
    [x1 - e * 0.1, y + e * 0.02],
    [x1 + e * 0.12, y],
    [(x1 + x2) / 2, y + jit(c, e * 0.02)],
    [x2 - e * 0.12, y],
    [x2 + e * 0.1, y - e * 0.02],
    [x2 + e * 0.15, y + e * 0.1],
    [x2 + e * 0.02, y + e * 0.2],
    [x2 - e * 0.1, y + e * 0.12]
  ]);
}), LINES);
M("flick", "lines", "Underline with a flick", (c) => each(c, (L, i) => {
  const e = c.fs, y = L.base + e * 0.17;
  if (i < c.lines.length - 1) return line(c, L.x - e * 0.04, y, L.x2 + e * 0.04, y);
  return S([[L.x - e * 0.04, y + e * 0.02], [(L.x + L.x2) / 2, y + jit(c, e * 0.02)], [L.x2 + e * 0.06, y - e * 0.01, "c"], [L.x2 + e * 0.34, y - e * 0.46]]);
}), LINES);
M("measure", "lines", "Measure line", (c) => {
  const e = c.fs, b = c.box, y = b.y2 + e * 0.12;
  const out2 = [seg(b.x, y - e * 0.12, b.x, y + e * 0.12), line(c, b.x, y, b.x2, y), seg(b.x2, y - e * 0.12, b.x2, y + e * 0.12)];
  if (c.o.note) out2.push(label(c, c.o.note, b.cx, y + e * 0.12, "middle", "below"));
  return out2;
}, { note: true, sample: "120 px" });
M("rules", "lines", "Rules above and below", (c) => {
  const e = c.fs, b = c.box;
  return [line(c, b.x - e * 0.06, b.y - e * 0.12 + jit(c, e * 0.02), b.x2 + e * 0.06, b.y - e * 0.13), line(c, b.x2 + e * 0.06, b.y2 + e * 0.02, b.x - e * 0.06, b.y2 + e * 0.03 + jit(c, e * 0.02))];
});
var thickLine = (c, L, y, h, o, dx = 0.12) => line(c, L.x - c.fs * dx, y + jit(c, c.fs * 0.02), L.x2 + c.fs * dx, y + jit(c, c.fs * 0.02), { abs: h, thick: true, o }, 0.5);
var fill = (pts, o = 0.5) => S(pts, { fill: true, closed: true, o });
var sharp = (pts) => pts.map((p) => [p[0], p[1], "c"]);
M("offset", "highlights", "Block with a shadow", (c) => each(c, (L) => {
  const e = c.fs, x1 = L.x - e * 0.14, x2 = L.x2 + e * 0.14, y1 = L.mid - e * 0.6, y2 = L.mid + e * 0.6, d = e * 0.13;
  return [fill(sharp([[x2, y1 + d], [x2 + d, y1 + d], [x2 + d, y2 + d], [x1 + d, y2 + d], [x1 + d, y2], [x2, y2]]), 0.95), fill(sharp(rect(x1, y1, x2, y2)), 0.45)];
}), TINT);
M("underlight", "highlights", "Highlighter underline", (c) => each(c, (L) => thickLine(c, L, L.base + c.fs * 0.13, c.fs * 0.2, 0.75, 0.04)), TINT);
M("sweep", "highlights", "Double sweep", (c) => each(c, (L) => {
  const e = c.fs;
  return [
    line(c, L.x - e * 0.16, L.mid - e * 0.2, L.x2 + e * 0.1, L.mid - e * 0.22 + jit(c, e * 0.02), { abs: e * 0.66, thick: true, o: 0.34 }, 0.5),
    line(c, L.x2 + e * 0.18, L.mid + e * 0.22, L.x - e * 0.08, L.mid + e * 0.24 + jit(c, e * 0.02), { abs: e * 0.66, thick: true, o: 0.34 }, 0.5)
  ];
}), TINT);
M("block", "highlights", "Block", (c) => each(c, (L) => fill(sharp(rect(L.x - c.fs * 0.12, L.mid - c.fs * 0.6, L.x2 + c.fs * 0.12, L.mid + c.fs * 0.6)))), TINT);
M("skew", "highlights", "Slanted block", (c) => each(c, (L) => {
  const e = c.fs, s = e * 0.2;
  return fill(sharp([[L.x - e * 0.12 + s, L.mid - e * 0.6], [L.x2 + e * 0.14 + s, L.mid - e * 0.6], [L.x2 + e * 0.14 - s, L.mid + e * 0.6], [L.x - e * 0.12 - s, L.mid + e * 0.6]]));
}), TINT);
M("pillfill", "highlights", "Pill", (c) => each(c, (L) => fill(roundRect(L.x - c.fs * 0.4, L.mid - c.fs * 0.64, L.w + c.fs * 0.8, c.fs * 1.28, c.fs * 0.64))), TINT);
M("glow", "highlights", "Glow", (c) => each(c, (L) => [1.25, 1, 0.75].map((k) => fill(ell((L.x + L.x2) / 2, L.mid, L.w / 2 * (0.75 + k * 0.25) + c.fs * 0.38 * k, c.fs * 0.78 * k, 18), 0.17))), TINT);
M("stripes", "highlights", "Ruled fill", (c) => each(c, (L) => [0, 1, 2, 3, 4].map((i) => line(c, L.x - c.fs * 0.06, L.top + L.h * i / 4 + jit(c, c.fs * 0.015), L.x2 + c.fs * 0.06, L.top + L.h * i / 4, { w: 0.7, o: 0.6 }))), BACK);
M("bars", "highlights", "Upright hatching", (c) => each(c, (L) => {
  const e = c.fs, out2 = [];
  for (let x = L.x - e * 0.03; x <= L.x2 + e * 0.05; x += e * (0.15 + c.r() * 0.03)) out2.push(seg(x + jit(c, e * 0.02), L.top - e * 0.03, x + jit(c, e * 0.02), L.bottom + e * 0.03, { w: 0.7, o: 0.6 }));
  return out2;
}), BACK);
M("dots", "highlights", "Dotted fill", (c) => each(c, (L) => {
  const e = c.fs, out2 = [];
  [0.04, 0.34, 0.64, 0.94].forEach((t, r) => {
    for (let x = L.x - e * 0.02 + (r % 2 ? e * 0.12 : 0); x <= L.x2 + e * 0.04; x += e * 0.24) out2.push(dotAt(c, x, L.top + L.h * t, 1.15, { o: 0.65 }));
  });
  return out2;
}), BACK);
M("waves", "highlights", "Wavy fill", (c) => each(c, (L) => [0.08, 0.5, 0.92].map((t) => wave(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.top + L.h * t, c.fs * 0.07, c.fs * 0.3, false, { w: 0.7, o: 0.6 }))), BACK);
M("loopfill", "highlights", "Loopy fill", (c) => each(c, (L) => S(coil(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.mid, c.fs * 0.26, c.fs * 0.5, c.fs * 0.3), { w: 0.7, o: 0.6 })), BACK);
M("sticky", "highlights", "Sticky note", (c) => {
  const b = grow(c, 1), e = c.fs, x1 = b.x - e * 0.4, x2 = b.x2 + e * 0.4, y1 = b.y - e * 0.34, y2 = b.y2 + e * 0.34, f = e * 0.36, deg = -1.5 + jit(c, 1);
  const r = (pts) => rot(sharp(pts), b.cx, b.cy, deg);
  return [fill(r([[x1, y1], [x2, y1], [x2, y2 - f], [x2 - f, y2], [x1, y2]]), 0.5), fill(r([[x2, y2 - f], [x2 - f, y2], [x2 - f, y2 - f]]), 0.3)];
}, { back: true, tint: true });
M("ribbon", "highlights", "Ribbon", (c) => each(c, (L) => {
  const e = c.fs, x1 = L.x - e * 0.55, x2 = L.x2 + e * 0.55, y1 = L.mid - e * 0.62, y2 = L.mid + e * 0.62, n = e * 0.24;
  return fill(rot(sharp([[x1, y1], [x2, y1], [x2 - n, L.mid], [x2, y2], [x1, y2], [x1 + n, L.mid]]), (x1 + x2) / 2, L.mid, jit(c, 1)));
}), TINT);
M("tagfill", "highlights", "Tag", (c) => each(c, (L) => {
  const e = c.fs, x1 = L.x - e * 0.2, x2 = L.x2 + e * 0.28, y1 = L.mid - e * 0.62, y2 = L.mid + e * 0.62;
  return fill(sharp([[x1 - e * 0.44, L.mid], [x1, y1], [x2, y1], [x2, y2], [x1, y2]]));
}), TINT);
M("torn", "highlights", "Torn paper", (c) => each(c, (L) => {
  const e = c.fs, x1 = L.x - e * 0.22, x2 = L.x2 + e * 0.22, y1 = L.mid - e * 0.62, y2 = L.mid + e * 0.62, pts = [];
  const n = Math.max(3, Math.round((x2 - x1) / (e * 0.2)));
  for (let i = 0; i <= n; i++) pts.push([x1 + (x2 - x1) * i / n, y1 + (c.r() - 0.5) * e * 0.13, "c"]);
  for (let i = n; i >= 0; i--) pts.push([x1 + (x2 - x1) * i / n, y2 + (c.r() - 0.5) * e * 0.13, "c"]);
  return fill(pts);
}), TINT);
M("edge", "highlights", "Bar and tint", (c) => each(c, (L) => {
  const e = c.fs, x1 = L.x - e * 0.2;
  return [fill(sharp(rect(x1, L.mid - e * 0.62, L.x2 + e * 0.16, L.mid + e * 0.62)), 0.3), fill(sharp(rect(x1 - e * 0.12, L.mid - e * 0.62, x1, L.mid + e * 0.62)), 0.95)];
}), TINT);
M("drybrush", "highlights", "Dry brush", (c) => each(c, (L) => [0, 1, 2, 3, 4].map((i) => {
  const e = c.fs, y = L.mid - e * 0.44 + i * e * 0.22;
  return line(c, L.x - e * (0.02 + c.r() * 0.3), y + jit(c, e * 0.02), L.x2 + e * (0.02 + c.r() * 0.34), y + jit(c, e * 0.02), { abs: e * 0.23, thick: true, o: 0.5 }, 0.5);
})), TINT);
M("starfill", "highlights", "Burst behind", (c) => fill(burstPts(c)), { back: true, tint: true });
M("cloudfill", "highlights", "Cloud behind", (c) => fill(cloudPts(c)), { back: true, tint: true });
M("zigzag-strike", "strikes", "Zigzag strike", (c) => each(c, (L) => wave(c, L.x - c.fs * 0.06, L.x2 + c.fs * 0.06, L.mid, c.fs * 0.13, c.fs * 0.22, true)), LINES);
M("loop-strike", "strikes", "Looped strike", (c) => each(c, (L) => S(coil(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.mid, c.fs * 0.17, c.fs * 0.2, c.fs * 0.42), { w: 0.9 })), LINES);
M("dashed-strike", "strikes", "Dashed strike", (c) => each(c, (L) => dashSeg(c, L.x - c.fs * 0.06, L.mid, L.x2 + c.fs * 0.06, L.mid, c.fs * 0.5)), LINES);
M("dotted-strike", "strikes", "Dotted strike", (c) => each(c, (L) => dotSeg(c, L.x, L.mid, L.x2, L.mid, c.fs * 0.26, 1.7)), LINES);
M("heavy-strike", "strikes", "Heavy strike", (c) => each(c, (L) => thickLine(c, L, L.mid, c.fs * 0.17, 0.92, 0.08)), LINES);
M("xxx", "strikes", "Typewriter x-out", (c) => each(c, (L) => {
  const e = c.fs, n = Math.max(1, Math.round(L.w / (e * 0.5))), out2 = [];
  for (let i = 0; i < n; i++) out2.push(...ex(c, L.x + L.w * (i + 0.5) / n, L.mid + jit(c, e * 0.03), e * 0.2));
  return out2;
}), LINES);
M("scribble-out", "strikes", "Scribbled out", (c) => each(c, (L) => [S(coil(c, L.x - c.fs * 0.05, L.x2 + c.fs * 0.05, L.mid, c.fs * 0.24, c.fs * 0.44, c.fs * 0.3), { w: 0.85 })]), LINES);
M("hatch-out", "strikes", "Hatched out", (c) => each(c, (L) => hatchLines(c, L, 1, 0.2).map((s) => Object.assign(s, { w: 0.85, o: 1 }))), LINES);
M("no", "strikes", "No sign", (c) => {
  const b = grow(c), e = c.fs, rx = b.w / 2 + e * 0.34, ry = b.h / 2 + e * 0.2, k = Math.SQRT1_2 * 0.96;
  return [ring(c, 1.08), line(c, b.cx - rx * k, b.cy - ry * k, b.cx + rx * k, b.cy + ry * k)];
});
M("void", "strikes", "Boxed and crossed", (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return [...boxLines(c, b, e * 0.1), line(c, b.x, b.y, b.x2, b.y2, { w: 0.85 }), line(c, b.x2, b.y, b.x, b.y2, { w: 0.85 })];
});
M("correct", "strikes", "Correction", (c) => {
  const e = c.fs, F = c.lines[0];
  const out2 = each(c, (L) => line(c, L.x - e * 0.08, L.mid + e * 0.03 + jit(c, e * 0.03), L.x2 + e * 0.08, L.mid - e * 0.03 + jit(c, e * 0.03)));
  out2.push(label(c, c.o.note || "fix", (F.x + F.x2) / 2, F.top - e * 0.14, "middle", "above"));
  return out2;
}, { note: true, sample: "fixed" });
M("zorro", "strikes", "Z strike", (c) => {
  const b = c.box, e = c.fs;
  return S([[b.x - e * 0.06, b.y + e * 0.06], [b.x2 + e * 0.06, b.y + e * 0.02 + jit(c, e * 0.03), "c"], [b.x - e * 0.04, b.y2 - e * 0.04 + jit(c, e * 0.03), "c"], [b.x2 + e * 0.1, b.y2 - e * 0.08]]);
});

// src/marks-shapes.js
var out = (b, d, dx = 0) => ({ x: b.x - d - dx, y: b.y - d, x2: b.x2 + d + dx, y2: b.y2 + d, w: b.w + (d + dx) * 2, h: b.h + d * 2, cx: b.cx, cy: b.cy });
var room = (c, dx = 0.15) => out(grow(c, 1.5), 0, c.fs * dx);
var wob = (c, pts, k = 0.025) => pts.map((p) => [p[0] + jit(c, c.fs * k), p[1] + jit(c, c.fs * k), p[2]].filter((v) => v !== void 0));
function sell(cx, cy, rx, ry, n, pow = 2.5, a0 = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + TAU * i / n, cs = Math.cos(a), sn = Math.sin(a);
    pts.push([cx + Math.sign(cs) * Math.pow(Math.abs(cs), 2 / pow) * rx, cy + Math.sign(sn) * Math.pow(Math.abs(sn), 2 / pow) * ry]);
  }
  return pts;
}
var radii = (c) => {
  const b = grow(c), e = c.fs;
  return { b, e, rx: b.w / 2 + e * 0.36, ry: b.h / 2 + e * 0.22 };
};
M("scrawl", "enclosures", "Scrawled circle", (c) => {
  const { b, e, rx, ry } = radii(c);
  return [0, 1, 2].map((i) => loop(c, b.cx + jit(c, e * 0.08), b.cy + jit(c, e * 0.05), rx * (0.96 + i * 0.045), ry * (0.92 + i * 0.09), 1.04, { w: 0.85 }));
});
M("dashed-circle", "enclosures", "Dashed circle", (c) => {
  const { b, e, rx, ry } = radii(c), n = Math.max(16, Math.round((rx + ry) * 4.2 / (e * 0.17)));
  const pts = wob(c, sell(b.cx, b.cy, rx, ry, n), 0.015);
  pts.push(pts[0]);
  return dashPath(pts, 3, 1);
});
M("dotted-circle", "enclosures", "Dotted circle", (c) => {
  const { b, e, rx, ry } = radii(c), n = Math.max(12, Math.round((rx + ry) * 4.2 / (e * 0.27)));
  return sell(b.cx, b.cy, rx, ry, n).map((p) => dotAt(c, p[0] + jit(c, e * 0.015), p[1] + jit(c, e * 0.015), 1.6));
});
M("spiral", "enclosures", "Spiral", (c) => {
  const { b, e, rx, ry } = radii(c), pts = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, a = -TAU * 0.32 + TAU * 2.12 * t, k = 0.95 + 0.42 * t, cs = Math.cos(a), sn = Math.sin(a);
    pts.push([b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.8) * rx * k + jit(c, e * 0.03), b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.8) * ry * k + jit(c, e * 0.03)]);
  }
  return S(pts);
});
M("pebble", "enclosures", "Pebble", (c) => {
  const { b, e, rx, ry } = radii(c), pts = [];
  for (let i = 0; i < 12; i++) {
    const a = TAU * i / 12 + 0.3, cs = Math.cos(a), sn = Math.sin(a);
    pts.push([b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.6) * (rx + e * 0.1) * (0.94 + c.r() * 0.14), b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.72) * (ry + e * 0.12) * (0.84 + c.r() * 0.36)]);
  }
  return S(pts, { closed: true });
});
M("target", "enclosures", "Crosshair", (c) => {
  const { b, e, rx, ry } = radii(c);
  return [
    ring(c, 1.06),
    seg(b.cx, b.cy - ry - e * 0.26, b.cx, b.cy - ry + e * 0.1),
    seg(b.cx, b.cy + ry - e * 0.1, b.cx, b.cy + ry + e * 0.26),
    seg(b.cx - rx - e * 0.3, b.cy, b.cx - rx + e * 0.12, b.cy),
    seg(b.cx + rx - e * 0.12, b.cy, b.cx + rx + e * 0.3, b.cy)
  ];
});
M("octagon", "enclosures", "Octagon", (c) => {
  const B = room(c, 0.2), k = Math.min(c.fs * 0.32, B.h * 0.3);
  return poly(wob(c, [[B.x + k, B.y], [B.x2 - k, B.y], [B.x2, B.y + k], [B.x2, B.y2 - k], [B.x2 - k, B.y2], [B.x + k, B.y2], [B.x, B.y2 - k], [B.x, B.y + k]]));
});
M("diamond", "enclosures", "Diamond", (c) => {
  const b = grow(c), e = c.fs, a = b.w * 0.72 + e * 0.3, h = b.h * 1.5 + e * 0.2;
  return poly(wob(c, [[b.cx, b.cy - h], [b.cx + a, b.cy], [b.cx, b.cy + h], [b.cx - a, b.cy]], 0.04));
});
M("hexagon", "enclosures", "Hexagon", (c) => {
  const B = room(c, 0), e = c.fs;
  return poly(wob(c, [[B.x - e * 0.55, B.cy], [B.x, B.y], [B.x2, B.y], [B.x2 + e * 0.55, B.cy], [B.x2, B.y2], [B.x, B.y2]]));
});
M("slant", "enclosures", "Slanted box", (c) => {
  const B = room(c, 0.2), s = c.fs * 0.24;
  return poly(wob(c, [[B.x + s, B.y], [B.x2 + s, B.y], [B.x2 - s, B.y2], [B.x - s, B.y2]]));
});
M("ticket", "enclosures", "Ticket", (c) => {
  const B = room(c, 0.4), r = Math.min(B.h * 0.22, c.fs * 0.26);
  const a = arc(B.x2, B.cy, r, r, -Math.PI / 2, -Math.PI * 1.5, 6), z = arc(B.x, B.cy, r, r, Math.PI / 2, -Math.PI / 2, 6);
  a[0].push("c");
  a[6].push("c");
  z[0].push("c");
  z[6].push("c");
  return S([[B.x, B.y, "c"], [B.x2, B.y, "c"], ...a, [B.x2, B.y2, "c"], [B.x, B.y2, "c"], ...z], { closed: true });
});
M("pricetag", "enclosures", "Price tag", (c) => {
  const B = room(c, 0.1), e = c.fs;
  return [poly(wob(c, [[B.x - e * 0.6, B.cy], [B.x, B.y], [B.x2 + e * 0.1, B.y], [B.x2 + e * 0.1, B.y2], [B.x, B.y2]])), circ(c, B.x - e * 0.2, B.cy, e * 0.075, { w: 0.85 })];
});
M("banner", "enclosures", "Banner", (c) => {
  const B = room(c, 0.55), n = c.fs * 0.28;
  return poly(wob(c, [[B.x, B.y], [B.x2, B.y], [B.x2 - n, B.cy], [B.x2, B.y2], [B.x, B.y2], [B.x + n, B.cy]]));
});
M("signpost", "enclosures", "Signpost", (c) => {
  const B = room(c, 0.1), e = c.fs;
  return [poly(wob(c, [[B.x, B.y], [B.x2, B.y], [B.x2 + e * 0.5, B.cy], [B.x2, B.y2], [B.x, B.y2]])), line(c, B.cx - e * 0.05, B.y2, B.cx - e * 0.05, B.y2 + e * 0.75), line(c, B.cx + e * 0.07, B.y2, B.cx + e * 0.07, B.y2 + e * 0.75)];
});
M("double-box", "enclosures", "Double box", (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return [...boxLines(c, b, e * 0.05).map((s) => Object.assign(s, { w: 0.8 })), ...boxLines(c, out(b, e * 0.15), e * 0.1)];
});
M("dotted-box", "enclosures", "Dotted box", (c) => {
  const B = room(c), st = c.fs * 0.25;
  return [...dotSeg(c, B.x, B.y, B.x2, B.y, st), ...dotSeg(c, B.x2, B.y + st, B.x2, B.y2, st), ...dotSeg(c, B.x2 - st, B.y2, B.x, B.y2, st), ...dotSeg(c, B.x, B.y2 - st, B.x, B.y + st, st)];
});
var edges = (c, B, amp, step, sharp2) => [S(zig(c, B.x, B.y, B.x2, B.y, amp, step, sharp2)), S(zig(c, B.x2, B.y, B.x2, B.y2, amp, step, sharp2)), S(zig(c, B.x2, B.y2, B.x, B.y2, amp, step, sharp2)), S(zig(c, B.x, B.y2, B.x, B.y, amp, step, sharp2))];
M("wavy-box", "enclosures", "Wavy box", (c) => edges(c, room(c, 0.2), c.fs * 0.06, c.fs * 0.3, false));
M("zigzag-box", "enclosures", "Zigzag box", (c) => edges(c, room(c, 0.2), c.fs * 0.07, c.fs * 0.2, true));
M("postage", "enclosures", "Postage stamp", (c) => {
  const B = room(c, 0.25), e = c.fs, pts = [];
  [[B.x, B.y, B.x2, B.y], [B.x2, B.y, B.x2, B.y2], [B.x2, B.y2, B.x, B.y2], [B.x, B.y2, B.x, B.y]].forEach(([x1, y1, x2, y2]) => {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / (e * 0.3))), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    for (let i = 0; i < n; i++) {
      const t = i / n, m = (i + 0.5) / n;
      pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, "c"], [x1 + (x2 - x1) * m + nx * e * 0.1, y1 + (y2 - y1) * m + ny * e * 0.1]);
    }
  });
  return S(pts, { closed: true, w: 0.9 });
});
M("thought", "enclosures", "Thought bubble", (c) => {
  const b = c.box, e = c.fs;
  return [S(cloudPts(c), { closed: true }), circ(c, b.x + e * 0.1, b.y2 + e * 0.82, e * 0.13, { w: 0.9 }), circ(c, b.x - e * 0.2, b.y2 + e * 1.14, e * 0.075, { w: 0.9 })];
});
M("fold", "enclosures", "Folded corner", (c) => {
  const B = room(c, 0.2), f = c.fs * 0.38;
  return S([[B.x2 - f, B.y, "c"], [B.x + jit(c, c.fs * 0.02), B.y, "c"], [B.x, B.y2, "c"], [B.x2, B.y2 + jit(c, c.fs * 0.02), "c"], [B.x2, B.y + f, "c"], [B.x2 - f, B.y, "c"], [B.x2 - f, B.y + f, "c"], [B.x2, B.y + f]]);
});
M("tab", "enclosures", "Folder tab", (c) => {
  const B = room(c, 0.2), e = c.fs, t = e * 0.34, tw = Math.min(B.w * 0.42, e * 2.2);
  return poly(wob(c, [[B.x, B.y2], [B.x, B.y - t], [B.x + tw, B.y - t], [B.x + tw + e * 0.22, B.y], [B.x2, B.y], [B.x2, B.y2]], 0.02));
});
M("pinned", "enclosures", "Pinned note", (c) => {
  const B = room(c, 0.25), e = c.fs, deg = -1.6 + jit(c, 0.8);
  const top = rot([[B.cx, B.y]], B.cx, B.cy, deg)[0];
  return [poly(rot(rect(B.x, B.y, B.x2, B.y2), B.cx, B.cy, deg)), circ(c, top[0] - e * 0.04, top[1] - e * 0.22, e * 0.11, { w: 1.1 }), seg(top[0] + e * 0.02, top[1] - e * 0.13, top[0] + e * 0.1, top[1] + e * 0.06, { w: 0.8 })];
});
M("inheart", "enclosures", "Inside a heart", (c) => {
  const b = grow(c), e = c.fs, sx = b.w / 2 * 1.32 + e * 0.5, sy = b.h * 1.25 + e * 0.75, oy = b.cy - sy * 0.1;
  return S(heart(0, 0, 1).map((p) => [b.cx + p[0] * sx + jit(c, e * 0.02), oy + p[1] * sy, p[2]].filter((v) => v !== void 0)));
});
M("shield", "enclosures", "Shield", (c) => {
  const B = room(c, 0.2), e = c.fs, k = (B.x2 - B.x) / 2;
  return S([[B.x, B.y, "c"], [B.cx, B.y - e * 0.1], [B.x2, B.y, "c"], [B.x2 + jit(c, e * 0.02), B.y2 - e * 0.05], [B.cx + k * 0.62, B.y2 + e * 0.5], [B.cx, B.y2 + e * 0.95, "c"], [B.cx - k * 0.62, B.y2 + e * 0.5], [B.x, B.y2 - e * 0.05]], { closed: true });
});
M("cutout", "enclosures", "Cut-out coupon", (c) => {
  const B = room(c, 0.25), e = c.fs, st = e * 0.42, px = B.x + e * 0.62, py = B.y;
  return [
    ...dashSeg(c, px + e * 0.3, B.y, B.x2, B.y, st),
    ...dashSeg(c, B.x2, B.y, B.x2, B.y2, st),
    ...dashSeg(c, B.x2, B.y2, B.x, B.y2, st),
    ...dashSeg(c, B.x, B.y2, B.x, B.y, st),
    circ(c, px - e * 0.36, py - e * 0.14, e * 0.085, { w: 0.85 }),
    circ(c, px - e * 0.36, py + e * 0.14, e * 0.085, { w: 0.85 }),
    seg(px - e * 0.29, py - e * 0.1, px + e * 0.24, py + e * 0.08, { w: 0.9 }),
    seg(px - e * 0.29, py + e * 0.1, px + e * 0.24, py - e * 0.08, { w: 0.9 })
  ];
});
var flanks = (c, fn) => {
  const b = grow(c, 1.2), s = sideSet(c, ["left", "right"], ["left", "right"]), res = [];
  if (s.includes("left")) res.push(fn(b.x, -1, c.lines[0], b));
  if (s.includes("right")) res.push(fn(b.x2, 1, c.lines[c.lines.length - 1], b));
  return res;
};
var SIDES = { side: true };
M("angles", "brackets", "Angle brackets", (c) => flanks(c, (x, s, L, b) => S([[x + s * c.fs * 0.1, b.y - c.fs * 0.05], [x + s * c.fs * 0.44 + jit(c, c.fs * 0.02), b.cy, "c"], [x + s * c.fs * 0.1, b.y2 + c.fs * 0.05]])), SIDES);
M("chevrons", "brackets", "Double angle brackets", (c) => flanks(c, (x, s, L, b) => [0.06, 0.3].map((d) => S([[x + s * c.fs * d, b.y + c.fs * 0.06], [x + s * c.fs * (d + 0.3) + jit(c, c.fs * 0.02), b.cy, "c"], [x + s * c.fs * d, b.y2 - c.fs * 0.06]]))), SIDES);
M("pipes", "brackets", "Upright bars", (c) => flanks(c, (x, s, L, b) => line(c, x + s * c.fs * 0.2, b.y - c.fs * 0.07, x + s * c.fs * 0.2 + jit(c, c.fs * 0.03), b.y2 + c.fs * 0.07)), SIDES);
M("double-bracket", "brackets", "Double brackets", (c) => flanks(c, (x, s, L, b) => [0.08, 0.26].map((d) => {
  const X = x + s * c.fs * d, t = c.fs * 0.17;
  return S([[X - s * t, b.y - c.fs * 0.05], [X, b.y - c.fs * 0.05, "c"], [X + jit(c, c.fs * 0.02), b.y2 + c.fs * 0.05, "c"], [X - s * t, b.y2 + c.fs * 0.05]], { w: 0.9 });
})), SIDES);
M("slashes", "brackets", "Slashes", (c) => flanks(c, (x, s, L, b) => line(c, x + s * c.fs * 0.3 - c.fs * 0.13, b.y2 + c.fs * 0.05, x + s * c.fs * 0.3 + c.fs * 0.13, b.y - c.fs * 0.05)), SIDES);
M("asterisks", "brackets", "Asterisks", (c) => flanks(c, (x, s, L) => aster(c, x + s * c.fs * 0.34, L.top + c.fs * 0.3, c.fs * 0.17)), SIDES);
M("dashes", "brackets", "Side dashes", (c) => flanks(c, (x, s, L) => seg(x + s * c.fs * 0.22, L.mid + jit(c, c.fs * 0.03), x + s * c.fs * 0.72, L.mid + jit(c, c.fs * 0.03))), SIDES);
M("flank", "brackets", "Side dots", (c) => flanks(c, (x, s, L) => dotAt(c, x + s * c.fs * 0.4, L.mid + c.fs * 0.02, 2.4)), SIDES);
M("tildes", "brackets", "Tildes", (c) => flanks(c, (x, s, L) => {
  const e = c.fs, X = x + s * e * 0.52, y = L.mid + e * 0.02;
  return S([[X - e * 0.27, y + e * 0.05], [X - e * 0.13, y - e * 0.08], [X + e * 0.13, y + e * 0.08], [X + e * 0.27, y - e * 0.05]]);
}), SIDES);
M("curlyquotes", "brackets", "Curly quotes", (c) => {
  const e = c.fs, F = c.lines[0], Z = c.lines[c.lines.length - 1], res = [];
  [0, 1].forEach((i) => {
    const px = F.x - e * (0.5 - i * 0.27), py = F.top + e * 0.3;
    res.push(S([[px + e * 0.1, py - e * 0.27], [px - e * 0.03, py - e * 0.13], [px - e * 0.01, py]], { w: 1.1 }), dotAt(c, px, py + e * 0.01, 2.6));
    const qx = Z.x2 + e * (0.24 + i * 0.27), qy = Z.top + e * 0.08;
    res.push(dotAt(c, qx, qy, 2.6), S([[qx + e * 0.02, qy], [qx + e * 0.04, qy + e * 0.14], [qx - e * 0.09, qy + e * 0.28]], { w: 1.1 }));
  });
  return res;
});
M("swashes", "brackets", "Swashes", (c) => flanks(c, (x, s, L) => S(place(x + s * c.fs * 0.16, L.mid + c.fs * 0.04, c.fs, 0, s)([[0, 0.04], [0.3, -0.13], [0.62, -0.02], [0.66, 0.17], [0.47, 0.22], [0.4, 0.08], [0.52, 0.03]]))), SIDES);
M("laurel", "brackets", "Laurels", (c) => flanks(c, (x, s, L, b) => {
  const e = c.fs, H = Math.max(b.h, e * 1.1) + e * 0.25, y0 = b.cy + H / 2, res = [];
  const stem = bend([x + s * e * 0.12, y0], [x + s * e * 0.5, b.cy], [x + s * e * 0.2, y0 - H], 8);
  res.push(S(stem, { w: 0.85 }));
  [1, 3, 5, 7].forEach((i) => {
    const p = stem[i], q = stem[i + 1], dl = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const tx = (q[0] - p[0]) / dl, ty = (q[1] - p[1]) / dl, ux = tx * 0.5 + s * 0.87 * Math.abs(ty), uy = ty * 0.5 - 0.3, ul = Math.hypot(ux, uy);
    const ax = ux / ul, ay = uy / ul, len = e * 0.3, wd = e * 0.085;
    res.push(S([[p[0], p[1], "c"], [p[0] + ax * len * 0.5 - ay * wd, p[1] + ay * len * 0.5 + ax * wd], [p[0] + ax * len, p[1] + ay * len, "c"], [p[0] + ax * len * 0.5 + ay * wd, p[1] + ay * len * 0.5 - ax * wd]], { closed: true, w: 0.8 }));
  });
  return res;
}), SIDES);
M("hooks", "brackets", "Half brackets", (c) => {
  const b = grow(c, 1.2), e = c.fs, u = e * 0.08;
  return [S([[b.x - u, b.y + e * 0.42], [b.x - u, b.y - u, "c"], [b.x + e * 0.55, b.y - u + jit(c, e * 0.02)]]), S([[b.x2 + u, b.y2 - e * 0.42], [b.x2 + u, b.y2 + u, "c"], [b.x2 - e * 0.55, b.y2 + u + jit(c, e * 0.02)]])];
});
var fourCorners = (b) => [[b.x, b.y, -1, -1], [b.x2, b.y, 1, -1], [b.x2, b.y2, 1, 1], [b.x, b.y2, -1, 1]];
M("crop", "brackets", "Crop marks", (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return fourCorners(b).flatMap(([x, y, sx, sy]) => [seg(x + sx * e * 0.1, y, x + sx * e * 0.46, y + jit(c, e * 0.015), { w: 0.85 }), seg(x, y + sy * e * 0.1, x + jit(c, e * 0.015), y + sy * e * 0.46, { w: 0.85 })]);
});
M("mounts", "brackets", "Photo corners", (c) => {
  const b = grow(c, 1.2), e = c.fs, k = e * 0.36;
  return fourCorners(b).map(([x, y, sx, sy]) => {
    const X = x + sx * e * 0.12, Y = y + sy * e * 0.12;
    return S([[X, Y, "c"], [X - sx * k, Y, "c"], [X, Y - sy * k, "c"]], { fill: true, closed: true, o: 0.92 });
  });
});
M("arc", "brackets", "Arc above", (c) => {
  const b = c.box, e = c.fs;
  return S(bend([b.x - e * 0.22, b.y + e * 0.05], [b.cx + jit(c, e * 0.1), b.y - e * 0.5 - Math.min(b.w * 0.035, e * 0.3)], [b.x2 + e * 0.22, b.y + e * 0.05], 8));
});
M("cup", "brackets", "Cradle", (c) => {
  const b = c.box, e = c.fs;
  return S([[b.x - e * 0.24, b.y + e * 0.2], [b.x - e * 0.22, b.y2 - e * 0.1], [b.x + e * 0.12, b.y2 + e * 0.22], [b.cx, b.y2 + e * 0.27 + jit(c, e * 0.02)], [b.x2 - e * 0.12, b.y2 + e * 0.22], [b.x2 + e * 0.22, b.y2 - e * 0.1], [b.x2 + e * 0.24, b.y + e * 0.2]]);
});

// src/marks-notes.js
var NS = { note: true, side: true };
var NOTE = { note: true };
var sample = (v, extra) => Object.assign({ sample: v }, extra);
var P = (a, along, side) => [a.tx + a.dx * a.len * along + a.px * a.len * side, a.ty + a.dy * a.len * along + a.py * a.len * side];
var moved = (a, p) => Object.assign({}, a, { sx: p[0], sy: p[1] });
var wob2 = (c, pts, k = 0.025) => pts.map((p) => [p[0] + jit(c, c.fs * k), p[1] + jit(c, c.fs * k), p[2]].filter((v) => v !== void 0));
var flat = (l) => Object.assign(l, { rot: 0 });
M("elbow", "arrows", "Elbow arrow", (c) => {
  const a = aim(c, 1.5, 0.75), pts = [[a.sx, a.sy], [...P(a, 1, 0), "c"], [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);
M("zag", "arrows", "Lightning arrow", (c) => {
  const a = aim(c, 2, 0.25), pts = [[a.sx, a.sy], [...P(a, 0.4, -0.16), "c"], [...P(a, 0.62, 0.3), "c"], [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);
M("wavy-arrow", "arrows", "Wavy arrow", (c) => {
  const a = aim(c, 2, 0.2);
  return [S(zig(c, a.sx, a.sy, a.tx, a.ty, a.e * 0.1, a.e * 0.3)), ...head(c, a.tx, a.ty, Math.atan2(a.ty - a.sy, a.tx - a.sx), a.e * 0.32), ...noteAt(c, a)];
}, NS);
M("dashed-arrow", "arrows", "Dashed arrow", (c) => {
  const a = aim(c, 1.9, 0.42), m = P(a, 0.5, 0.21 + 0.17), pts = bend([a.sx, a.sy], m, [a.tx, a.ty], 13);
  return [...dashPath(pts, 3, 1), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);
M("double-arrow", "arrows", "Two-way arrow", (c) => {
  const a = aim(c, 1.8, 0), ang = Math.atan2(a.ty - a.sy, a.tx - a.sx);
  return [line(c, a.sx, a.sy, a.tx, a.ty), ...head(c, a.tx, a.ty, ang, a.e * 0.3), ...head(c, a.sx, a.sy, ang + Math.PI, a.e * 0.3), ...noteAt(c, moved(a, P(a, 1.08, 0)))];
}, NS);
M("hook", "arrows", "Hooked arrow", (c) => {
  const a = aim(c, 1.3, 0), pts = [P(a, 0.1, 0.62), P(a, 0.72, 0.64), P(a, 1.04, 0.36), P(a, 0.74, 0.03), [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.32), ...noteAt(c, moved(a, P(a, 1.1, 0.36)))];
}, NS);
M("spiral-arrow", "arrows", "Spiral arrow", (c) => {
  const a = aim(c, 2.1, 0.3), e = a.e, th = Math.atan2(a.ty - a.sy, a.tx - a.sx), end = th - Math.PI / 2, pts = [];
  for (let i = 0; i <= 13; i++) {
    const t = i / 13, f = end - TAU * 1.7 * (1 - t), r = e * (0.05 + 0.27 * t);
    pts.push([a.sx + Math.cos(f) * r, a.sy + Math.sin(f) * r]);
  }
  pts.push([(a.sx + a.tx) / 2 + jit(c, e * 0.05), (a.sy + a.ty) / 2 + jit(c, e * 0.05)], [a.tx, a.ty]);
  return [S(pts), ...tip(c, pts, e * 0.34), ...noteAt(c, moved(a, [a.sx + a.dx * e * 0.34, a.sy + a.dy * e * 0.34]))];
}, NS);
M("snake", "arrows", "S-bend arrow", (c) => {
  const a = aim(c, 2.2, 0), pts = [[a.sx, a.sy], P(a, 0.72, 0.26), P(a, 0.3, -0.24), [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);
M("block-arrow", "arrows", "Block arrow", (c) => {
  const a = aim(c, 1.5, 0), e = a.e, k = e * 0.13, K = e * 0.33, q = [a.tx + a.dx * e * 0.5, a.ty + a.dy * e * 0.5];
  const at = (p, m) => [p[0] + a.px * m, p[1] + a.py * m], s = [a.sx, a.sy];
  return [poly(wob2(c, [at(s, k), at(q, k), at(q, K), [a.tx, a.ty], at(q, -K), at(q, -k), at(s, -k)], 0.02)), ...noteAt(c, a)];
}, NS);
M("wedge", "arrows", "Wedge pointer", (c) => {
  const a = aim(c, 0.55, 0), e = a.e;
  return [S([[a.tx, a.ty, "c"], [a.sx + a.px * e * 0.3, a.sy + a.py * e * 0.3, "c"], [a.sx - a.px * e * 0.3, a.sy - a.py * e * 0.3, "c"]], { fill: true, closed: true, o: 0.95 }), ...noteAt(c, a)];
}, NS);
M("chevron-arrow", "arrows", "Chevron arrow", (c) => {
  const a = aim(c, 1.5, 0), e = a.e;
  const res = [0.08, 0.5, 0.92].map((k) => {
    const A = P(a, k, 0);
    return S([[A[0] + a.dx * e * 0.27 + a.px * e * 0.27, A[1] + a.dy * e * 0.27 + a.py * e * 0.27], [A[0] + jit(c, e * 0.02), A[1] + jit(c, e * 0.02), "c"], [A[0] + a.dx * e * 0.27 - a.px * e * 0.27, A[1] + a.dy * e * 0.27 - a.py * e * 0.27]]);
  });
  return [...res.reverse(), ...noteAt(c, moved(a, P(a, 1.14, 0)))];
}, NS);
M("leader", "arrows", "Leader line", (c) => {
  const a = aim(c, 1.4, 0.55), e = a.e, hx = a.dx >= 0 ? 1 : -1;
  const res = [dotAt(c, a.tx, a.ty, 2.4), S([[a.tx, a.ty], [a.sx, a.sy, "c"], [a.sx + hx * e * 0.55, a.sy + jit(c, e * 0.02)]], { w: 0.85 })];
  if (c.o.note) res.push(label(c, c.o.note, a.sx + hx * e * 0.7, a.sy, hx > 0 ? "start" : "end", "center"));
  return res;
}, NS);
M("callout", "arrows", "Boxed callout", (c) => {
  const a = aim(c, 1.25, 0.35), e = a.e, text = c.o.note || "Note", l = flat(label(c, text, 0, 0, "middle", "center"));
  const w = noteWidth(text, l.size) + e * 0.5, h = l.size * 1.1 + e * 0.2, across = Math.abs(a.dx) > 0.3;
  l.x = across ? a.sx + Math.sign(a.dx) * w / 2 : a.sx;
  l.y = across ? a.sy : a.sy + Math.sign(a.dy) * h / 2;
  return [dotAt(c, a.tx, a.ty, 2.2), line(c, a.tx, a.ty, a.sx, a.sy, { w: 0.85 }), S(wob2(c, roundRect(l.x - w / 2, l.y - h / 2, w, h, e * 0.22), 0.015), { closed: true }), l];
}, NS);
M("arrows", "arrows", "Arrows from both sides", (c) => {
  const b = c.box, e = c.fs, g = e * 0.28 + c.pad, len = e * (c.o.length || 1.1), F = c.lines[0], Z = c.lines[c.lines.length - 1];
  const one = (x, y, dx, dy) => [line(c, x - dx * len, y - dy * len, x, y), ...head(c, x, y, Math.atan2(dy, dx), e * 0.3)];
  const sides = sideSet(c, ["left", "right", "top", "bottom"], ["left", "right"]), res = [];
  if (sides.includes("left")) res.push(...one(b.x - g, F.mid, 1, 0));
  if (sides.includes("right")) res.push(...one(b.x2 + g, Z.mid, -1, 0));
  if (sides.includes("top")) res.push(...one(b.cx, b.y - g, 0, 1));
  if (sides.includes("bottom")) res.push(...one(b.cx, b.y2 + g, 0, -1));
  return res;
}, { side: true });
M("bounce", "arrows", "Bouncing arrow", (c) => {
  const a = aim(c, 2.3, 0), m = P(a, 0.52, 0);
  const one = bend([a.sx, a.sy], P(a, 0.76, 0.3), m, 6), two = bend(m, P(a, 0.26, 0.24), [a.tx, a.ty], 6);
  return [S(one), S(two), ...tip(c, two, a.e * 0.32), ...noteAt(c, a)];
}, NS);
M("dart", "arrows", "Feathered arrow", (c) => {
  const a = aim(c, 1.9, 0.12), e = a.e, d = Math.hypot(a.tx - a.sx, a.ty - a.sy) || 1, ux = (a.tx - a.sx) / d, uy = (a.ty - a.sy) / d;
  const res = [line(c, a.sx, a.sy, a.tx, a.ty), ...head(c, a.tx, a.ty, Math.atan2(uy, ux), e * 0.32)];
  [0, 0.13, 0.26].forEach((k) => {
    const qx = a.sx + ux * e * k, qy = a.sy + uy * e * k;
    [1, -1].forEach((s) => res.push(seg(qx, qy, qx - ux * e * 0.15 - uy * s * e * 0.15, qy - uy * e * 0.15 + ux * s * e * 0.15, { w: 0.85 })));
  });
  return [...res, ...noteAt(c, moved(a, [a.sx - ux * e * 0.16, a.sy - uy * e * 0.16]))];
}, NS);
var after = (c, gap = 0.3) => {
  const L = c.lines[c.lines.length - 1];
  return { e: c.fs, L, x: L.x2 + c.fs * gap };
};
var small = (c, k = 0.52) => clamp(c.fs * k, 11, 26);
M("label", "notes", "Corner label", (c) => {
  const { e, x, y, s } = cornerPos(c), text = c.o.note || "new", size = c.o.noteSize || small(c), w = noteWidth(text, size) + size * 0.9;
  const cx = x + s * (w / 2 - e * 0.2), cy = y - size * 0.5;
  return [S(wob2(c, roundRect(cx - w / 2, cy - size * 0.62, w, size * 1.24, size * 0.62), 0.012), { closed: true, w: 0.9 }), flat(label(c, text, cx, cy, "middle", "center", size))];
}, sample("new", NS));
M("speech", "notes", "Comment bubble", (c) => {
  const { e, x, y, s } = cornerPos(c), text = c.o.note || "hey", size = c.o.noteSize || small(c, 0.6), w = noteWidth(text, size) + size * 1.1, h = size * 1.5;
  const cx = x + s * (w / 2 + e * 0.05), cy = y - h / 2 - e * 0.3, bot = cy + h / 2;
  return [
    S(wob2(c, roundRect(cx - w / 2, cy - h / 2, w, h, e * 0.2), 0.012), { closed: true, w: 0.9 }),
    S([[cx - s * w * 0.3, bot], [cx - s * (w * 0.3 + e * 0.2), bot + e * 0.26, "c"], [cx - s * (w * 0.3 - e * 0.22), bot]], { w: 0.9 }),
    flat(label(c, text, cx, cy, "middle", "center", size))
  ];
}, sample("hey", NS));
M("footnote", "notes", "Footnote number", (c) => {
  const { e, L } = after(c);
  return flat(label(c, c.o.note || "1", L.x2 + e * 0.08, L.top + e * 0.1, "start", "center", c.o.noteSize || small(c, 0.56)));
}, sample("1", NOTE));
M("square-badge", "notes", "Square badge", (c) => {
  const e = c.fs, b = c.box, right = c.o.side === "right", cx = right ? b.x2 + e * 0.9 : b.x - e * 0.9, cy = c.lines[0].mid, k = e * 0.48;
  return [poly(wob2(c, rect(cx - k, cy - k, cx + k, cy + k))), flat(label(c, c.o.note || "1", cx, cy, "middle", "center", e * 0.78))];
}, sample("2", NOTE));
M("bullet", "notes", "Bullet", (c) => {
  const { e, x, y } = beside(c, 0.3);
  return dotAt(c, x + e * 0.15, y + e * 0.03, 3.4);
});
M("plus", "notes", "Plus sign", (c) => {
  const { e, x, y } = beside(c, 0.5);
  return plus(c, x + e * 0.25, y + e * 0.02, e * 0.24, { w: 1.2 });
});
M("minus", "notes", "Minus sign", (c) => {
  const { e, x, y } = beside(c, 0.5);
  return seg(x, y + e * 0.02 + jit(c, e * 0.02), x + e * 0.5, y + e * 0.02, { w: 1.2 });
});
var tickBox = (c) => {
  const { e, x, y } = beside(c, 0.62);
  return { e, x, y, box: poly(wob2(c, rect(x, y - e * 0.27, x + e * 0.56, y + e * 0.29), 0.02)) };
};
M("checkbox", "notes", "Empty checkbox", (c) => tickBox(c).box);
M("checked", "notes", "Ticked checkbox", (c) => {
  const { e, x, y, box } = tickBox(c);
  return [box, tick(c, x + e * 0.22, y + e * 0.18, e * 0.62)];
});
M("crossed", "notes", "Crossed checkbox", (c) => {
  const { e, x, y, box } = tickBox(c);
  return [box, ...ex(c, x + e * 0.28, y + e * 0.01, e * 0.19, { w: 1.1 })];
});
M("info", "notes", "Info sign", (c) => {
  const { e, x, y } = beside(c, 0.95), cx = x + e * 0.47;
  return [circ(c, cx, y, e * 0.45), seg(cx, y - e * 0.06, cx + jit(c, e * 0.01), y + e * 0.24, { w: 1.3 }), dotAt(c, cx, y - e * 0.23, 1.9)];
});
M("warn", "notes", "Warning sign", (c) => {
  const { e, x, y } = beside(c, 1.05), cx = x + e * 0.52;
  return [poly(wob2(c, [[cx, y - e * 0.52], [cx + e * 0.54, y + e * 0.38], [cx - e * 0.54, y + e * 0.38]], 0.02)), seg(cx, y - e * 0.2, cx, y + e * 0.1, { w: 1.2 }), dotAt(c, cx, y + e * 0.24, 1.8)];
});
M("up", "notes", "Up arrow", (c) => {
  const { e, L, x } = after(c, 0.4);
  return [line(c, x, L.base, x + jit(c, e * 0.02), L.top + e * 0.04), ...head(c, x, L.top + e * 0.04, -Math.PI / 2, e * 0.28)];
});
M("down", "notes", "Down arrow", (c) => {
  const { e, L, x } = after(c, 0.4);
  return [line(c, x, L.top + e * 0.04, x + jit(c, e * 0.02), L.base), ...head(c, x, L.base, Math.PI / 2, e * 0.28)];
});
M("sticker", "notes", "Sticker", (c) => {
  const { e, x, y, s } = cornerPos(c), text = c.o.note || "new", size = c.o.noteSize || small(c, 0.56), R = Math.max(e * 0.62, noteWidth(text, size) * 0.72 + size * 0.3);
  const cx = x + s * R * 0.62, cy = y - R * 0.55;
  return [S(star(cx, cy, R, 11, 0.84, -Math.PI / 2 + jit(c, 0.2)), { closed: true, w: 0.9 }), Object.assign(label(c, text, cx, cy, "middle", "center", size), { rot: -8 * s })];
}, sample("new", NS));
M("pin", "notes", "Map pin", (c) => {
  const { e, x, y } = beside(c, 0.7), cx = x + e * 0.35;
  return [S([[cx, y + e * 0.52, "c"], [cx - e * 0.26, y + e * 0.04], [cx - e * 0.3, y - e * 0.2], [cx, y - e * 0.47], [cx + e * 0.3, y - e * 0.2], [cx + e * 0.26, y + e * 0.04]], { closed: true }), circ(c, cx, y - e * 0.17, e * 0.09, { w: 0.85 })];
});
M("flag", "notes", "Flag", (c) => {
  const { e, x, y, s } = cornerPos(c);
  return [line(c, x, y + e * 0.34, x + jit(c, e * 0.02), y - e * 0.68), poly(wob2(c, [[x, y - e * 0.68], [x + s * e * 0.52, y - e * 0.5], [x, y - e * 0.3]], 0.02))];
}, { side: true });
M("bookmark", "notes", "Bookmark", (c) => {
  const { e, x, y, s } = cornerPos(c), cx = x + s * e * 0.08, l = cx - e * 0.17, r = cx + e * 0.17;
  return poly(wob2(c, [[l, y - e * 0.72], [r, y - e * 0.72], [r, y - e * 0.02], [cx, y - e * 0.2], [l, y - e * 0.02]], 0.015));
}, { side: true });
M("clip", "notes", "Paper clip", (c) => {
  const b = c.box, e = c.fs, left = !/right/.test(c.o.side || "");
  const put = place(left ? b.x - e * 0.42 : b.x2 + e * 0.16, b.y - e * 0.56, e, left ? 14 : -14);
  return S(put([[0.27, 0.2], [0.27, 0.8], [0.13, 0.94], [0, 0.8], [0, 0.12], [0.1, 0], [0.2, 0.12], [0.2, 0.7], [0.135, 0.78], [0.07, 0.7], [0.07, 0.26]]), { w: 0.9 });
}, { side: true });
M("tally", "notes", "Tally marks", (c) => {
  const { e, L, x } = after(c, 0.36), n = clamp(parseInt(c.o.note, 10) || 5, 1, 25), res = [];
  let gx = x;
  for (let i = 0; i < n; i++) {
    if (i % 5 === 4) {
      res.push(seg(gx - e * 0.09, L.base - e * 0.14, gx + e * 0.52, L.top + e * 0.26));
      gx += e * 0.78;
    } else {
      const xx = gx + i % 5 * e * 0.14;
      res.push(seg(xx + jit(c, e * 0.02), L.top + e * 0.12, xx + jit(c, e * 0.02), L.base));
    }
  }
  return res;
}, sample("7", NOTE));
M("grade", "notes", "Grade", (c) => {
  const { e, x, y, s } = cornerPos(c), cx = x + s * e * 0.5;
  return [label(c, c.o.note || "A+", cx, y - e * 0.2, "middle", "center", c.o.noteSize || e * 1.05), line(c, cx - e * 0.42, y + e * 0.36, cx + e * 0.42, y + e * 0.3), line(c, cx + e * 0.36, y + e * 0.46, cx - e * 0.3, y + e * 0.5)];
}, sample("A+", NS));
M("ellipsis", "notes", "Trailing dots", (c) => {
  const { e, L, x } = after(c, 0.22);
  return [0, 1, 2].map((i) => dotAt(c, x + i * e * 0.25, L.base - e * 0.04 + jit(c, e * 0.015), 2.1));
});
M("external", "notes", "External link", (c) => {
  const { e, L, x } = after(c, 0.26), k = e * 0.5, y = L.base - e * 0.04;
  return [S([[x + k * 0.5, y - k], [x, y - k, "c"], [x, y, "c"], [x + k, y, "c"], [x + k, y - k * 0.5]], { w: 0.9 }), seg(x + k * 0.42, y - k * 0.42, x + k * 1.12, y - k * 1.12, { w: 0.9 }), ...head(c, x + k * 1.12, y - k * 1.12, -Math.PI / 4, e * 0.2, { w: 0.9 })];
});
M("dagger", "notes", "Dagger", (c) => {
  const { e, L, x } = after(c, 0.2);
  return [seg(x, L.top - e * 0.03, x + jit(c, e * 0.01), L.top + e * 0.62, { w: 1.1 }), seg(x - e * 0.13, L.top + e * 0.15, x + e * 0.13, L.top + e * 0.15, { w: 1.1 })];
});
M("above", "notes", "Note above", (c) => label(c, c.o.note || "Note", c.box.cx, c.box.y - c.fs * 0.08, "middle", "above"), NOTE);
M("below", "notes", "Note below", (c) => label(c, c.o.note || "Note", c.box.cx, c.box.y2 + c.fs * 0.06, "middle", "below"), NOTE);
var mg = (c, gap = 0.45) => {
  const e = c.fs, b = c.box, right = c.o.side === "right", s = right ? 1 : -1;
  return { e, b, s, x: right ? b.x2 + e * gap : b.x - e * gap, y1: b.y - e * 0.04, y2: b.y2 + e * 0.04, cy: b.cy };
};
var SIDE = { side: true };
M("side-double", "margins", "Double margin line", (c) => {
  const { e, s, x, y1, y2 } = mg(c);
  return [line(c, x, y1, x, y2), line(c, x + s * e * 0.15, y2, x + s * e * 0.15, y1)];
}, SIDE);
M("side-wavy", "margins", "Wavy margin line", (c) => {
  const { e, x, y1, y2 } = mg(c);
  return S(zig(c, x, y1, x, y2, e * 0.06, e * 0.26));
}, SIDE);
M("side-dashed", "margins", "Dashed margin line", (c) => {
  const { e, x, y1, y2 } = mg(c);
  return dashSeg(c, x, y1, x, y2, e * 0.36);
}, SIDE);
M("side-dots", "margins", "Dotted margin line", (c) => {
  const { e, x, y1, y2 } = mg(c);
  return dotSeg(c, x, y1, x, y2, e * 0.24, 1.7);
}, SIDE);
M("side-scribble", "margins", "Margin scribble", (c) => {
  const { e, s, x, y1, y2 } = mg(c, 0.55);
  return S(zig(c, x, y1, x - s * e * 0.02, y2, e * 0.17, e * 0.12, true), { w: 0.85 });
}, SIDE);
M("side-bar", "margins", "Quote bar", (c) => {
  const { e, x, y1, y2 } = mg(c);
  return line(c, x, y1, x, y2, { abs: e * 0.16, thick: true, o: 0.92 }, 0.3);
}, SIDE);
M("side-bracket", "margins", "Margin bracket", (c) => {
  const { e, s, x, y1, y2 } = mg(c, 0.4);
  return S([[x - s * e * 0.22, y1], [x, y1, "c"], [x + jit(c, e * 0.02), y2, "c"], [x - s * e * 0.22, y2]]);
}, SIDE);
M("side-paren", "margins", "Margin parenthesis", (c) => {
  const { e, s, x, y1, y2, cy } = mg(c, 0.36);
  return S([[x - s * e * 0.14, y1 - e * 0.04], [x + s * e * 0.1 + jit(c, e * 0.02), cy], [x - s * e * 0.14, y2 + e * 0.04]]);
}, SIDE);
M("side-brace", "margins", "Margin brace", (c) => {
  const { e, s, x, y1, y2, cy } = mg(c, 0.4);
  const res = [S([[x - s * e * 0.18, y1], [x - s * e * 0.02, y1 + e * 0.1], [x, cy - e * 0.16], [x + s * e * 0.2, cy + jit(c, e * 0.02), "c"], [x, cy + e * 0.16], [x - s * e * 0.02, y2 - e * 0.1], [x - s * e * 0.18, y2]])];
  if (c.o.note) res.push(label(c, c.o.note, x + s * e * 0.38, cy, s < 0 ? "end" : "start", "center"));
  return res;
}, NS);
M("side-span", "margins", "Margin span", (c) => {
  const { e, s, x, y1, y2, cy } = mg(c);
  const res = [line(c, x, y1, x, y2), seg(x - e * 0.13, y1, x + e * 0.13, y1), seg(x - e * 0.13, y2, x + e * 0.13, y2)];
  if (c.o.note) res.push(label(c, c.o.note, x + s * e * 0.3, cy, s < 0 ? "end" : "start", "center"));
  return res;
}, NS);
M("side-note", "margins", "Margin note", (c) => {
  const { s, x, cy } = mg(c, 0.4);
  return label(c, c.o.note || "Note", x, cy, s < 0 ? "end" : "start", "center");
}, NS);
M("side-number", "margins", "Line numbers", (c) => {
  const { e, s, x } = mg(c, 0.4), from = parseInt(c.o.note, 10) || 1;
  return c.lines.map((L, i) => flat(label(c, String(from + i), x, L.mid, s < 0 ? "end" : "start", "center", c.o.noteSize || small(c, 0.6))));
}, sample("1", NS));
M("side-exclaim", "margins", "Margin exclamation", (c) => {
  const { e, s, x, cy } = mg(c, 0.5);
  return emark(c, x, cy - e * 0.44, cy + e * 0.44, e * 0.05);
}, SIDE);
M("side-question", "margins", "Margin question", (c) => {
  const { e, s, x, cy } = mg(c, 0.55);
  return qmark(c, x, cy - e * 0.46, cy + e * 0.44);
}, SIDE);
M("side-star", "margins", "Margin star", (c) => {
  const { e, s, x, cy } = mg(c, 0.62);
  return S(star(x, cy, e * 0.3, 5, 0.45, -Math.PI / 2 + jit(c, 0.15)), { closed: true });
}, SIDE);
M("dele", "proof", "Delete", (c) => each(c, (L, i) => {
  const e = c.fs, y = L.mid + e * 0.02;
  if (i < c.lines.length - 1) return line(c, L.x - e * 0.06, y, L.x2 + e * 0.06, y);
  return S([[L.x - e * 0.06, y + e * 0.03], [(L.x + L.x2) / 2, y + jit(c, e * 0.02)], [L.x2 + e * 0.12, y], [L.x2 + e * 0.56, y - e * 0.32], [L.x2 + e * 0.46, y - e * 0.7], [L.x2 + e * 0.2, y - e * 0.52], [L.x2 + e * 0.4, y - e * 0.06], [L.x2 + e * 0.7, y + e * 0.16]]);
}), { fit: "lines" });
M("transpose", "proof", "Transpose", (c) => {
  const b = c.box, e = c.fs, t = b.y - e * 0.08, u = b.y2 + e * 0.04, m = b.cx;
  return S([[b.x - e * 0.05, u - e * 0.1], [b.x - e * 0.05, t + e * 0.12], [b.x + e * 0.1, t], [m - e * 0.12, t + jit(c, e * 0.02)], [m, t + e * 0.14], [m, u - e * 0.14], [m + e * 0.12, u], [b.x2 - e * 0.1, u + jit(c, e * 0.02)], [b.x2 + e * 0.05, u - e * 0.12], [b.x2 + e * 0.05, t + e * 0.1]]);
});
M("close-up", "proof", "Close up", (c) => {
  const b = c.box, e = c.fs, k = Math.min(e * 0.5, b.w * 0.4);
  return [S(bend([b.cx - k, b.y + e * 0.02], [b.cx, b.y - e * 0.2], [b.cx + k, b.y + e * 0.02], 6)), S(bend([b.cx - k, b.y2 - e * 0.04], [b.cx, b.y2 + e * 0.18], [b.cx + k, b.y2 - e * 0.04], 6))];
});
var tagged = (c, shapes, text) => {
  const { e, L } = after(c);
  return [...[shapes].flat(4), label(c, c.o.note || text, L.x2 + e * 0.28, L.mid, "start", "center")];
};
M("stet", "proof", "Let it stand", (c) => tagged(c, each(c, (L) => dotSeg(c, L.x + c.fs * 0.05, L.base + c.fs * 0.2, L.x2 - c.fs * 0.05, L.base + c.fs * 0.2, c.fs * 0.22, 1.6)), "stet"), sample("", NOTE));
M("ital", "proof", "Set in italics", (c) => tagged(c, marks.underline.draw(c), "ital"), sample("", NOTE));
M("bf", "proof", "Set in bold", (c) => tagged(c, marks.wavy.draw(c), "bf"), sample("", NOTE));
M("caps", "proof", "Set in capitals", (c) => tagged(c, marks.triple.draw(c), "caps"), sample("", NOTE));
M("sp", "proof", "Spell out", (c) => [ring(c, 1.08), label(c, c.o.note || "sp", c.box.x2 + c.fs * 0.72, c.box.cy, "start", "center")], sample("", NOTE));
M("lc", "proof", "Lower case", (c) => {
  const e = c.fs, F = c.lines[0];
  return [line(c, F.x + e * 0.5, F.top - e * 0.1, F.x + e * 0.02, F.base + e * 0.12), label(c, c.o.note || "lc", F.x - e * 0.28, F.mid, "end", "center")];
}, sample("", NOTE));
M("pilcrow", "proof", "New paragraph", (c) => {
  const { e, x, y } = beside(c, 0.75);
  return [
    S([[x + e * 0.4, y - e * 0.44], [x + e * 0.13, y - e * 0.44], [x, y - e * 0.25], [x + e * 0.13, y - e * 0.06], [x + e * 0.4, y - e * 0.06]], { w: 1.1 }),
    seg(x + e * 0.4, y - e * 0.44, x + e * 0.4 + jit(c, e * 0.01), y + e * 0.42),
    seg(x + e * 0.56, y - e * 0.44, x + e * 0.56 + jit(c, e * 0.01), y + e * 0.42),
    seg(x + e * 0.3, y - e * 0.44, x + e * 0.68, y - e * 0.44)
  ];
});
M("space", "proof", "Insert space", (c) => {
  const e = c.fs, F = c.lines[0], x = (F.x + F.x2) / 2, y = F.top - e * 0.42, r = e * 0.17;
  return [seg(x, F.top - e * 0.12, x + jit(c, e * 0.02), F.base + e * 0.12, { w: 0.9 }), seg(x - e * 0.04, y - r, x - e * 0.1, y + r, { w: 0.85 }), seg(x + e * 0.1, y - r, x + e * 0.04, y + r, { w: 0.85 }), seg(x - r, y - e * 0.06, x + r, y - e * 0.06, { w: 0.85 }), seg(x - r, y + e * 0.07, x + r, y + e * 0.07, { w: 0.85 })];
});
M("query", "proof", "Query", (c) => {
  const e = c.fs, b = c.box, right = c.o.side !== "left", cx = right ? b.x2 + e * 0.95 : b.x - e * 0.95, cy = c.lines[right ? c.lines.length - 1 : 0].mid;
  return [circ(c, cx, cy, e * 0.62), ...qmark(c, cx, cy - e * 0.44, cy + e * 0.42)];
}, { side: true });
M("indent", "proof", "Indent", (c) => {
  const { e, x, y } = beside(c, 0.75);
  return [line(c, x, y, x + e * 0.5, y + jit(c, e * 0.02)), ...head(c, x + e * 0.5, y, 0, e * 0.22), seg(x + e * 0.62, y - e * 0.3, x + e * 0.62, y + e * 0.3)];
});
M("stop", "proof", "Full stop", (c) => {
  const { e, L, x } = after(c, 0.32);
  return [circ(c, x + e * 0.04, L.base - e * 0.12, e * 0.2, { w: 0.9 }), dotAt(c, x + e * 0.04, L.base - e * 0.12, 2)];
});
M("break", "proof", "Line break", (c) => {
  const { e, L } = after(c);
  return S([[L.x2 + e * 0.13, L.top - e * 0.04], [L.x2 + e * 0.13, L.mid + e * 0.06, "c"], [L.x2 + e * 0.58, L.mid + e * 0.06 + jit(c, e * 0.02), "c"], [L.x2 + e * 0.58, L.bottom + e * 0.1]]);
});
M("centre", "proof", "Centre", (c) => {
  const b = grow(c, 1.2), e = c.fs, g = e * 0.12, t = e * 0.24;
  return [S([[b.x - g - t, b.y], [b.x - g, b.y, "c"], [b.x - g + jit(c, e * 0.02), b.y2, "c"], [b.x - g - t, b.y2]]), S([[b.x2 + g + t, b.y], [b.x2 + g, b.y, "c"], [b.x2 + g + jit(c, e * 0.02), b.y2, "c"], [b.x2 + g + t, b.y2]])];
});

// src/marks-fun.js
var SIDE2 = { side: true };
var sideOf = (c) => {
  const b = c.box, e = c.fs, s = /left/.test(c.o.side || "") ? -1 : 1;
  return { b, e, s, X: (d) => s > 0 ? b.x2 + d * e : b.x - d * e };
};
M("halo", "accents", "Halo", (c) => {
  const b = c.box, e = c.fs;
  return loop(c, b.cx, b.y - e * 0.34, clamp(b.w * 0.28, e * 0.7, e * 1.6), e * 0.15, 1.08, null, 2);
});
M("drops", "accents", "Sweat drops", (c) => {
  const { b, e, s, X } = sideOf(c);
  return [[0.38, 0.02, 0.42, 38], [0.8, -0.34, 0.3, 54], [0.22, -0.5, 0.26, 18]].map(([dx, dy, k, deg]) => S(place(X(dx), b.y + e * dy, e * k, deg + jit(c, 5), s)([[0, -0.5, "c"], [0.28, 0.1], [0, 0.42], [-0.28, 0.1]]), { closed: true }));
}, SIDE2);
M("steam", "accents", "Steam", (c) => {
  const b = c.box, e = c.fs, g = Math.min(e * 0.6, b.w * 0.3);
  return [-1, 0, 1].map((i) => S(zig(c, b.cx + i * g, b.y - e * 0.14, b.cx + i * g + jit(c, e * 0.05), b.y - e * (i ? 0.68 : 0.9), e * 0.07, e * 0.2)));
});
M("zzz", "accents", "Sleepy", (c) => {
  const { b, e, X } = sideOf(c);
  return [[0.28, 0.06, 0.13], [0.6, -0.28, 0.18], [1.02, -0.68, 0.25]].map(([dx, dy, k]) => {
    const x = X(dx), y = b.y + e * dy, r = e * k;
    return S([[x - r, y - r], [x + r, y - r + jit(c, e * 0.02), "c"], [x - r, y + r, "c"], [x + r, y + r + jit(c, e * 0.02)]]);
  });
}, SIDE2);
M("music", "accents", "Music notes", (c) => {
  const { b, e, s, X } = sideOf(c), res = [];
  const noteHead = (x, y) => S(rot(ell(x, y, e * 0.11, e * 0.08, 10), x, y, -20), { fill: true, closed: true, o: 0.95 });
  const x1 = X(0.34), x2 = x1 + e * 0.42, y1 = b.y + e * 0.16, y2 = y1 - e * 0.09;
  res.push(noteHead(x1, y1), noteHead(x2, y2), seg(x1 + e * 0.09, y1, x1 + e * 0.09, y1 - e * 0.58), seg(x2 + e * 0.09, y2, x2 + e * 0.09, y2 - e * 0.58), seg(x1 + e * 0.09, y1 - e * 0.58, x2 + e * 0.09, y2 - e * 0.58, { w: 2 }));
  const x3 = X(1) + (s < 0 ? -e * 0.3 : 0), y3 = b.y - e * 0.45;
  res.push(noteHead(x3, y3), seg(x3 + e * 0.09, y3, x3 + e * 0.09, y3 - e * 0.5), S([[x3 + e * 0.09, y3 - e * 0.5], [x3 + e * 0.26, y3 - e * 0.36], [x3 + e * 0.22, y3 - e * 0.18]]));
  return res;
}, SIDE2);
M("bubbles", "accents", "Bubbles", (c) => {
  const { b, e, X } = sideOf(c);
  return [[0.32, 0.18, 0.14], [0.66, -0.2, 0.1], [0.36, -0.5, 0.07], [0.9, -0.66, 0.13], [0.14, -0.26, 0.05]].map(([dx, dy, r]) => circ(c, X(dx), b.y + e * dy, e * r, { w: 0.9 }));
}, SIDE2);
M("orbit", "accents", "Orbit", (c) => {
  const b = grow(c), e = c.fs, ring2 = loop(c, b.cx, b.cy, b.w / 2 + e * 0.55, b.h / 2 + e * 0.26, 1.03), deg = -5 + jit(c, 1.5);
  const p = rot([[b.cx + (b.w / 2 + e * 0.55) * 0.93, b.cy - (b.h / 2 + e * 0.26) * 0.62]], b.cx, b.cy, deg)[0];
  return [S(rot(ring2.pts, b.cx, b.cy, deg), { w: 0.85 }), dotAt(c, p[0], p[1], 3.6)];
});
M("hop", "accents", "Hopping trail", (c) => {
  const b = c.box, e = c.fs, y = b.y - e * 0.06, n = b.w > e * 4 ? 3 : 2, res = [];
  for (let i = 0; i < n; i++) {
    const x1 = b.x + b.w * i / n, x2 = b.x + b.w * (i + 1) / n;
    res.push(...dashPath(bend([x1, y], [(x1 + x2) / 2, y - e * (0.62 - i * 0.12)], [x2, y], 10), 2, 1, { w: 0.9 }));
  }
  res.push(dotAt(c, b.x2 + e * 0.12, y - e * 0.12, 3.4));
  return res;
});
M("rain", "accents", "Rain", (c) => {
  const b = c.box, e = c.fs, res = [];
  let i = 0;
  for (let x = b.x + e * 0.1; x <= b.x2; x += e * 0.4, i++) {
    const y = b.y - e * (0.62 + i % 2 * 0.26) + jit(c, e * 0.05);
    res.push(seg(x + e * 0.08, y, x, y + e * 0.24, { w: 0.9 }));
  }
  return res;
});
M("flakes", "accents", "Snowflakes", (c) => {
  const b = c.box, e = c.fs, n = clamp(Math.round(b.w / (e * 1)), 3, 8), res = [];
  for (let i = 0; i < n; i++) res.push(...aster(c, b.x + b.w * (i + 0.5) / n + jit(c, e * 0.1), b.y - e * (0.36 + i % 2 * 0.34), e * (0.1 + i % 3 * 0.035), { w: 0.8 }));
  return res;
});
M("dust", "accents", "Dust cloud", (c) => {
  const b = c.box, e = c.fs, s = c.o.side === "right" ? 1 : -1, x = s > 0 ? b.x2 : b.x, y = b.y2;
  const puff = (dx, dy, r, a0) => S(arc(x + s * e * dx, y + e * dy, e * r, e * r, a0, a0 + 4.5, 8), { w: 0.9 });
  return [puff(0.34, -0.14, 0.17, 1.2), puff(0.72, -0.3, 0.12, 0.6), puff(1, -0.08, 0.08, 1.6), seg(x + s * e * 0.15, y + e * 0.1, x + s * e * 0.62, y + e * 0.1 + jit(c, e * 0.02), { w: 0.9 })];
}, SIDE2);
M("ping", "accents", "Ping", (c) => {
  const { e, x, y, s } = cornerPos(c, 1.2), X = x + s * e * 0.1, Y = y - e * 0.1;
  return [dotAt(c, X, Y, 2.6), circ(c, X, Y, e * 0.21, { w: 0.95 }), circ(c, X, Y, e * 0.4, { w: 0.7 })];
}, SIDE2);
M("twinkle", "accents", "Twinkles", (c) => {
  const b = c.box, e = c.fs;
  return [
    ...plus(c, b.x2 + e * 0.42, b.y - e * 0.12, e * 0.21),
    ...plus(c, b.x - e * 0.36, b.y + e * 0.08, e * 0.13),
    ...plus(c, b.x2 + e * 0.8, b.y + e * 0.52, e * 0.1),
    dotAt(c, b.x2 + e * 0.78, b.y - e * 0.42, 1.7),
    dotAt(c, b.x - e * 0.12, b.y2 + e * 0.2, 1.7),
    dotAt(c, b.x - e * 0.62, b.y - e * 0.2, 1.5)
  ];
});
M("echo", "accents", "Echo lines", (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return [0.14, 0.3].map((k, i) => S([[b.x2 + e * k, b.y + e * (k + 0.1)], [b.x2 + e * k + jit(c, e * 0.02), b.y2 + e * k, "c"], [b.x + e * (k + 0.2), b.y2 + e * k + jit(c, e * 0.02)]], { w: i ? 0.75 : 1 }));
});
M("fireworks", "accents", "Fireworks", (c) => {
  const b = c.box, e = c.fs, res = [];
  [[b.x + e * 0.15, b.y - e * 0.52, 0.3, 8], [b.x2 - e * 0.1, b.y - e * 0.66, 0.42, 10], [b.cx, b.y - e * 0.42, 0.2, 6]].forEach(([x, y, r, n]) => {
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n + jit(c, 0.1), k = e * r * (0.85 + c.r() * 0.3);
      res.push(seg(x + Math.cos(a) * k * 0.4, y + Math.sin(a) * k * 0.4, x + Math.cos(a) * k, y + Math.sin(a) * k, { w: 0.85 }));
    }
  });
  return res;
});
M("swirl", "accents", "Breeze", (c) => {
  const { b, e, s, X } = sideOf(c), y = b.cy + e * 0.06, at = (d) => X(d);
  return [S([[at(0.2), y], [at(0.75), y - e * 0.02], [at(1.05), y - e * 0.22], [at(0.86), y - e * 0.42], [at(0.66), y - e * 0.26], [at(0.84), y - e * 0.13]]), line(c, at(0.3), y + e * 0.22, at(0.9), y + e * 0.2), seg(at(0.2), y - e * 0.24, at(0.5), y - e * 0.25)];
}, SIDE2);
M("crackle", "accents", "Crackle", (c) => {
  const b = c.box, e = c.fs;
  return [[b.x - e * 0.1, b.y - e * 0.05, -0.7, -0.7], [b.cx, b.y - e * 0.2, 0.1, -1], [b.x2 + e * 0.1, b.y - e * 0.05, 0.7, -0.7]].map(([x, y, dx, dy]) => S(zig(c, x, y, x + dx * e * 0.55, y + dy * e * 0.55, e * 0.08, e * 0.14, true)));
});
var D = (name, title, fn, deg = 0, size = 0.9, lift = 0.32) => M(name, "doodles", title, (c) => {
  const { e, x, y, s } = cornerPos(c, 1.5), k = e * size, ox = x + s * e * 0.2, oy = y - e * lift;
  const put = place(ox, oy, k, (deg + jit(c, 3)) * s, s);
  const t = {
    c,
    k,
    path: (pts, extra) => S(put(pts), extra),
    shape: (pts, extra) => S(put(pts), Object.assign({ closed: true }, extra)),
    ring: (ux, uy, r, extra) => {
      const p = put([[ux, uy]])[0];
      return circ(c, p[0], p[1], r * k, extra);
    },
    dot: (ux, uy, w = 1.8) => {
      const p = put([[ux, uy]])[0];
      return dotAt(c, p[0], p[1], w);
    },
    seg: (x1, y1, x2, y2, extra) => S(put([[x1, y1], [x2, y2]]), extra)
  };
  return fn(t);
}, SIDE2);
D("flame", "Flame", (t) => [t.shape([[0.02, -0.55, "c"], [0.3, -0.1], [0.32, 0.25], [0, 0.5], [-0.32, 0.25], [-0.26, -0.04], [-0.1, -0.22]]), t.shape([[0.02, 0.02, "c"], [0.14, 0.24], [0, 0.4], [-0.14, 0.24]], { w: 0.85 })]);
D("bolt", "Lightning bolt", (t) => t.shape([[0.12, -0.56, "c"], [-0.26, 0.04, "c"], [0, 0.04, "c"], [-0.12, 0.56, "c"], [0.3, -0.1, "c"], [0.04, -0.1, "c"]]), 8);
D("bulb", "Light bulb", (t) => [
  t.path([[-0.11, 0.24], [-0.13, 0.1], [-0.3, -0.1], [-0.21, -0.36], [0, -0.44], [0.21, -0.36], [0.3, -0.1], [0.13, 0.1], [0.11, 0.24]]),
  t.seg(-0.12, 0.25, 0.12, 0.25),
  t.seg(-0.09, 0.36, 0.09, 0.36),
  t.seg(0, -0.58, 0, -0.72, { w: 0.85 }),
  t.seg(-0.4, -0.42, -0.5, -0.52, { w: 0.85 }),
  t.seg(0.4, -0.42, 0.5, -0.52, { w: 0.85 })
], 0, 0.9, 0.42);
D("flower", "Flower", (t) => [...[0, 1, 2, 3, 4].map((i) => t.ring(Math.cos(TAU * i / 5 - 1.57) * 0.27, Math.sin(TAU * i / 5 - 1.57) * 0.27, 0.16, { w: 0.9 })), t.ring(0, 0, 0.1)]);
D("leaf", "Leaf", (t) => [t.shape([[-0.42, 0.36, "c"], [-0.3, -0.18], [0.42, -0.42, "c"], [0.2, 0.22]]), t.path([[-0.42, 0.36], [-0.05, 0.02], [0.26, -0.28]], { w: 0.8 })]);
D("sun", "Sun", (t) => {
  const res = [t.ring(0, 0, 0.24)];
  for (let i = 0; i < 8; i++) {
    const a = TAU * i / 8 + 0.2, k = i % 2 ? 0.48 : 0.56;
    res.push(t.seg(Math.cos(a) * 0.36, Math.sin(a) * 0.36, Math.cos(a) * k, Math.sin(a) * k));
  }
  return res;
});
D("moon", "Moon", (t) => {
  const outer = arc(0, 0, 0.44, 0.44, -1.07, -5.21, 10), inner = bend(outer[10], [-0.1, 0], outer[0], 6).slice(1, -1);
  outer[0].push("c");
  outer[10].push("c");
  return t.shape([...outer, ...inner]);
}, -18);
D("puff", "Little cloud", (t) => t.shape([[-0.46, 0.2, "c"], [-0.52, 0.02], [-0.32, -0.12], [-0.22, -0.36], [0.08, -0.38], [0.2, -0.2], [0.44, -0.16], [0.52, 0.04], [0.42, 0.2, "c"]]));
var face = (t, mouth) => [t.ring(0, 0, 0.44), t.dot(-0.15, -0.1, 2), t.dot(0.15, -0.1, 2), t.path(mouth, { w: 1.1 })];
D("smiley", "Smiley", (t) => face(t, [[-0.2, 0.1], [0, 0.26], [0.2, 0.1]]), -6);
D("sad", "Sad face", (t) => face(t, [[-0.18, 0.24], [0, 0.12], [0.18, 0.24]]), 6);
D("hat", "Party hat", (t) => [t.shape([[-0.3, 0.38, "c"], [0, -0.42, "c"], [0.3, 0.38, "c"]]), t.ring(0, -0.5, 0.075), t.path([[-0.17, 0.05], [-0.02, -0.02, "c"], [0.06, 0.12, "c"], [0.2, 0.04]], { w: 0.85 })], 14, 0.9, 0.36);
D("bow", "Bow", (t) => [
  t.shape([[-0.06, 0, "c"], [-0.46, -0.26, "c"], [-0.46, 0.26, "c"]]),
  t.shape([[0.06, 0, "c"], [0.46, -0.26, "c"], [0.46, 0.26, "c"]]),
  t.ring(0, 0, 0.085),
  t.path([[-0.04, 0.08], [-0.16, 0.42]], { w: 0.9 }),
  t.path([[0.04, 0.08], [0.16, 0.42]], { w: 0.9 })
], -8);
D("gem", "Gem", (t) => [
  t.shape([[-0.42, -0.12, "c"], [-0.24, -0.38, "c"], [0.24, -0.38, "c"], [0.42, -0.12, "c"], [0, 0.44, "c"]]),
  t.seg(-0.42, -0.12, 0.42, -0.12, { w: 0.85 }),
  t.path([[-0.24, -0.38], [-0.13, -0.12, "c"], [0, 0.44]], { w: 0.75 }),
  t.path([[0.24, -0.38], [0.13, -0.12, "c"], [0, 0.44]], { w: 0.75 })
]);
D("medal", "Medal", (t) => [
  t.ring(0, -0.14, 0.29),
  t.shape(star(0, -0.14, 0.14, 5, 0.46), { w: 0.8 }),
  t.path([[-0.15, 0.12], [-0.27, 0.56, "c"], [-0.13, 0.44, "c"], [-0.03, 0.54, "c"], [-0.01, 0.16]], { w: 0.9 }),
  t.path([[0.15, 0.12], [0.27, 0.56, "c"], [0.13, 0.44, "c"], [0.03, 0.54, "c"], [0.01, 0.16]], { w: 0.9 })
], 0, 0.9, 0.2);
D("rocket", "Rocket", (t) => [
  t.shape([[0, -0.56, "c"], [0.19, -0.2], [0.16, 0.26, "c"], [-0.16, 0.26, "c"], [-0.19, -0.2]]),
  t.ring(0, -0.12, 0.075, { w: 0.85 }),
  t.path([[-0.17, 0.02], [-0.34, 0.32, "c"], [-0.16, 0.26]]),
  t.path([[0.17, 0.02], [0.34, 0.32, "c"], [0.16, 0.26]]),
  t.path([[-0.08, 0.32], [0, 0.56, "c"], [0.08, 0.32]], { w: 0.9 })
], 32);
D("anger", "Anger mark", (t) => [0, 1, 2, 3].map((i) => {
  const a = Math.PI / 2 * i, cs = Math.cos(a), sn = Math.sin(a), r = (x, y) => [x * cs - y * sn, x * sn + y * cs];
  return t.path([r(0.08, 0.36), r(0.11, 0.11), r(0.36, 0.08)], { w: 1.15 });
}), 10, 0.8);
D("balloon", "Balloon", (t) => [t.shape(ell(0, -0.2, 0.28, 0.34, 12)), t.shape([[0, 0.14, "c"], [-0.06, 0.22, "c"], [0.06, 0.22, "c"]], { w: 0.8 }), t.path([[0, 0.22], [0.06, 0.36], [-0.05, 0.5], [0.03, 0.66]], { w: 0.75 })], 8, 0.9, 0.5);
D("umbrella", "Umbrella", (t) => [
  t.path([[-0.48, 0, "c"], [-0.4, -0.3], [0, -0.46], [0.4, -0.3], [0.48, 0, "c"], [0.32, -0.08], [0.16, 0, "c"], [0, -0.08], [-0.16, 0, "c"], [-0.32, -0.08], [-0.48, 0]]),
  t.path([[0, -0.08], [0, 0.4], [-0.07, 0.5], [-0.16, 0.42]])
], 12);
D("planet", "Planet", (t) => [t.ring(0, 0, 0.27), t.shape(rot(ell(0, 0, 0.54, 0.13, 14), 0, 0, -20), { w: 0.85 })]);
D("ghost", "Ghost", (t) => [t.shape([[-0.3, 0.42, "c"], [-0.31, -0.1], [-0.21, -0.38], [0, -0.46], [0.21, -0.38], [0.31, -0.1], [0.3, 0.42, "c"], [0.15, 0.3], [0, 0.42, "c"], [-0.15, 0.3]]), t.dot(-0.1, -0.12, 2.1), t.dot(0.1, -0.12, 2.1)], -6);
D("paw", "Paw print", (t) => [t.shape(ell(0, 0.17, 0.21, 0.17, 10)), t.ring(-0.27, -0.06, 0.08, { w: 0.9 }), t.ring(-0.1, -0.25, 0.085, { w: 0.9 }), t.ring(0.1, -0.25, 0.085, { w: 0.9 }), t.ring(0.27, -0.06, 0.08, { w: 0.9 })], 12);
D("coffee", "Coffee cup", (t) => [
  t.path([[-0.3, -0.06], [-0.24, 0.4, "c"], [0.2, 0.4, "c"], [0.26, -0.06]]),
  t.seg(-0.35, -0.06, 0.31, -0.06),
  t.path([[0.25, 0.04], [0.43, 0.06], [0.41, 0.25], [0.23, 0.28]], { w: 0.9 }),
  t.path([[-0.1, -0.2], [-0.15, -0.32], [-0.06, -0.42], [-0.1, -0.54]], { w: 0.75 }),
  t.path([[0.1, -0.2], [0.05, -0.32], [0.14, -0.42], [0.1, -0.54]], { w: 0.75 })
], 0, 0.9, 0.36);
M("eyes", "doodles", "Googly eyes", (c) => {
  const b = c.box, e = c.fs, y = b.y - e * 0.42;
  return [-1, 1].flatMap((s) => [circ(c, b.cx + s * e * 0.24, y, e * 0.21), dotAt(c, b.cx + s * e * 0.24 + e * 0.06, y + e * 0.05, 3)]);
});
M("ears", "doodles", "Cat ears", (c) => {
  const b = c.box, e = c.fs, k = Math.min(e * 0.5, b.w * 0.25);
  return [-1, 1].map((s) => {
    const x = s < 0 ? b.x + k : b.x2 - k;
    return S([[x - e * 0.24, b.y - e * 0.06], [x + s * e * 0.1 + jit(c, e * 0.02), b.y - e * 0.56, "c"], [x + e * 0.24, b.y - e * 0.06]]);
  });
});
M("wings", "doodles", "Wings", (c) => {
  const b = c.box, e = c.fs;
  return [-1, 1].map((s) => S(place((s < 0 ? b.x : b.x2) + s * e * 0.14, b.cy, e, jit(c, 3), s)([[0, 0.12], [0.26, -0.38], [0.84, -0.5, "c"], [0.56, -0.22], [0.66, -0.2, "c"], [0.4, 0], [0.48, 0.04, "c"], [0.2, 0.2], [0, 0.12]])));
});
M("blush", "doodles", "Blush", (c) => {
  const b = c.box, e = c.fs, y = c.lines[c.lines.length - 1].base + e * 0.02;
  return [-1, 1].flatMap((s) => [0, 1, 2].map((i) => {
    const x = (s < 0 ? b.x - e * 0.62 : b.x2 + e * 0.24) + i * e * 0.15;
    return seg(x + e * 0.1, y - e * 0.3 + jit(c, e * 0.02), x, y - e * 0.08, { w: 0.9 });
  }));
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
  const out2 = [];
  if (shape.fill) {
    const pts = jitter(shape.pts, amp * 0.8, c.r);
    out2.push({ d: toPath(pts, true), fill: true, o: shape.o == null ? 0.5 : shape.o, len: length(pts, true) * 0.5 });
    return out2;
  }
  if (shape.thick) {
    const o = shape.o == null ? 0.46 : shape.o;
    const w = shape.abs * (c.o.width || 1);
    if (pen2.bristles) {
      const n = pen2.bristles + 2;
      for (let i = 0; i < n; i++) {
        const d = (i / (n - 1) - 0.5) * w * 0.86;
        const pts2 = trim(jitter(offset(shape.pts, d), amp * 0.5, c.r), c.r() * 0.04, c.r() * 0.05);
        out2.push({ d: toPath(pts2), w: w / n * 1.5, o: o * (0.8 + c.r() * 0.25), cap: "butt", len: length(pts2) });
      }
      return out2;
    }
    const pts = jitter(shape.pts, amp * 0.5, c.r);
    out2.push({ d: toPath(pts), w, o, cap: "butt", len: length(pts) });
    if (pen2.passes.length > 1 && o < 1) {
      const p2 = trim(jitter(offset(shape.pts, w * 0.08), amp, c.r), 0.02, 0.03);
      out2.push({ d: toPath(p2), w: w * 0.84, o: o * 0.35, cap: "butt", len: length(p2) });
    }
    return out2;
  }
  const base = c.bw * pen2.w * (shape.w || 1);
  if (shape.dot) {
    const pts = shape.pts;
    out2.push({ d: toPath(pts), w: Math.max(base, c.bw * 1.6), o: pen2.passes[0][2] * (shape.o || 1), cap: "round", len: 0, dot: true });
    return out2;
  }
  if (pen2.bristles && !closed) {
    const n = pen2.bristles;
    for (let i = 0; i < n; i++) {
      const d = (i / (n - 1) - 0.5) * base * 0.82;
      const pts = trim(jitter(offset(shape.pts, d), amp * 0.35, c.r), c.r() * 0.05, c.r() * 0.07);
      out2.push({ d: toPath(pts), w: base / n * 1.55, o: 0.78 + c.r() * 0.22, cap: "round", len: length(pts) });
    }
    return out2;
  }
  for (const [wm, jm, op] of pen2.passes) {
    const pts = jitter(shape.pts, amp * jm, c.r);
    out2.push({ d: toPath(pts, closed), w: base * wm, o: op * (shape.o || 1), cap: pen2.cap, len: length(pts, closed) });
  }
  return out2;
}

// src/core.js
var NS2 = "http://www.w3.org/2000/svg";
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
var SIDES2 = ["left", "right", "top", "bottom", "top-left", "top-right", "bottom-left", "bottom-right", "both", "all"];
var NUMERIC = ["width", "rough", "speed", "delay", "duration", "padding", "seed", "length", "wrap", "noteSize", "opacity"];
function parse(str) {
  const o = {};
  String(str || "").trim().split(/\s+/).filter(Boolean).forEach((raw) => {
    const t = raw.toLowerCase();
    let m;
    if (marks[t] && !o.mark) o.mark = t;
    else if (pens[t]) o.pen = t;
    else if (TRIGGERS.includes(t)) o.on = t;
    else if (SIDES2.includes(t)) o.side = t;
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
  const out2 = [];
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
    for (let i = 0; i < rs.length; i++) if (rs[i].width > 0.5 && rs[i].height > 0.5) out2.push(rs[i]);
  }
  return out2;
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
  const n = document.createElementNS(NS2, name);
  if (attrs) {
    for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
  }
  return n;
}
function ownText(node) {
  let out2 = "";
  for (const n of node.childNodes) {
    if (n.nodeType === 3) out2 += n.nodeValue;
    else if (n.nodeType === 1 && !(n.classList && n.classList.contains("penned"))) out2 += ownText(n);
    if (out2.length > 64) break;
  }
  return out2;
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

// src/index.js
var version = "0.1.1";
