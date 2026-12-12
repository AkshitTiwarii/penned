// More circles, boxes, brackets and frames.
import { line, loop, heart, S } from './draw.js';
import { TAU, clamp } from './util.js';
import { M, jit, grow, rot, ring, boxLines, cloudPts, sideSet } from './marks.js';
import { seg, dotAt, circ, poly, arc, zig, dashSeg, dotSeg, dashPath, aster, place, bend, rect } from './kit.js';

/** A box grown on every side by d, and a little more sideways by dx. */
const out = (b, d, dx = 0) => ({ x: b.x - d - dx, y: b.y - d, x2: b.x2 + d + dx, y2: b.y2 + d, w: b.w + (d + dx) * 2, h: b.h + d * 2, cx: b.cx, cy: b.cy });
/** The roomy box most outlines use. */
const room = (c, dx = 0.15) => out(grow(c, 1.5), 0, c.fs * dx);
const wob = (c, pts, k = 0.025) => pts.map((p) => [p[0] + jit(c, c.fs * k), p[1] + jit(c, c.fs * k), p[2]].filter((v) => v !== undefined));
/** Points round a squarish ellipse that hugs a line of text. */
function sell(cx, cy, rx, ry, n, pow = 2.5, a0 = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (TAU * i) / n, cs = Math.cos(a), sn = Math.sin(a);
    pts.push([cx + Math.sign(cs) * Math.pow(Math.abs(cs), 2 / pow) * rx, cy + Math.sign(sn) * Math.pow(Math.abs(sn), 2 / pow) * ry]);
  }
  return pts;
}
const radii = (c) => { const b = grow(c), e = c.fs; return { b, e, rx: b.w / 2 + e * 0.36, ry: b.h / 2 + e * 0.22 }; };

/* ───────────────────────── Circles and boxes ───────────────────────── */

M('scrawl', 'enclosures', 'Scrawled circle', (c) => {
  const { b, e, rx, ry } = radii(c);
  return [0, 1, 2].map((i) => loop(c, b.cx + jit(c, e * 0.08), b.cy + jit(c, e * 0.05), rx * (0.96 + i * 0.045), ry * (0.92 + i * 0.09), 1.04, { w: 0.85 }));
});

M('dashed-circle', 'enclosures', 'Dashed circle', (c) => {
  const { b, e, rx, ry } = radii(c), n = Math.max(16, Math.round(((rx + ry) * 4.2) / (e * 0.17)));
  const pts = wob(c, sell(b.cx, b.cy, rx, ry, n), 0.015);
  pts.push(pts[0]);
  return dashPath(pts, 3, 1);
});

M('dotted-circle', 'enclosures', 'Dotted circle', (c) => {
  const { b, e, rx, ry } = radii(c), n = Math.max(12, Math.round(((rx + ry) * 4.2) / (e * 0.27)));
  return sell(b.cx, b.cy, rx, ry, n).map((p) => dotAt(c, p[0] + jit(c, e * 0.015), p[1] + jit(c, e * 0.015), 1.6));
});

M('spiral', 'enclosures', 'Spiral', (c) => {
  const { b, e, rx, ry } = radii(c), pts = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, a = -TAU * 0.32 + TAU * 2.12 * t, k = 0.95 + 0.42 * t, cs = Math.cos(a), sn = Math.sin(a);
    pts.push([b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.8) * rx * k + jit(c, e * 0.03), b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.8) * ry * k + jit(c, e * 0.03)]);
  }
  return S(pts);
});

M('pebble', 'enclosures', 'Pebble', (c) => {
  const { b, e, rx, ry } = radii(c), pts = [];
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12 + 0.3, cs = Math.cos(a), sn = Math.sin(a);
    pts.push([b.cx + Math.sign(cs) * Math.pow(Math.abs(cs), 0.6) * (rx + e * 0.1) * (0.94 + c.r() * 0.14), b.cy + Math.sign(sn) * Math.pow(Math.abs(sn), 0.72) * (ry + e * 0.12) * (0.84 + c.r() * 0.36)]);
  }
  return S(pts, { closed: true });
});

M('target', 'enclosures', 'Crosshair', (c) => {
  const { b, e, rx, ry } = radii(c);
  return [ring(c, 1.06), seg(b.cx, b.cy - ry - e * 0.26, b.cx, b.cy - ry + e * 0.1), seg(b.cx, b.cy + ry - e * 0.1, b.cx, b.cy + ry + e * 0.26),
    seg(b.cx - rx - e * 0.3, b.cy, b.cx - rx + e * 0.12, b.cy), seg(b.cx + rx - e * 0.12, b.cy, b.cx + rx + e * 0.3, b.cy)];
});

M('octagon', 'enclosures', 'Octagon', (c) => {
  const B = room(c, 0.2), k = Math.min(c.fs * 0.32, B.h * 0.3);
  return poly(wob(c, [[B.x + k, B.y], [B.x2 - k, B.y], [B.x2, B.y + k], [B.x2, B.y2 - k], [B.x2 - k, B.y2], [B.x + k, B.y2], [B.x, B.y2 - k], [B.x, B.y + k]]));
});

M('diamond', 'enclosures', 'Diamond', (c) => {
  const b = grow(c), e = c.fs, a = b.w * 0.72 + e * 0.3, h = b.h * 1.5 + e * 0.2;
  return poly(wob(c, [[b.cx, b.cy - h], [b.cx + a, b.cy], [b.cx, b.cy + h], [b.cx - a, b.cy]], 0.04));
});

M('hexagon', 'enclosures', 'Hexagon', (c) => {
  const B = room(c, 0), e = c.fs;
  return poly(wob(c, [[B.x - e * 0.55, B.cy], [B.x, B.y], [B.x2, B.y], [B.x2 + e * 0.55, B.cy], [B.x2, B.y2], [B.x, B.y2]]));
});

M('slant', 'enclosures', 'Slanted box', (c) => {
  const B = room(c, 0.2), s = c.fs * 0.24;
  return poly(wob(c, [[B.x + s, B.y], [B.x2 + s, B.y], [B.x2 - s, B.y2], [B.x - s, B.y2]]));
});

M('ticket', 'enclosures', 'Ticket', (c) => {
  const B = room(c, 0.4), r = Math.min(B.h * 0.22, c.fs * 0.26);
  const a = arc(B.x2, B.cy, r, r, -Math.PI / 2, -Math.PI * 1.5, 6), z = arc(B.x, B.cy, r, r, Math.PI / 2, -Math.PI / 2, 6);
  a[0].push('c'); a[6].push('c'); z[0].push('c'); z[6].push('c');
  return S([[B.x, B.y, 'c'], [B.x2, B.y, 'c'], ...a, [B.x2, B.y2, 'c'], [B.x, B.y2, 'c'], ...z], { closed: true });
});

M('pricetag', 'enclosures', 'Price tag', (c) => {
  const B = room(c, 0.1), e = c.fs;
  return [poly(wob(c, [[B.x - e * 0.6, B.cy], [B.x, B.y], [B.x2 + e * 0.1, B.y], [B.x2 + e * 0.1, B.y2], [B.x, B.y2]])), circ(c, B.x - e * 0.2, B.cy, e * 0.075, { w: 0.85 })];
});

M('banner', 'enclosures', 'Banner', (c) => {
  const B = room(c, 0.55), n = c.fs * 0.28;
  return poly(wob(c, [[B.x, B.y], [B.x2, B.y], [B.x2 - n, B.cy], [B.x2, B.y2], [B.x, B.y2], [B.x + n, B.cy]]));
});

M('signpost', 'enclosures', 'Signpost', (c) => {
  const B = room(c, 0.1), e = c.fs;
  return [poly(wob(c, [[B.x, B.y], [B.x2, B.y], [B.x2 + e * 0.5, B.cy], [B.x2, B.y2], [B.x, B.y2]])), line(c, B.cx - e * 0.05, B.y2, B.cx - e * 0.05, B.y2 + e * 0.75), line(c, B.cx + e * 0.07, B.y2, B.cx + e * 0.07, B.y2 + e * 0.75)];
});

M('double-box', 'enclosures', 'Double box', (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return [...boxLines(c, b, e * 0.05).map((s) => Object.assign(s, { w: 0.8 })), ...boxLines(c, out(b, e * 0.15), e * 0.1)];
});

M('dotted-box', 'enclosures', 'Dotted box', (c) => {
  const B = room(c), st = c.fs * 0.25;
  return [...dotSeg(c, B.x, B.y, B.x2, B.y, st), ...dotSeg(c, B.x2, B.y + st, B.x2, B.y2, st), ...dotSeg(c, B.x2 - st, B.y2, B.x, B.y2, st), ...dotSeg(c, B.x, B.y2 - st, B.x, B.y + st, st)];
});

const edges = (c, B, amp, step, sharp) => [S(zig(c, B.x, B.y, B.x2, B.y, amp, step, sharp)), S(zig(c, B.x2, B.y, B.x2, B.y2, amp, step, sharp)), S(zig(c, B.x2, B.y2, B.x, B.y2, amp, step, sharp)), S(zig(c, B.x, B.y2, B.x, B.y, amp, step, sharp))];
M('wavy-box', 'enclosures', 'Wavy box', (c) => edges(c, room(c, 0.2), c.fs * 0.06, c.fs * 0.3, false));
M('zigzag-box', 'enclosures', 'Zigzag box', (c) => edges(c, room(c, 0.2), c.fs * 0.07, c.fs * 0.2, true));

M('postage', 'enclosures', 'Postage stamp', (c) => {
  const B = room(c, 0.25), e = c.fs, pts = [];
  [[B.x, B.y, B.x2, B.y], [B.x2, B.y, B.x2, B.y2], [B.x2, B.y2, B.x, B.y2], [B.x, B.y2, B.x, B.y]].forEach(([x1, y1, x2, y2]) => {
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.round(len / (e * 0.3))), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    for (let i = 0; i < n; i++) {
      const t = i / n, m = (i + 0.5) / n;
      pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 'c'], [x1 + (x2 - x1) * m + nx * e * 0.1, y1 + (y2 - y1) * m + ny * e * 0.1]);
    }
  });
  return S(pts, { closed: true, w: 0.9 });
});

M('thought', 'enclosures', 'Thought bubble', (c) => {
  const b = c.box, e = c.fs;
  return [S(cloudPts(c), { closed: true }), circ(c, b.x + e * 0.1, b.y2 + e * 0.82, e * 0.13, { w: 0.9 }), circ(c, b.x - e * 0.2, b.y2 + e * 1.14, e * 0.075, { w: 0.9 })];
});

M('fold', 'enclosures', 'Folded corner', (c) => {
  const B = room(c, 0.2), f = c.fs * 0.38;
  return S([[B.x2 - f, B.y, 'c'], [B.x + jit(c, c.fs * 0.02), B.y, 'c'], [B.x, B.y2, 'c'], [B.x2, B.y2 + jit(c, c.fs * 0.02), 'c'], [B.x2, B.y + f, 'c'], [B.x2 - f, B.y, 'c'], [B.x2 - f, B.y + f, 'c'], [B.x2, B.y + f]]);
});

M('tab', 'enclosures', 'Folder tab', (c) => {
  const B = room(c, 0.2), e = c.fs, t = e * 0.34, tw = Math.min(B.w * 0.42, e * 2.2);
  return poly(wob(c, [[B.x, B.y2], [B.x, B.y - t], [B.x + tw, B.y - t], [B.x + tw + e * 0.22, B.y], [B.x2, B.y], [B.x2, B.y2]], 0.02));
});

M('pinned', 'enclosures', 'Pinned note', (c) => {
  const B = room(c, 0.25), e = c.fs, deg = -1.6 + jit(c, 0.8);
  const top = rot([[B.cx, B.y]], B.cx, B.cy, deg)[0];
  return [poly(rot(rect(B.x, B.y, B.x2, B.y2), B.cx, B.cy, deg)), circ(c, top[0] - e * 0.04, top[1] - e * 0.22, e * 0.11, { w: 1.1 }), seg(top[0] + e * 0.02, top[1] - e * 0.13, top[0] + e * 0.1, top[1] + e * 0.06, { w: 0.8 })];
});

M('inheart', 'enclosures', 'Inside a heart', (c) => {
  const b = grow(c), e = c.fs, sx = (b.w / 2) * 1.32 + e * 0.5, sy = b.h * 1.25 + e * 0.75, oy = b.cy - sy * 0.1;
  return S(heart(0, 0, 1).map((p) => [b.cx + p[0] * sx + jit(c, e * 0.02), oy + p[1] * sy, p[2]].filter((v) => v !== undefined)));
});

M('shield', 'enclosures', 'Shield', (c) => {
  const B = room(c, 0.2), e = c.fs, k = (B.x2 - B.x) / 2;
  return S([[B.x, B.y, 'c'], [B.cx, B.y - e * 0.1], [B.x2, B.y, 'c'], [B.x2 + jit(c, e * 0.02), B.y2 - e * 0.05], [B.cx + k * 0.62, B.y2 + e * 0.5], [B.cx, B.y2 + e * 0.95, 'c'], [B.cx - k * 0.62, B.y2 + e * 0.5], [B.x, B.y2 - e * 0.05]], { closed: true });
});

M('cutout', 'enclosures', 'Cut-out coupon', (c) => {
  const B = room(c, 0.25), e = c.fs, st = e * 0.42, px = B.x + e * 0.62, py = B.y;
  return [...dashSeg(c, px + e * 0.3, B.y, B.x2, B.y, st), ...dashSeg(c, B.x2, B.y, B.x2, B.y2, st), ...dashSeg(c, B.x2, B.y2, B.x, B.y2, st), ...dashSeg(c, B.x, B.y2, B.x, B.y, st),
    circ(c, px - e * 0.36, py - e * 0.14, e * 0.085, { w: 0.85 }), circ(c, px - e * 0.36, py + e * 0.14, e * 0.085, { w: 0.85 }),
    seg(px - e * 0.29, py - e * 0.1, px + e * 0.24, py + e * 0.08, { w: 0.9 }), seg(px - e * 0.29, py + e * 0.1, px + e * 0.24, py - e * 0.08, { w: 0.9 })];
});

/* ───────────────────────── Brackets and frames ───────────────────────── */

/** Calls fn(x, s) for each chosen side: x is the edge and s points away from the text. */
const flanks = (c, fn) => {
  const b = grow(c, 1.2), s = sideSet(c, ['left', 'right'], ['left', 'right']), res = [];
  if (s.includes('left')) res.push(fn(b.x, -1, c.lines[0], b));
  if (s.includes('right')) res.push(fn(b.x2, 1, c.lines[c.lines.length - 1], b));
  return res;
};
const SIDES = { side: true };

M('angles', 'brackets', 'Angle brackets', (c) =>
  flanks(c, (x, s, L, b) => S([[x + s * c.fs * 0.1, b.y - c.fs * 0.05], [x + s * c.fs * 0.44 + jit(c, c.fs * 0.02), b.cy, 'c'], [x + s * c.fs * 0.1, b.y2 + c.fs * 0.05]])), SIDES);

M('chevrons', 'brackets', 'Double angle brackets', (c) =>
  flanks(c, (x, s, L, b) => [0.06, 0.3].map((d) => S([[x + s * c.fs * d, b.y + c.fs * 0.06], [x + s * c.fs * (d + 0.3) + jit(c, c.fs * 0.02), b.cy, 'c'], [x + s * c.fs * d, b.y2 - c.fs * 0.06]]))), SIDES);

M('pipes', 'brackets', 'Upright bars', (c) =>
  flanks(c, (x, s, L, b) => line(c, x + s * c.fs * 0.2, b.y - c.fs * 0.07, x + s * c.fs * 0.2 + jit(c, c.fs * 0.03), b.y2 + c.fs * 0.07)), SIDES);

M('double-bracket', 'brackets', 'Double brackets', (c) =>
  flanks(c, (x, s, L, b) => [0.08, 0.26].map((d) => {
    const X = x + s * c.fs * d, t = c.fs * 0.17;
    return S([[X - s * t, b.y - c.fs * 0.05], [X, b.y - c.fs * 0.05, 'c'], [X + jit(c, c.fs * 0.02), b.y2 + c.fs * 0.05, 'c'], [X - s * t, b.y2 + c.fs * 0.05]], { w: 0.9 });
  })), SIDES);

M('slashes', 'brackets', 'Slashes', (c) =>
  flanks(c, (x, s, L, b) => line(c, x + s * c.fs * 0.3 - c.fs * 0.13, b.y2 + c.fs * 0.05, x + s * c.fs * 0.3 + c.fs * 0.13, b.y - c.fs * 0.05)), SIDES);

M('asterisks', 'brackets', 'Asterisks', (c) => flanks(c, (x, s, L) => aster(c, x + s * c.fs * 0.34, L.top + c.fs * 0.3, c.fs * 0.17)), SIDES);

M('dashes', 'brackets', 'Side dashes', (c) =>
  flanks(c, (x, s, L) => seg(x + s * c.fs * 0.22, L.mid + jit(c, c.fs * 0.03), x + s * c.fs * 0.72, L.mid + jit(c, c.fs * 0.03))), SIDES);

M('flank', 'brackets', 'Side dots', (c) => flanks(c, (x, s, L) => dotAt(c, x + s * c.fs * 0.4, L.mid + c.fs * 0.02, 2.4)), SIDES);

M('tildes', 'brackets', 'Tildes', (c) =>
  flanks(c, (x, s, L) => {
    const e = c.fs, X = x + s * e * 0.52, y = L.mid + e * 0.02;
    return S([[X - e * 0.27, y + e * 0.05], [X - e * 0.13, y - e * 0.08], [X + e * 0.13, y + e * 0.08], [X + e * 0.27, y - e * 0.05]]);
  }), SIDES);

M('curlyquotes', 'brackets', 'Curly quotes', (c) => {
  const e = c.fs, F = c.lines[0], Z = c.lines[c.lines.length - 1], res = [];
  [0, 1].forEach((i) => {
    const px = F.x - e * (0.5 - i * 0.27), py = F.top + e * 0.3;
    res.push(S([[px + e * 0.1, py - e * 0.27], [px - e * 0.03, py - e * 0.13], [px - e * 0.01, py]], { w: 1.1 }), dotAt(c, px, py + e * 0.01, 2.6));
    const qx = Z.x2 + e * (0.24 + i * 0.27), qy = Z.top + e * 0.08;
    res.push(dotAt(c, qx, qy, 2.6), S([[qx + e * 0.02, qy], [qx + e * 0.04, qy + e * 0.14], [qx - e * 0.09, qy + e * 0.28]], { w: 1.1 }));
  });
  return res;
});

M('swashes', 'brackets', 'Swashes', (c) =>
  flanks(c, (x, s, L) => S(place(x + s * c.fs * 0.16, L.mid + c.fs * 0.04, c.fs, 0, s)([[0, 0.04], [0.3, -0.13], [0.62, -0.02], [0.66, 0.17], [0.47, 0.22], [0.4, 0.08], [0.52, 0.03]]))), SIDES);

M('laurel', 'brackets', 'Laurels', (c) =>
  flanks(c, (x, s, L, b) => {
    const e = c.fs, H = Math.max(b.h, e * 1.1) + e * 0.25, y0 = b.cy + H / 2, res = [];
    const stem = bend([x + s * e * 0.12, y0], [x + s * e * 0.5, b.cy], [x + s * e * 0.2, y0 - H], 8);
    res.push(S(stem, { w: 0.85 }));
    [1, 3, 5, 7].forEach((i) => {
      const p = stem[i], q = stem[i + 1], dl = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const tx = (q[0] - p[0]) / dl, ty = (q[1] - p[1]) / dl, ux = tx * 0.5 + s * 0.87 * Math.abs(ty), uy = ty * 0.5 - 0.3, ul = Math.hypot(ux, uy);
      const ax = ux / ul, ay = uy / ul, len = e * 0.3, wd = e * 0.085;
      res.push(S([[p[0], p[1], 'c'], [p[0] + ax * len * 0.5 - ay * wd, p[1] + ay * len * 0.5 + ax * wd], [p[0] + ax * len, p[1] + ay * len, 'c'], [p[0] + ax * len * 0.5 + ay * wd, p[1] + ay * len * 0.5 - ax * wd]], { closed: true, w: 0.8 }));
    });
    return res;
  }), SIDES);

M('hooks', 'brackets', 'Half brackets', (c) => {
  const b = grow(c, 1.2), e = c.fs, u = e * 0.08;
  return [S([[b.x - u, b.y + e * 0.42], [b.x - u, b.y - u, 'c'], [b.x + e * 0.55, b.y - u + jit(c, e * 0.02)]]), S([[b.x2 + u, b.y2 - e * 0.42], [b.x2 + u, b.y2 + u, 'c'], [b.x2 - e * 0.55, b.y2 + u + jit(c, e * 0.02)]])];
});

const fourCorners = (b) => [[b.x, b.y, -1, -1], [b.x2, b.y, 1, -1], [b.x2, b.y2, 1, 1], [b.x, b.y2, -1, 1]];

M('crop', 'brackets', 'Crop marks', (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return fourCorners(b).flatMap(([x, y, sx, sy]) => [seg(x + sx * e * 0.1, y, x + sx * e * 0.46, y + jit(c, e * 0.015), { w: 0.85 }), seg(x, y + sy * e * 0.1, x + jit(c, e * 0.015), y + sy * e * 0.46, { w: 0.85 })]);
});

M('mounts', 'brackets', 'Photo corners', (c) => {
  const b = grow(c, 1.2), e = c.fs, k = e * 0.36;
  return fourCorners(b).map(([x, y, sx, sy]) => {
    const X = x + sx * e * 0.12, Y = y + sy * e * 0.12;
    return S([[X, Y, 'c'], [X - sx * k, Y, 'c'], [X, Y - sy * k, 'c']], { fill: true, closed: true, o: 0.92 });
  });
});

M('arc', 'brackets', 'Arc above', (c) => {
  const b = c.box, e = c.fs;
  return S(bend([b.x - e * 0.22, b.y + e * 0.05], [b.cx + jit(c, e * 0.1), b.y - e * 0.5 - Math.min(b.w * 0.035, e * 0.3)], [b.x2 + e * 0.22, b.y + e * 0.05], 8));
});

M('cup', 'brackets', 'Cradle', (c) => {
  const b = c.box, e = c.fs;
  return S([[b.x - e * 0.24, b.y + e * 0.2], [b.x - e * 0.22, b.y2 - e * 0.1], [b.x + e * 0.12, b.y2 + e * 0.22], [b.cx, b.y2 + e * 0.27 + jit(c, e * 0.02)], [b.x2 - e * 0.12, b.y2 + e * 0.22], [b.x2 + e * 0.22, b.y2 - e * 0.1], [b.x2 + e * 0.24, b.y + e * 0.2]]);
});
