// Offline contact sheet: draws every mark on a mock line of text and saves a PNG.
// Usage: node tools/preview.mjs [pen] [family] [out.png] [two-line]
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { marks, families } from '../src/marks.js';
import '../src/more.js';
import { pens, strokes } from '../src/pens.js';
import { rng, hash, clamp, bounds } from '../src/util.js';

const [penName = 'ink', fam = '', out = '/tmp/penned-sheet.png', multi = '', from = '0', count = '999'] = process.argv.slice(2);
const pen = pens[penName];
const names = Object.keys(marks).filter((n) => !fam || marks[n].family === fam).slice(+from, +from + +count);
const cols = 5, CW = 330, CH = 170, fs = 30;
let body = '', defs = '';
names.forEach((name, i) => {
  const mark = marks[name];
  const ox = (i % cols) * CW, oy = Math.floor(i / cols) * CH;
  const text = 'Quick marks', w = 0.54 * fs * text.length;
  const mk = (x, base, ww) => ({ x, x2: x + ww, w: ww, top: base - 0.75 * fs, bottom: base + 0.21 * fs, base, mid: base - 0.27 * fs, h: 0.96 * fs, fs });
  const x0 = ox + (CW - w) / 2, b0 = oy + CH / 2 + 10;
  const lines = multi ? [mk(x0 + 40, b0 - 20, w - 40), mk(x0, b0 + 20, w - 60)] : [mk(x0, b0, w)];
  const x = Math.min(...lines.map((L) => L.x)), x2 = Math.max(...lines.map((L) => L.x2)), y = lines[0].top, y2 = lines[lines.length - 1].bottom;
  const o = { mark: name, note: mark.sample != null ? mark.sample || undefined : mark.note ? 'nice one' : undefined, width: 1 };
  const seed = hash(name + '|' + text);
  const c = { lines, box: { x, y, x2, y2, w: x2 - x, h: y2 - y, cx: (x + x2) / 2, cy: (y + y2) / 2 }, fs, o, pad: fs * 0.1, bw: clamp(1 + fs * 0.034, 1.2, 5), rough: 1, r: rng(seed * 7919 + 13) };
  let shapes = [mark.draw(c)].flat(4).filter(Boolean);
  const color = mark.tint || pen.tint ? '#ffd21f' : '#e5484d';
  let front = '', texts = '', bb = [1e9, 1e9, -1e9, -1e9], maxW = 0;
  shapes.forEach((s) => {
    if (s.text != null) {
      const yy = s.va === 'above' ? s.y - s.size * 0.26 : s.va === 'below' ? s.y + s.size * 0.78 : s.y + s.size * 0.3;
      texts += `<text x="${s.x}" y="${yy}" text-anchor="${s.anchor}" font-size="${s.size}" font-family="Comic Neue, Comic Sans MS, Inter" font-style="italic" fill="${color}" transform="rotate(${s.rot || 0} ${s.x} ${s.y})">${s.text}</text>`;
      return;
    }
    const b = bounds(s.pts); bb = [Math.min(bb[0], b[0]), Math.min(bb[1], b[1]), Math.max(bb[2], b[2]), Math.max(bb[3], b[3])];
    strokes(s, pen, c).forEach((k) => {
      maxW = Math.max(maxW, k.w || 0);
      front += k.fill ? `<path d="${k.d}" fill="${color}" opacity="${k.o}"/>`
        : `<path d="${k.d}" fill="none" stroke="${color}" stroke-width="${k.w.toFixed(2)}" stroke-linecap="${k.cap || 'round'}" stroke-linejoin="round" opacity="${k.o}"/>`;
    });
  });
  let filt = '';
  if (pen.grain) {
    const [warp, freq, slope, cut] = pen.grain, id = 'g' + i, pad = maxW + warp * 2 + 6;
    defs += `<filter id="${id}" filterUnits="userSpaceOnUse" x="${bb[0] - pad}" y="${bb[1] - pad}" width="${bb[2] - bb[0] + pad * 2}" height="${bb[3] - bb[1] + pad * 2}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${seed % 997}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="${warp}" xChannelSelector="R" yChannelSelector="G" result="r"/><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${(seed % 997) + 11}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${slope} 0 0 0 ${cut}" result="m"/><feComposite in="r" in2="m" operator="in"/></filter>`;
    filt = ` filter="url(#${id})"`;
  }
  const label = `<text x="${ox + 8}" y="${oy + 16}" font-size="11" font-family="Inter" fill="#999">${name}</text><rect x="${ox + 2}" y="${oy + 2}" width="${CW - 4}" height="${CH - 4}" rx="8" fill="none" stroke="#eee"/>`;
  const txt = lines.map((L, j) => `<text x="${L.x}" y="${L.base}" font-size="${fs}" font-family="Inter" font-weight="600" fill="#1b1b1f" textLength="${L.w}" lengthAdjust="spacingAndGlyphs">${j ? text.slice(0, 8) : multi ? text.slice(0, 9) : text}</text>`).join('');
  const g = `<g${filt}>${front}</g>${texts}`;
  body += label + (mark.back ? g + txt : txt + g);
});
const W = cols * CW, H = Math.ceil(names.length / cols) * CH;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#fff"/><defs>${defs}</defs>${body}</svg>`;
const png = new Resvg(svg, { fitTo: { mode: 'width', value: W * 1.5 }, font: { loadSystemFonts: true } }).render().asPng();
writeFileSync(out, png);
console.log(out, names.length, 'marks');
