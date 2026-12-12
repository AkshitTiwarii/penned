// More accents and doodles.
import { line, loop, star, S } from './draw.js';
import { TAU, clamp } from './util.js';
import { M, jit, grow, rot, cornerPos } from './marks.js';
import { seg, dotAt, circ, poly, arc, ell, zig, dashPath, plus, aster, place, bend } from './kit.js';

const SIDE = { side: true };
/** Which side a small accent sits on, and a helper that measures outward from that side. */
const sideOf = (c) => {
  const b = c.box, e = c.fs, s = /left/.test(c.o.side || '') ? -1 : 1;
  return { b, e, s, X: (d) => (s > 0 ? b.x2 + d * e : b.x - d * e) };
};

/* ───────────────────────── Accents ───────────────────────── */

M('halo', 'accents', 'Halo', (c) => {
  const b = c.box, e = c.fs;
  return loop(c, b.cx, b.y - e * 0.34, clamp(b.w * 0.28, e * 0.7, e * 1.6), e * 0.15, 1.08, null, 2);
});

M('drops', 'accents', 'Sweat drops', (c) => {
  const { b, e, s, X } = sideOf(c);
  return [[0.38, 0.02, 0.42, 38], [0.8, -0.34, 0.3, 54], [0.22, -0.5, 0.26, 18]].map(([dx, dy, k, deg]) =>
    S(place(X(dx), b.y + e * dy, e * k, deg + jit(c, 5), s)([[0, -0.5, 'c'], [0.28, 0.1], [0, 0.42], [-0.28, 0.1]]), { closed: true }));
}, SIDE);

M('steam', 'accents', 'Steam', (c) => {
  const b = c.box, e = c.fs, g = Math.min(e * 0.6, b.w * 0.3);
  return [-1, 0, 1].map((i) => S(zig(c, b.cx + i * g, b.y - e * 0.14, b.cx + i * g + jit(c, e * 0.05), b.y - e * (i ? 0.68 : 0.9), e * 0.07, e * 0.2)));
});

M('zzz', 'accents', 'Sleepy', (c) => {
  const { b, e, X } = sideOf(c);
  return [[0.28, 0.06, 0.13], [0.6, -0.28, 0.18], [1.02, -0.68, 0.25]].map(([dx, dy, k]) => {
    const x = X(dx), y = b.y + e * dy, r = e * k;
    return S([[x - r, y - r], [x + r, y - r + jit(c, e * 0.02), 'c'], [x - r, y + r, 'c'], [x + r, y + r + jit(c, e * 0.02)]]);
  });
}, SIDE);

M('music', 'accents', 'Music notes', (c) => {
  const { b, e, s, X } = sideOf(c), res = [];
  const noteHead = (x, y) => S(rot(ell(x, y, e * 0.11, e * 0.08, 10), x, y, -20), { fill: true, closed: true, o: 0.95 });
  const x1 = X(0.34), x2 = x1 + e * 0.42, y1 = b.y + e * 0.16, y2 = y1 - e * 0.09;
  res.push(noteHead(x1, y1), noteHead(x2, y2), seg(x1 + e * 0.09, y1, x1 + e * 0.09, y1 - e * 0.58), seg(x2 + e * 0.09, y2, x2 + e * 0.09, y2 - e * 0.58), seg(x1 + e * 0.09, y1 - e * 0.58, x2 + e * 0.09, y2 - e * 0.58, { w: 2 }));
  const x3 = X(1.0) + (s < 0 ? -e * 0.3 : 0), y3 = b.y - e * 0.45;
  res.push(noteHead(x3, y3), seg(x3 + e * 0.09, y3, x3 + e * 0.09, y3 - e * 0.5), S([[x3 + e * 0.09, y3 - e * 0.5], [x3 + e * 0.26, y3 - e * 0.36], [x3 + e * 0.22, y3 - e * 0.18]]));
  return res;
}, SIDE);

M('bubbles', 'accents', 'Bubbles', (c) => {
  const { b, e, X } = sideOf(c);
  return [[0.32, 0.18, 0.14], [0.66, -0.2, 0.1], [0.36, -0.5, 0.07], [0.9, -0.66, 0.13], [0.14, -0.26, 0.05]].map(([dx, dy, r]) => circ(c, X(dx), b.y + e * dy, e * r, { w: 0.9 }));
}, SIDE);

M('orbit', 'accents', 'Orbit', (c) => {
  const b = grow(c), e = c.fs, ring = loop(c, b.cx, b.cy, b.w / 2 + e * 0.55, b.h / 2 + e * 0.26, 1.03), deg = -5 + jit(c, 1.5);
  const p = rot([[b.cx + (b.w / 2 + e * 0.55) * 0.93, b.cy - (b.h / 2 + e * 0.26) * 0.62]], b.cx, b.cy, deg)[0];
  return [S(rot(ring.pts, b.cx, b.cy, deg), { w: 0.85 }), dotAt(c, p[0], p[1], 3.6)];
});

M('hop', 'accents', 'Hopping trail', (c) => {
  const b = c.box, e = c.fs, y = b.y - e * 0.06, n = b.w > e * 4 ? 3 : 2, res = [];
  for (let i = 0; i < n; i++) {
    const x1 = b.x + (b.w * i) / n, x2 = b.x + (b.w * (i + 1)) / n;
    res.push(...dashPath(bend([x1, y], [(x1 + x2) / 2, y - e * (0.62 - i * 0.12)], [x2, y], 10), 2, 1, { w: 0.9 }));
  }
  res.push(dotAt(c, b.x2 + e * 0.12, y - e * 0.12, 3.4));
  return res;
});

M('rain', 'accents', 'Rain', (c) => {
  const b = c.box, e = c.fs, res = [];
  let i = 0;
  for (let x = b.x + e * 0.1; x <= b.x2; x += e * 0.4, i++) {
    const y = b.y - e * (0.62 + (i % 2) * 0.26) + jit(c, e * 0.05);
    res.push(seg(x + e * 0.08, y, x, y + e * 0.24, { w: 0.9 }));
  }
  return res;
});

M('flakes', 'accents', 'Snowflakes', (c) => {
  const b = c.box, e = c.fs, n = clamp(Math.round(b.w / (e * 1.0)), 3, 8), res = [];
  for (let i = 0; i < n; i++) res.push(...aster(c, b.x + (b.w * (i + 0.5)) / n + jit(c, e * 0.1), b.y - e * (0.36 + (i % 2) * 0.34), e * (0.1 + (i % 3) * 0.035), { w: 0.8 }));
  return res;
});

M('dust', 'accents', 'Dust cloud', (c) => {
  const b = c.box, e = c.fs, s = c.o.side === 'right' ? 1 : -1, x = s > 0 ? b.x2 : b.x, y = b.y2;
  const puff = (dx, dy, r, a0) => S(arc(x + s * e * dx, y + e * dy, e * r, e * r, a0, a0 + 4.5, 8), { w: 0.9 });
  return [puff(0.34, -0.14, 0.17, 1.2), puff(0.72, -0.3, 0.12, 0.6), puff(1.0, -0.08, 0.08, 1.6), seg(x + s * e * 0.15, y + e * 0.1, x + s * e * 0.62, y + e * 0.1 + jit(c, e * 0.02), { w: 0.9 })];
}, SIDE);

M('ping', 'accents', 'Ping', (c) => {
  const { e, x, y, s } = cornerPos(c, 1.2), X = x + s * e * 0.1, Y = y - e * 0.1;
  return [dotAt(c, X, Y, 2.6), circ(c, X, Y, e * 0.21, { w: 0.95 }), circ(c, X, Y, e * 0.4, { w: 0.7 })];
}, SIDE);

M('twinkle', 'accents', 'Twinkles', (c) => {
  const b = c.box, e = c.fs;
  return [...plus(c, b.x2 + e * 0.42, b.y - e * 0.12, e * 0.21), ...plus(c, b.x - e * 0.36, b.y + e * 0.08, e * 0.13), ...plus(c, b.x2 + e * 0.8, b.y + e * 0.52, e * 0.1),
    dotAt(c, b.x2 + e * 0.78, b.y - e * 0.42, 1.7), dotAt(c, b.x - e * 0.12, b.y2 + e * 0.2, 1.7), dotAt(c, b.x - e * 0.62, b.y - e * 0.2, 1.5)];
});

M('echo', 'accents', 'Echo lines', (c) => {
  const b = grow(c, 1.2), e = c.fs;
  return [0.14, 0.3].map((k, i) => S([[b.x2 + e * k, b.y + e * (k + 0.1)], [b.x2 + e * k + jit(c, e * 0.02), b.y2 + e * k, 'c'], [b.x + e * (k + 0.2), b.y2 + e * k + jit(c, e * 0.02)]], { w: i ? 0.75 : 1 }));
});

M('fireworks', 'accents', 'Fireworks', (c) => {
  const b = c.box, e = c.fs, res = [];
  [[b.x + e * 0.15, b.y - e * 0.52, 0.3, 8], [b.x2 - e * 0.1, b.y - e * 0.66, 0.42, 10], [b.cx, b.y - e * 0.42, 0.2, 6]].forEach(([x, y, r, n]) => {
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n + jit(c, 0.1), k = e * r * (0.85 + c.r() * 0.3);
      res.push(seg(x + Math.cos(a) * k * 0.4, y + Math.sin(a) * k * 0.4, x + Math.cos(a) * k, y + Math.sin(a) * k, { w: 0.85 }));
    }
  });
  return res;
});

M('swirl', 'accents', 'Breeze', (c) => {
  const { b, e, s, X } = sideOf(c), y = b.cy + e * 0.06, at = (d) => X(d);
  return [S([[at(0.2), y], [at(0.75), y - e * 0.02], [at(1.05), y - e * 0.22], [at(0.86), y - e * 0.42], [at(0.66), y - e * 0.26], [at(0.84), y - e * 0.13]]), line(c, at(0.3), y + e * 0.22, at(0.9), y + e * 0.2), seg(at(0.2), y - e * 0.24, at(0.5), y - e * 0.25)];
}, SIDE);

M('crackle', 'accents', 'Crackle', (c) => {
  const b = c.box, e = c.fs;
  return [[b.x - e * 0.1, b.y - e * 0.05, -0.7, -0.7], [b.cx, b.y - e * 0.2, 0.1, -1], [b.x2 + e * 0.1, b.y - e * 0.05, 0.7, -0.7]].map(([x, y, dx, dy]) => S(zig(c, x, y, x + dx * e * 0.55, y + dy * e * 0.55, e * 0.08, e * 0.14, true)));
});

/* ───────────────────────── Doodles ───────────────────────── */

/** A small drawing at a top corner. The function gets tools that work in units of the doodle size. */
const D = (name, title, fn, deg = 0, size = 0.9, lift = 0.32) =>
  M(name, 'doodles', title, (c) => {
    const { e, x, y, s } = cornerPos(c, 1.5), k = e * size, ox = x + s * e * 0.2, oy = y - e * lift;
    const put = place(ox, oy, k, (deg + jit(c, 3)) * s, s);
    const t = {
      c, k,
      path: (pts, extra) => S(put(pts), extra),
      shape: (pts, extra) => S(put(pts), Object.assign({ closed: true }, extra)),
      ring: (ux, uy, r, extra) => { const p = put([[ux, uy]])[0]; return circ(c, p[0], p[1], r * k, extra); },
      dot: (ux, uy, w = 1.8) => { const p = put([[ux, uy]])[0]; return dotAt(c, p[0], p[1], w); },
      seg: (x1, y1, x2, y2, extra) => S(put([[x1, y1], [x2, y2]]), extra),
    };
    return fn(t);
  }, SIDE);

D('flame', 'Flame', (t) => [t.shape([[0.02, -0.55, 'c'], [0.3, -0.1], [0.32, 0.25], [0, 0.5], [-0.32, 0.25], [-0.26, -0.04], [-0.1, -0.22]]), t.shape([[0.02, 0.02, 'c'], [0.14, 0.24], [0, 0.4], [-0.14, 0.24]], { w: 0.85 })]);

D('bolt', 'Lightning bolt', (t) => t.shape([[0.12, -0.56, 'c'], [-0.26, 0.04, 'c'], [0, 0.04, 'c'], [-0.12, 0.56, 'c'], [0.3, -0.1, 'c'], [0.04, -0.1, 'c']]), 8);

D('bulb', 'Light bulb', (t) => [
  t.path([[-0.11, 0.24], [-0.13, 0.1], [-0.3, -0.1], [-0.21, -0.36], [0, -0.44], [0.21, -0.36], [0.3, -0.1], [0.13, 0.1], [0.11, 0.24]]),
  t.seg(-0.12, 0.25, 0.12, 0.25), t.seg(-0.09, 0.36, 0.09, 0.36),
  t.seg(0, -0.58, 0, -0.72, { w: 0.85 }), t.seg(-0.4, -0.42, -0.5, -0.52, { w: 0.85 }), t.seg(0.4, -0.42, 0.5, -0.52, { w: 0.85 }),
], 0, 0.9, 0.42);

D('flower', 'Flower', (t) => [...[0, 1, 2, 3, 4].map((i) => t.ring(Math.cos((TAU * i) / 5 - 1.57) * 0.27, Math.sin((TAU * i) / 5 - 1.57) * 0.27, 0.16, { w: 0.9 })), t.ring(0, 0, 0.1)]);

D('leaf', 'Leaf', (t) => [t.shape([[-0.42, 0.36, 'c'], [-0.3, -0.18], [0.42, -0.42, 'c'], [0.2, 0.22]]), t.path([[-0.42, 0.36], [-0.05, 0.02], [0.26, -0.28]], { w: 0.8 })]);

D('sun', 'Sun', (t) => {
  const res = [t.ring(0, 0, 0.24)];
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8 + 0.2, k = i % 2 ? 0.48 : 0.56;
    res.push(t.seg(Math.cos(a) * 0.36, Math.sin(a) * 0.36, Math.cos(a) * k, Math.sin(a) * k));
  }
  return res;
});

D('moon', 'Moon', (t) => {
  const outer = arc(0, 0, 0.44, 0.44, -1.07, -5.21, 10), inner = bend(outer[10], [-0.1, 0], outer[0], 6).slice(1, -1);
  outer[0].push('c'); outer[10].push('c');
  return t.shape([...outer, ...inner]);
}, -18);

D('puff', 'Little cloud', (t) => t.shape([[-0.46, 0.2, 'c'], [-0.52, 0.02], [-0.32, -0.12], [-0.22, -0.36], [0.08, -0.38], [0.2, -0.2], [0.44, -0.16], [0.52, 0.04], [0.42, 0.2, 'c']]));

const face = (t, mouth) => [t.ring(0, 0, 0.44), t.dot(-0.15, -0.1, 2), t.dot(0.15, -0.1, 2), t.path(mouth, { w: 1.1 })];
D('smiley', 'Smiley', (t) => face(t, [[-0.2, 0.1], [0, 0.26], [0.2, 0.1]]), -6);
D('sad', 'Sad face', (t) => face(t, [[-0.18, 0.24], [0, 0.12], [0.18, 0.24]]), 6);

D('hat', 'Party hat', (t) => [t.shape([[-0.3, 0.38, 'c'], [0, -0.42, 'c'], [0.3, 0.38, 'c']]), t.ring(0, -0.5, 0.075), t.path([[-0.17, 0.05], [-0.02, -0.02, 'c'], [0.06, 0.12, 'c'], [0.2, 0.04]], { w: 0.85 })], 14, 0.9, 0.36);

D('bow', 'Bow', (t) => [t.shape([[-0.06, 0, 'c'], [-0.46, -0.26, 'c'], [-0.46, 0.26, 'c']]), t.shape([[0.06, 0, 'c'], [0.46, -0.26, 'c'], [0.46, 0.26, 'c']]), t.ring(0, 0, 0.085),
  t.path([[-0.04, 0.08], [-0.16, 0.42]], { w: 0.9 }), t.path([[0.04, 0.08], [0.16, 0.42]], { w: 0.9 })], -8);

D('gem', 'Gem', (t) => [t.shape([[-0.42, -0.12, 'c'], [-0.24, -0.38, 'c'], [0.24, -0.38, 'c'], [0.42, -0.12, 'c'], [0, 0.44, 'c']]), t.seg(-0.42, -0.12, 0.42, -0.12, { w: 0.85 }),
  t.path([[-0.24, -0.38], [-0.13, -0.12, 'c'], [0, 0.44]], { w: 0.75 }), t.path([[0.24, -0.38], [0.13, -0.12, 'c'], [0, 0.44]], { w: 0.75 })]);

D('medal', 'Medal', (t) => [t.ring(0, -0.14, 0.29), t.shape(star(0, -0.14, 0.14, 5, 0.46), { w: 0.8 }),
  t.path([[-0.15, 0.12], [-0.27, 0.56, 'c'], [-0.13, 0.44, 'c'], [-0.03, 0.54, 'c'], [-0.01, 0.16]], { w: 0.9 }), t.path([[0.15, 0.12], [0.27, 0.56, 'c'], [0.13, 0.44, 'c'], [0.03, 0.54, 'c'], [0.01, 0.16]], { w: 0.9 })], 0, 0.9, 0.2);

D('rocket', 'Rocket', (t) => [t.shape([[0, -0.56, 'c'], [0.19, -0.2], [0.16, 0.26, 'c'], [-0.16, 0.26, 'c'], [-0.19, -0.2]]), t.ring(0, -0.12, 0.075, { w: 0.85 }),
  t.path([[-0.17, 0.02], [-0.34, 0.32, 'c'], [-0.16, 0.26]]), t.path([[0.17, 0.02], [0.34, 0.32, 'c'], [0.16, 0.26]]), t.path([[-0.08, 0.32], [0, 0.56, 'c'], [0.08, 0.32]], { w: 0.9 })], 32);

D('anger', 'Anger mark', (t) => [0, 1, 2, 3].map((i) => {
  const a = (Math.PI / 2) * i, cs = Math.cos(a), sn = Math.sin(a), r = (x, y) => [x * cs - y * sn, x * sn + y * cs];
  return t.path([r(0.08, 0.36), r(0.11, 0.11), r(0.36, 0.08)], { w: 1.15 });
}), 10, 0.8);

D('balloon', 'Balloon', (t) => [t.shape(ell(0, -0.2, 0.28, 0.34, 12)), t.shape([[0, 0.14, 'c'], [-0.06, 0.22, 'c'], [0.06, 0.22, 'c']], { w: 0.8 }), t.path([[0, 0.22], [0.06, 0.36], [-0.05, 0.5], [0.03, 0.66]], { w: 0.75 })], 8, 0.9, 0.5);

D('umbrella', 'Umbrella', (t) => [t.path([[-0.48, 0.0, 'c'], [-0.4, -0.3], [0, -0.46], [0.4, -0.3], [0.48, 0.0, 'c'], [0.32, -0.08], [0.16, 0.0, 'c'], [0, -0.08], [-0.16, 0.0, 'c'], [-0.32, -0.08], [-0.48, 0.0]]),
  t.path([[0, -0.08], [0, 0.4], [-0.07, 0.5], [-0.16, 0.42]])], 12);

D('planet', 'Planet', (t) => [t.ring(0, 0, 0.27), t.shape(rot(ell(0, 0, 0.54, 0.13, 14), 0, 0, -20), { w: 0.85 })]);

D('ghost', 'Ghost', (t) => [t.shape([[-0.3, 0.42, 'c'], [-0.31, -0.1], [-0.21, -0.38], [0, -0.46], [0.21, -0.38], [0.31, -0.1], [0.3, 0.42, 'c'], [0.15, 0.3], [0, 0.42, 'c'], [-0.15, 0.3]]), t.dot(-0.1, -0.12, 2.1), t.dot(0.1, -0.12, 2.1)], -6);

D('paw', 'Paw print', (t) => [t.shape(ell(0, 0.17, 0.21, 0.17, 10)), t.ring(-0.27, -0.06, 0.08, { w: 0.9 }), t.ring(-0.1, -0.25, 0.085, { w: 0.9 }), t.ring(0.1, -0.25, 0.085, { w: 0.9 }), t.ring(0.27, -0.06, 0.08, { w: 0.9 })], 12);

D('coffee', 'Coffee cup', (t) => [t.path([[-0.3, -0.06], [-0.24, 0.4, 'c'], [0.2, 0.4, 'c'], [0.26, -0.06]]), t.seg(-0.35, -0.06, 0.31, -0.06), t.path([[0.25, 0.04], [0.43, 0.06], [0.41, 0.25], [0.23, 0.28]], { w: 0.9 }),
  t.path([[-0.1, -0.2], [-0.15, -0.32], [-0.06, -0.42], [-0.1, -0.54]], { w: 0.75 }), t.path([[0.1, -0.2], [0.05, -0.32], [0.14, -0.42], [0.1, -0.54]], { w: 0.75 })], 0, 0.9, 0.36);

/* Doodles that sit on the text itself. */

M('eyes', 'doodles', 'Googly eyes', (c) => {
  const b = c.box, e = c.fs, y = b.y - e * 0.42;
  return [-1, 1].flatMap((s) => [circ(c, b.cx + s * e * 0.24, y, e * 0.21), dotAt(c, b.cx + s * e * 0.24 + e * 0.06, y + e * 0.05, 3)]);
});

M('ears', 'doodles', 'Cat ears', (c) => {
  const b = c.box, e = c.fs, k = Math.min(e * 0.5, b.w * 0.25);
  return [-1, 1].map((s) => {
    const x = s < 0 ? b.x + k : b.x2 - k;
    return S([[x - e * 0.24, b.y - e * 0.06], [x + s * e * 0.1 + jit(c, e * 0.02), b.y - e * 0.56, 'c'], [x + e * 0.24, b.y - e * 0.06]]);
  });
});

M('wings', 'doodles', 'Wings', (c) => {
  const b = c.box, e = c.fs;
  return [-1, 1].map((s) => S(place((s < 0 ? b.x : b.x2) + s * e * 0.14, b.cy, e, jit(c, 3), s)([[0, 0.12], [0.26, -0.38], [0.84, -0.5, 'c'], [0.56, -0.22], [0.66, -0.2, 'c'], [0.4, 0], [0.48, 0.04, 'c'], [0.2, 0.2], [0, 0.12]])));
});

M('blush', 'doodles', 'Blush', (c) => {
  const b = c.box, e = c.fs, y = c.lines[c.lines.length - 1].base + e * 0.02;
  return [-1, 1].flatMap((s) => [0, 1, 2].map((i) => {
    const x = (s < 0 ? b.x - e * 0.62 : b.x2 + e * 0.24) + i * e * 0.15;
    return seg(x + e * 0.1, y - e * 0.3 + jit(c, e * 0.02), x, y - e * 0.08, { w: 0.9 });
  }));
});
