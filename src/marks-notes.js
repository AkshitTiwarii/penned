// More arrows, notes, margin marks and proofreading marks.
import { line, loop, roundRect, head, star, S } from './draw.js';
import { TAU, clamp } from './util.js';
import { marks, M, each, jit, grow, label, ring, sideSet, aim, noteAt, beside, cornerPos } from './marks.js';
import { seg, dotAt, circ, poly, zig, dashSeg, dotSeg, dashPath, plus, ex, qmark, emark, tick, place, bend, tip, noteWidth, rect } from './kit.js';

const NS = { note: true, side: true };
const NOTE = { note: true };
const sample = (v, extra) => Object.assign({ sample: v }, extra);
/** A point measured from the arrow tip: along is how far out, side how far across, both in arrow lengths. */
const P = (a, along, side) => [a.tx + a.dx * a.len * along + a.px * a.len * side, a.ty + a.dy * a.len * along + a.py * a.len * side];
const moved = (a, p) => Object.assign({}, a, { sx: p[0], sy: p[1] });
const wob = (c, pts, k = 0.025) => pts.map((p) => [p[0] + jit(c, c.fs * k), p[1] + jit(c, c.fs * k), p[2]].filter((v) => v !== undefined));
const flat = (l) => Object.assign(l, { rot: 0 });

/* ───────────────────────── Arrows ───────────────────────── */

M('elbow', 'arrows', 'Elbow arrow', (c) => {
  const a = aim(c, 1.5, 0.75), pts = [[a.sx, a.sy], [...P(a, 1, 0), 'c'], [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);

M('zag', 'arrows', 'Lightning arrow', (c) => {
  const a = aim(c, 2, 0.25), pts = [[a.sx, a.sy], [...P(a, 0.4, -0.16), 'c'], [...P(a, 0.62, 0.3), 'c'], [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);

M('wavy-arrow', 'arrows', 'Wavy arrow', (c) => {
  const a = aim(c, 2, 0.2);
  return [S(zig(c, a.sx, a.sy, a.tx, a.ty, a.e * 0.1, a.e * 0.3)), ...head(c, a.tx, a.ty, Math.atan2(a.ty - a.sy, a.tx - a.sx), a.e * 0.32), ...noteAt(c, a)];
}, NS);

M('dashed-arrow', 'arrows', 'Dashed arrow', (c) => {
  const a = aim(c, 1.9, 0.42), m = P(a, 0.5, 0.21 + 0.17), pts = bend([a.sx, a.sy], m, [a.tx, a.ty], 13);
  return [...dashPath(pts, 3, 1), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);

M('double-arrow', 'arrows', 'Two-way arrow', (c) => {
  const a = aim(c, 1.8, 0), ang = Math.atan2(a.ty - a.sy, a.tx - a.sx);
  return [line(c, a.sx, a.sy, a.tx, a.ty), ...head(c, a.tx, a.ty, ang, a.e * 0.3), ...head(c, a.sx, a.sy, ang + Math.PI, a.e * 0.3), ...noteAt(c, moved(a, P(a, 1.08, 0)))];
}, NS);

M('hook', 'arrows', 'Hooked arrow', (c) => {
  const a = aim(c, 1.3, 0), pts = [P(a, 0.1, 0.62), P(a, 0.72, 0.64), P(a, 1.04, 0.36), P(a, 0.74, 0.03), [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.32), ...noteAt(c, moved(a, P(a, 1.1, 0.36)))];
}, NS);

M('spiral-arrow', 'arrows', 'Spiral arrow', (c) => {
  const a = aim(c, 2.1, 0.3), e = a.e, th = Math.atan2(a.ty - a.sy, a.tx - a.sx), end = th - Math.PI / 2, pts = [];
  for (let i = 0; i <= 13; i++) {
    const t = i / 13, f = end - TAU * 1.7 * (1 - t), r = e * (0.05 + 0.27 * t);
    pts.push([a.sx + Math.cos(f) * r, a.sy + Math.sin(f) * r]);
  }
  pts.push([(a.sx + a.tx) / 2 + jit(c, e * 0.05), (a.sy + a.ty) / 2 + jit(c, e * 0.05)], [a.tx, a.ty]);
  return [S(pts), ...tip(c, pts, e * 0.34), ...noteAt(c, moved(a, [a.sx + a.dx * e * 0.34, a.sy + a.dy * e * 0.34]))];
}, NS);

M('snake', 'arrows', 'S-bend arrow', (c) => {
  const a = aim(c, 2.2, 0), pts = [[a.sx, a.sy], P(a, 0.72, 0.26), P(a, 0.3, -0.24), [a.tx, a.ty]];
  return [S(pts), ...tip(c, pts, a.e * 0.34), ...noteAt(c, a)];
}, NS);

M('block-arrow', 'arrows', 'Block arrow', (c) => {
  const a = aim(c, 1.5, 0), e = a.e, k = e * 0.13, K = e * 0.33, q = [a.tx + a.dx * e * 0.5, a.ty + a.dy * e * 0.5];
  const at = (p, m) => [p[0] + a.px * m, p[1] + a.py * m], s = [a.sx, a.sy];
  return [poly(wob(c, [at(s, k), at(q, k), at(q, K), [a.tx, a.ty], at(q, -K), at(q, -k), at(s, -k)], 0.02)), ...noteAt(c, a)];
}, NS);

M('wedge', 'arrows', 'Wedge pointer', (c) => {
  const a = aim(c, 0.55, 0), e = a.e;
  return [S([[a.tx, a.ty, 'c'], [a.sx + a.px * e * 0.3, a.sy + a.py * e * 0.3, 'c'], [a.sx - a.px * e * 0.3, a.sy - a.py * e * 0.3, 'c']], { fill: true, closed: true, o: 0.95 }), ...noteAt(c, a)];
}, NS);

M('chevron-arrow', 'arrows', 'Chevron arrow', (c) => {
  const a = aim(c, 1.5, 0), e = a.e;
  const res = [0.08, 0.5, 0.92].map((k) => {
    const A = P(a, k, 0);
    return S([[A[0] + a.dx * e * 0.27 + a.px * e * 0.27, A[1] + a.dy * e * 0.27 + a.py * e * 0.27], [A[0] + jit(c, e * 0.02), A[1] + jit(c, e * 0.02), 'c'], [A[0] + a.dx * e * 0.27 - a.px * e * 0.27, A[1] + a.dy * e * 0.27 - a.py * e * 0.27]]);
  });
  return [...res.reverse(), ...noteAt(c, moved(a, P(a, 1.14, 0)))];
}, NS);

M('leader', 'arrows', 'Leader line', (c) => {
  const a = aim(c, 1.4, 0.55), e = a.e, hx = a.dx >= 0 ? 1 : -1;
  const res = [dotAt(c, a.tx, a.ty, 2.4), S([[a.tx, a.ty], [a.sx, a.sy, 'c'], [a.sx + hx * e * 0.55, a.sy + jit(c, e * 0.02)]], { w: 0.85 })];
  if (c.o.note) res.push(label(c, c.o.note, a.sx + hx * e * 0.7, a.sy, hx > 0 ? 'start' : 'end', 'center'));
  return res;
}, NS);

M('callout', 'arrows', 'Boxed callout', (c) => {
  const a = aim(c, 1.25, 0.35), e = a.e, text = c.o.note || 'Note', l = flat(label(c, text, 0, 0, 'middle', 'center'));
  const w = noteWidth(text, l.size) + e * 0.5, h = l.size * 1.1 + e * 0.2, across = Math.abs(a.dx) > 0.3;
  l.x = across ? a.sx + Math.sign(a.dx) * w / 2 : a.sx;
  l.y = across ? a.sy : a.sy + Math.sign(a.dy) * h / 2;
  return [dotAt(c, a.tx, a.ty, 2.2), line(c, a.tx, a.ty, a.sx, a.sy, { w: 0.85 }), S(wob(c, roundRect(l.x - w / 2, l.y - h / 2, w, h, e * 0.22), 0.015), { closed: true }), l];
}, NS);

M('arrows', 'arrows', 'Arrows from both sides', (c) => {
  const b = c.box, e = c.fs, g = e * 0.28 + c.pad, len = e * (c.o.length || 1.1), F = c.lines[0], Z = c.lines[c.lines.length - 1];
  const one = (x, y, dx, dy) => [line(c, x - dx * len, y - dy * len, x, y), ...head(c, x, y, Math.atan2(dy, dx), e * 0.3)];
  const sides = sideSet(c, ['left', 'right', 'top', 'bottom'], ['left', 'right']), res = [];
  if (sides.includes('left')) res.push(...one(b.x - g, F.mid, 1, 0));
  if (sides.includes('right')) res.push(...one(b.x2 + g, Z.mid, -1, 0));
  if (sides.includes('top')) res.push(...one(b.cx, b.y - g, 0, 1));
  if (sides.includes('bottom')) res.push(...one(b.cx, b.y2 + g, 0, -1));
  return res;
}, { side: true });

M('bounce', 'arrows', 'Bouncing arrow', (c) => {
  const a = aim(c, 2.3, 0), m = P(a, 0.52, 0);
  const one = bend([a.sx, a.sy], P(a, 0.76, 0.3), m, 6), two = bend(m, P(a, 0.26, 0.24), [a.tx, a.ty], 6);
  return [S(one), S(two), ...tip(c, two, a.e * 0.32), ...noteAt(c, a)];
}, NS);

M('dart', 'arrows', 'Feathered arrow', (c) => {
  const a = aim(c, 1.9, 0.12), e = a.e, d = Math.hypot(a.tx - a.sx, a.ty - a.sy) || 1, ux = (a.tx - a.sx) / d, uy = (a.ty - a.sy) / d;
  const res = [line(c, a.sx, a.sy, a.tx, a.ty), ...head(c, a.tx, a.ty, Math.atan2(uy, ux), e * 0.32)];
  [0, 0.13, 0.26].forEach((k) => {
    const qx = a.sx + ux * e * k, qy = a.sy + uy * e * k;
    [1, -1].forEach((s) => res.push(seg(qx, qy, qx - ux * e * 0.15 - uy * s * e * 0.15, qy - uy * e * 0.15 + ux * s * e * 0.15, { w: 0.85 })));
  });
  return [...res, ...noteAt(c, moved(a, [a.sx - ux * e * 0.16, a.sy - uy * e * 0.16]))];
}, NS);

/* ───────────────────────── Notes and badges ───────────────────────── */

const after = (c, gap = 0.3) => { const L = c.lines[c.lines.length - 1]; return { e: c.fs, L, x: L.x2 + c.fs * gap }; };
const small = (c, k = 0.52) => clamp(c.fs * k, 11, 26);

M('label', 'notes', 'Corner label', (c) => {
  const { e, x, y, s } = cornerPos(c), text = c.o.note || 'new', size = c.o.noteSize || small(c), w = noteWidth(text, size) + size * 0.9;
  const cx = x + s * (w / 2 - e * 0.2), cy = y - size * 0.5;
  return [S(wob(c, roundRect(cx - w / 2, cy - size * 0.62, w, size * 1.24, size * 0.62), 0.012), { closed: true, w: 0.9 }), flat(label(c, text, cx, cy, 'middle', 'center', size))];
}, sample('new', NS));

M('speech', 'notes', 'Comment bubble', (c) => {
  const { e, x, y, s } = cornerPos(c), text = c.o.note || 'hey', size = c.o.noteSize || small(c, 0.6), w = noteWidth(text, size) + size * 1.1, h = size * 1.5;
  const cx = x + s * (w / 2 + e * 0.05), cy = y - h / 2 - e * 0.3, bot = cy + h / 2;
  return [S(wob(c, roundRect(cx - w / 2, cy - h / 2, w, h, e * 0.2), 0.012), { closed: true, w: 0.9 }),
    S([[cx - s * w * 0.3, bot], [cx - s * (w * 0.3 + e * 0.2), bot + e * 0.26, 'c'], [cx - s * (w * 0.3 - e * 0.22), bot]], { w: 0.9 }), flat(label(c, text, cx, cy, 'middle', 'center', size))];
}, sample('hey', NS));

M('footnote', 'notes', 'Footnote number', (c) => {
  const { e, L } = after(c);
  return flat(label(c, c.o.note || '1', L.x2 + e * 0.08, L.top + e * 0.1, 'start', 'center', c.o.noteSize || small(c, 0.56)));
}, sample('1', NOTE));

M('square-badge', 'notes', 'Square badge', (c) => {
  const e = c.fs, b = c.box, right = c.o.side === 'right', cx = right ? b.x2 + e * 0.9 : b.x - e * 0.9, cy = c.lines[0].mid, k = e * 0.48;
  return [poly(wob(c, rect(cx - k, cy - k, cx + k, cy + k))), flat(label(c, c.o.note || '1', cx, cy, 'middle', 'center', e * 0.78))];
}, sample('2', NOTE));

M('bullet', 'notes', 'Bullet', (c) => { const { e, x, y } = beside(c, 0.3); return dotAt(c, x + e * 0.15, y + e * 0.03, 3.4); });

M('plus', 'notes', 'Plus sign', (c) => { const { e, x, y } = beside(c, 0.5); return plus(c, x + e * 0.25, y + e * 0.02, e * 0.24, { w: 1.2 }); });

M('minus', 'notes', 'Minus sign', (c) => { const { e, x, y } = beside(c, 0.5); return seg(x, y + e * 0.02 + jit(c, e * 0.02), x + e * 0.5, y + e * 0.02, { w: 1.2 }); });

const tickBox = (c) => { const { e, x, y } = beside(c, 0.62); return { e, x, y, box: poly(wob(c, rect(x, y - e * 0.27, x + e * 0.56, y + e * 0.29), 0.02)) }; };
M('checkbox', 'notes', 'Empty checkbox', (c) => tickBox(c).box);
M('checked', 'notes', 'Ticked checkbox', (c) => { const { e, x, y, box } = tickBox(c); return [box, tick(c, x + e * 0.22, y + e * 0.18, e * 0.62)]; });
M('crossed', 'notes', 'Crossed checkbox', (c) => { const { e, x, y, box } = tickBox(c); return [box, ...ex(c, x + e * 0.28, y + e * 0.01, e * 0.19, { w: 1.1 })]; });

M('info', 'notes', 'Info sign', (c) => {
  const { e, x, y } = beside(c, 0.95), cx = x + e * 0.47;
  return [circ(c, cx, y, e * 0.45), seg(cx, y - e * 0.06, cx + jit(c, e * 0.01), y + e * 0.24, { w: 1.3 }), dotAt(c, cx, y - e * 0.23, 1.9)];
});

M('warn', 'notes', 'Warning sign', (c) => {
  const { e, x, y } = beside(c, 1.05), cx = x + e * 0.52;
  return [poly(wob(c, [[cx, y - e * 0.52], [cx + e * 0.54, y + e * 0.38], [cx - e * 0.54, y + e * 0.38]], 0.02)), seg(cx, y - e * 0.2, cx, y + e * 0.1, { w: 1.2 }), dotAt(c, cx, y + e * 0.24, 1.8)];
});

M('up', 'notes', 'Up arrow', (c) => {
  const { e, L, x } = after(c, 0.4);
  return [line(c, x, L.base, x + jit(c, e * 0.02), L.top + e * 0.04), ...head(c, x, L.top + e * 0.04, -Math.PI / 2, e * 0.28)];
});

M('down', 'notes', 'Down arrow', (c) => {
  const { e, L, x } = after(c, 0.4);
  return [line(c, x, L.top + e * 0.04, x + jit(c, e * 0.02), L.base), ...head(c, x, L.base, Math.PI / 2, e * 0.28)];
});

M('sticker', 'notes', 'Sticker', (c) => {
  const { e, x, y, s } = cornerPos(c), text = c.o.note || 'new', size = c.o.noteSize || small(c, 0.56), R = Math.max(e * 0.62, noteWidth(text, size) * 0.72 + size * 0.3);
  const cx = x + s * R * 0.62, cy = y - R * 0.55;
  return [S(star(cx, cy, R, 11, 0.84, -Math.PI / 2 + jit(c, 0.2)), { closed: true, w: 0.9 }), Object.assign(label(c, text, cx, cy, 'middle', 'center', size), { rot: -8 * s })];
}, sample('new', NS));

M('pin', 'notes', 'Map pin', (c) => {
  const { e, x, y } = beside(c, 0.7), cx = x + e * 0.35;
  return [S([[cx, y + e * 0.52, 'c'], [cx - e * 0.26, y + e * 0.04], [cx - e * 0.3, y - e * 0.2], [cx, y - e * 0.47], [cx + e * 0.3, y - e * 0.2], [cx + e * 0.26, y + e * 0.04]], { closed: true }), circ(c, cx, y - e * 0.17, e * 0.09, { w: 0.85 })];
});

M('flag', 'notes', 'Flag', (c) => {
  const { e, x, y, s } = cornerPos(c);
  return [line(c, x, y + e * 0.34, x + jit(c, e * 0.02), y - e * 0.68), poly(wob(c, [[x, y - e * 0.68], [x + s * e * 0.52, y - e * 0.5], [x, y - e * 0.3]], 0.02))];
}, { side: true });

M('bookmark', 'notes', 'Bookmark', (c) => {
  const { e, x, y, s } = cornerPos(c), cx = x + s * e * 0.08, l = cx - e * 0.17, r = cx + e * 0.17;
  return poly(wob(c, [[l, y - e * 0.72], [r, y - e * 0.72], [r, y - e * 0.02], [cx, y - e * 0.2], [l, y - e * 0.02]], 0.015));
}, { side: true });

M('clip', 'notes', 'Paper clip', (c) => {
  const b = c.box, e = c.fs, left = !/right/.test(c.o.side || '');
  const put = place(left ? b.x - e * 0.42 : b.x2 + e * 0.16, b.y - e * 0.56, e, left ? 14 : -14);
  return S(put([[0.27, 0.2], [0.27, 0.8], [0.13, 0.94], [0, 0.8], [0, 0.12], [0.1, 0], [0.2, 0.12], [0.2, 0.7], [0.135, 0.78], [0.07, 0.7], [0.07, 0.26]]), { w: 0.9 });
}, { side: true });

M('tally', 'notes', 'Tally marks', (c) => {
  const { e, L, x } = after(c, 0.36), n = clamp(parseInt(c.o.note, 10) || 5, 1, 25), res = [];
  let gx = x;
  for (let i = 0; i < n; i++) {
    if (i % 5 === 4) {
      res.push(seg(gx - e * 0.09, L.base - e * 0.14, gx + e * 0.52, L.top + e * 0.26));
      gx += e * 0.78;
    } else {
      const xx = gx + (i % 5) * e * 0.14;
      res.push(seg(xx + jit(c, e * 0.02), L.top + e * 0.12, xx + jit(c, e * 0.02), L.base));
    }
  }
  return res;
}, sample('7', NOTE));

M('grade', 'notes', 'Grade', (c) => {
  const { e, x, y, s } = cornerPos(c), cx = x + s * e * 0.5;
  return [label(c, c.o.note || 'A+', cx, y - e * 0.2, 'middle', 'center', c.o.noteSize || e * 1.05), line(c, cx - e * 0.42, y + e * 0.36, cx + e * 0.42, y + e * 0.3), line(c, cx + e * 0.36, y + e * 0.46, cx - e * 0.3, y + e * 0.5)];
}, sample('A+', NS));

M('ellipsis', 'notes', 'Trailing dots', (c) => {
  const { e, L, x } = after(c, 0.22);
  return [0, 1, 2].map((i) => dotAt(c, x + i * e * 0.25, L.base - e * 0.04 + jit(c, e * 0.015), 2.1));
});

M('external', 'notes', 'External link', (c) => {
  const { e, L, x } = after(c, 0.26), k = e * 0.5, y = L.base - e * 0.04;
  return [S([[x + k * 0.5, y - k], [x, y - k, 'c'], [x, y, 'c'], [x + k, y, 'c'], [x + k, y - k * 0.5]], { w: 0.9 }), seg(x + k * 0.42, y - k * 0.42, x + k * 1.12, y - k * 1.12, { w: 0.9 }), ...head(c, x + k * 1.12, y - k * 1.12, -Math.PI / 4, e * 0.2, { w: 0.9 })];
});

M('dagger', 'notes', 'Dagger', (c) => {
  const { e, L, x } = after(c, 0.2);
  return [seg(x, L.top - e * 0.03, x + jit(c, e * 0.01), L.top + e * 0.62, { w: 1.1 }), seg(x - e * 0.13, L.top + e * 0.15, x + e * 0.13, L.top + e * 0.15, { w: 1.1 })];
});

M('above', 'notes', 'Note above', (c) => label(c, c.o.note || 'Note', c.box.cx, c.box.y - c.fs * 0.08, 'middle', 'above'), NOTE);
M('below', 'notes', 'Note below', (c) => label(c, c.o.note || 'Note', c.box.cx, c.box.y2 + c.fs * 0.06, 'middle', 'below'), NOTE);

/* ───────────────────────── Margin marks ───────────────────────── */

const mg = (c, gap = 0.45) => {
  const e = c.fs, b = c.box, right = c.o.side === 'right', s = right ? 1 : -1;
  return { e, b, s, x: right ? b.x2 + e * gap : b.x - e * gap, y1: b.y - e * 0.04, y2: b.y2 + e * 0.04, cy: b.cy };
};
const SIDE = { side: true };

M('side-double', 'margins', 'Double margin line', (c) => { const { e, s, x, y1, y2 } = mg(c); return [line(c, x, y1, x, y2), line(c, x + s * e * 0.15, y2, x + s * e * 0.15, y1)]; }, SIDE);
M('side-wavy', 'margins', 'Wavy margin line', (c) => { const { e, x, y1, y2 } = mg(c); return S(zig(c, x, y1, x, y2, e * 0.06, e * 0.26)); }, SIDE);
M('side-dashed', 'margins', 'Dashed margin line', (c) => { const { e, x, y1, y2 } = mg(c); return dashSeg(c, x, y1, x, y2, e * 0.36); }, SIDE);
M('side-dots', 'margins', 'Dotted margin line', (c) => { const { e, x, y1, y2 } = mg(c); return dotSeg(c, x, y1, x, y2, e * 0.24, 1.7); }, SIDE);
M('side-scribble', 'margins', 'Margin scribble', (c) => { const { e, s, x, y1, y2 } = mg(c, 0.55); return S(zig(c, x, y1, x - s * e * 0.02, y2, e * 0.17, e * 0.12, true), { w: 0.85 }); }, SIDE);
M('side-bar', 'margins', 'Quote bar', (c) => { const { e, x, y1, y2 } = mg(c); return line(c, x, y1, x, y2, { abs: e * 0.16, thick: true, o: 0.92 }, 0.3); }, SIDE);

M('side-bracket', 'margins', 'Margin bracket', (c) => {
  const { e, s, x, y1, y2 } = mg(c, 0.4);
  return S([[x - s * e * 0.22, y1], [x, y1, 'c'], [x + jit(c, e * 0.02), y2, 'c'], [x - s * e * 0.22, y2]]);
}, SIDE);

M('side-paren', 'margins', 'Margin parenthesis', (c) => {
  const { e, s, x, y1, y2, cy } = mg(c, 0.36);
  return S([[x - s * e * 0.14, y1 - e * 0.04], [x + s * e * 0.1 + jit(c, e * 0.02), cy], [x - s * e * 0.14, y2 + e * 0.04]]);
}, SIDE);

M('side-brace', 'margins', 'Margin brace', (c) => {
  const { e, s, x, y1, y2, cy } = mg(c, 0.4);
  const res = [S([[x - s * e * 0.18, y1], [x - s * e * 0.02, y1 + e * 0.1], [x, cy - e * 0.16], [x + s * e * 0.2, cy + jit(c, e * 0.02), 'c'], [x, cy + e * 0.16], [x - s * e * 0.02, y2 - e * 0.1], [x - s * e * 0.18, y2]])];
  if (c.o.note) res.push(label(c, c.o.note, x + s * e * 0.38, cy, s < 0 ? 'end' : 'start', 'center'));
  return res;
}, NS);

M('side-span', 'margins', 'Margin span', (c) => {
  const { e, s, x, y1, y2, cy } = mg(c);
  const res = [line(c, x, y1, x, y2), seg(x - e * 0.13, y1, x + e * 0.13, y1), seg(x - e * 0.13, y2, x + e * 0.13, y2)];
  if (c.o.note) res.push(label(c, c.o.note, x + s * e * 0.3, cy, s < 0 ? 'end' : 'start', 'center'));
  return res;
}, NS);

M('side-note', 'margins', 'Margin note', (c) => { const { s, x, cy } = mg(c, 0.4); return label(c, c.o.note || 'Note', x, cy, s < 0 ? 'end' : 'start', 'center'); }, NS);

M('side-number', 'margins', 'Line numbers', (c) => {
  const { e, s, x } = mg(c, 0.4), from = parseInt(c.o.note, 10) || 1;
  return c.lines.map((L, i) => flat(label(c, String(from + i), x, L.mid, s < 0 ? 'end' : 'start', 'center', c.o.noteSize || small(c, 0.6))));
}, sample('1', NS));

M('side-exclaim', 'margins', 'Margin exclamation', (c) => { const { e, s, x, cy } = mg(c, 0.5); return emark(c, x, cy - e * 0.44, cy + e * 0.44, e * 0.05); }, SIDE);
M('side-question', 'margins', 'Margin question', (c) => { const { e, s, x, cy } = mg(c, 0.55); return qmark(c, x, cy - e * 0.46, cy + e * 0.44); }, SIDE);
M('side-star', 'margins', 'Margin star', (c) => { const { e, s, x, cy } = mg(c, 0.62); return S(star(x, cy, e * 0.3, 5, 0.45, -Math.PI / 2 + jit(c, 0.15)), { closed: true }); }, SIDE);

/* ───────────────────────── Proofreading ───────────────────────── */

M('dele', 'proof', 'Delete', (c) =>
  each(c, (L, i) => {
    const e = c.fs, y = L.mid + e * 0.02;
    if (i < c.lines.length - 1) return line(c, L.x - e * 0.06, y, L.x2 + e * 0.06, y);
    return S([[L.x - e * 0.06, y + e * 0.03], [(L.x + L.x2) / 2, y + jit(c, e * 0.02)], [L.x2 + e * 0.12, y], [L.x2 + e * 0.56, y - e * 0.32], [L.x2 + e * 0.46, y - e * 0.7], [L.x2 + e * 0.2, y - e * 0.52], [L.x2 + e * 0.4, y - e * 0.06], [L.x2 + e * 0.7, y + e * 0.16]]);
  }), { fit: 'lines' });

M('transpose', 'proof', 'Transpose', (c) => {
  const b = c.box, e = c.fs, t = b.y - e * 0.08, u = b.y2 + e * 0.04, m = b.cx;
  return S([[b.x - e * 0.05, u - e * 0.1], [b.x - e * 0.05, t + e * 0.12], [b.x + e * 0.1, t], [m - e * 0.12, t + jit(c, e * 0.02)], [m, t + e * 0.14], [m, u - e * 0.14], [m + e * 0.12, u], [b.x2 - e * 0.1, u + jit(c, e * 0.02)], [b.x2 + e * 0.05, u - e * 0.12], [b.x2 + e * 0.05, t + e * 0.1]]);
});

M('close-up', 'proof', 'Close up', (c) => {
  const b = c.box, e = c.fs, k = Math.min(e * 0.5, b.w * 0.4);
  return [S(bend([b.cx - k, b.y + e * 0.02], [b.cx, b.y - e * 0.2], [b.cx + k, b.y + e * 0.02], 6)), S(bend([b.cx - k, b.y2 - e * 0.04], [b.cx, b.y2 + e * 0.18], [b.cx + k, b.y2 - e * 0.04], 6))];
});

const tagged = (c, shapes, text) => {
  const { e, L } = after(c);
  return [...[shapes].flat(4), label(c, c.o.note || text, L.x2 + e * 0.28, L.mid, 'start', 'center')];
};
M('stet', 'proof', 'Let it stand', (c) => tagged(c, each(c, (L) => dotSeg(c, L.x + c.fs * 0.05, L.base + c.fs * 0.2, L.x2 - c.fs * 0.05, L.base + c.fs * 0.2, c.fs * 0.22, 1.6)), 'stet'), sample('', NOTE));
M('ital', 'proof', 'Set in italics', (c) => tagged(c, marks.underline.draw(c), 'ital'), sample('', NOTE));
M('bf', 'proof', 'Set in bold', (c) => tagged(c, marks.wavy.draw(c), 'bf'), sample('', NOTE));
M('caps', 'proof', 'Set in capitals', (c) => tagged(c, marks.triple.draw(c), 'caps'), sample('', NOTE));
M('sp', 'proof', 'Spell out', (c) => [ring(c, 1.08), label(c, c.o.note || 'sp', c.box.x2 + c.fs * 0.72, c.box.cy, 'start', 'center')], sample('', NOTE));

M('lc', 'proof', 'Lower case', (c) => {
  const e = c.fs, F = c.lines[0];
  return [line(c, F.x + e * 0.5, F.top - e * 0.1, F.x + e * 0.02, F.base + e * 0.12), label(c, c.o.note || 'lc', F.x - e * 0.28, F.mid, 'end', 'center')];
}, sample('', NOTE));

M('pilcrow', 'proof', 'New paragraph', (c) => {
  const { e, x, y } = beside(c, 0.75);
  return [S([[x + e * 0.4, y - e * 0.44], [x + e * 0.13, y - e * 0.44], [x, y - e * 0.25], [x + e * 0.13, y - e * 0.06], [x + e * 0.4, y - e * 0.06]], { w: 1.1 }),
    seg(x + e * 0.4, y - e * 0.44, x + e * 0.4 + jit(c, e * 0.01), y + e * 0.42), seg(x + e * 0.56, y - e * 0.44, x + e * 0.56 + jit(c, e * 0.01), y + e * 0.42), seg(x + e * 0.3, y - e * 0.44, x + e * 0.68, y - e * 0.44)];
});

M('space', 'proof', 'Insert space', (c) => {
  const e = c.fs, F = c.lines[0], x = (F.x + F.x2) / 2, y = F.top - e * 0.42, r = e * 0.17;
  return [seg(x, F.top - e * 0.12, x + jit(c, e * 0.02), F.base + e * 0.12, { w: 0.9 }), seg(x - e * 0.04, y - r, x - e * 0.1, y + r, { w: 0.85 }), seg(x + e * 0.1, y - r, x + e * 0.04, y + r, { w: 0.85 }), seg(x - r, y - e * 0.06, x + r, y - e * 0.06, { w: 0.85 }), seg(x - r, y + e * 0.07, x + r, y + e * 0.07, { w: 0.85 })];
});

M('query', 'proof', 'Query', (c) => {
  const e = c.fs, b = c.box, right = c.o.side !== 'left', cx = right ? b.x2 + e * 0.95 : b.x - e * 0.95, cy = c.lines[right ? c.lines.length - 1 : 0].mid;
  return [circ(c, cx, cy, e * 0.62), ...qmark(c, cx, cy - e * 0.44, cy + e * 0.42)];
}, { side: true });

M('indent', 'proof', 'Indent', (c) => {
  const { e, x, y } = beside(c, 0.75);
  return [line(c, x, y, x + e * 0.5, y + jit(c, e * 0.02)), ...head(c, x + e * 0.5, y, 0, e * 0.22), seg(x + e * 0.62, y - e * 0.3, x + e * 0.62, y + e * 0.3)];
});

M('stop', 'proof', 'Full stop', (c) => {
  const { e, L, x } = after(c, 0.32);
  return [circ(c, x + e * 0.04, L.base - e * 0.12, e * 0.2, { w: 0.9 }), dotAt(c, x + e * 0.04, L.base - e * 0.12, 2)];
});

M('break', 'proof', 'Line break', (c) => {
  const { e, L } = after(c);
  return S([[L.x2 + e * 0.13, L.top - e * 0.04], [L.x2 + e * 0.13, L.mid + e * 0.06, 'c'], [L.x2 + e * 0.58, L.mid + e * 0.06 + jit(c, e * 0.02), 'c'], [L.x2 + e * 0.58, L.bottom + e * 0.1]]);
});

M('centre', 'proof', 'Centre', (c) => {
  const b = grow(c, 1.2), e = c.fs, g = e * 0.12, t = e * 0.24;
  return [S([[b.x - g - t, b.y], [b.x - g, b.y, 'c'], [b.x - g + jit(c, e * 0.02), b.y2, 'c'], [b.x - g - t, b.y2]]), S([[b.x2 + g + t, b.y], [b.x2 + g, b.y, 'c'], [b.x2 + g + jit(c, e * 0.02), b.y2, 'c'], [b.x2 + g + t, b.y2]])];
});
