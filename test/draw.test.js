import test from 'node:test';
import assert from 'node:assert/strict';
import { marks, pens } from '../src/index.js';
import { strokes } from '../src/pens.js';
import { rng, hash, clamp } from '../src/util.js';

// A stand-in for measured text, so marks can be drawn without a browser.
function context(name, twoLines) {
  const fs = 30, text = 'Quick marks', w = 0.54 * fs * text.length;
  const line = (x, base, ww) => ({ x, x2: x + ww, w: ww, top: base - 0.75 * fs, bottom: base + 0.21 * fs, base, mid: base - 0.27 * fs, h: 0.96 * fs, fs });
  const lines = twoLines ? [line(140, 100, w - 40), line(100, 140, w - 60)] : [line(100, 120, w)];
  const x = Math.min(...lines.map((L) => L.x)), x2 = Math.max(...lines.map((L) => L.x2));
  const y = lines[0].top, y2 = lines[lines.length - 1].bottom;
  const mark = marks[name];
  const note = mark.sample != null ? mark.sample || undefined : mark.note ? 'nice one' : undefined;
  return {
    lines, fs, o: { mark: name, note, width: 1 }, pad: fs * 0.1, bw: clamp(1 + fs * 0.034, 1.2, 5), rough: 1,
    box: { x, y, x2, y2, w: x2 - x, h: y2 - y, cx: (x + x2) / 2, cy: (y + y2) / 2 },
    r: rng(hash(name + '|' + text) * 7919 + 13),
  };
}

const shapesOf = (name, twoLines) => [marks[name].draw(context(name, twoLines))].flat(4).filter(Boolean);
const finite = (s) => s.text != null || s.pts.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));

test('every mark draws something on one line of text', () => {
  for (const name of Object.keys(marks)) {
    const shapes = shapesOf(name, false);
    assert.ok(shapes.length > 0, `${name} drew nothing`);
    assert.ok(shapes.every(finite), `${name} produced a point that is not a number`);
  }
});

test('every mark draws something on text that wraps onto two lines', () => {
  for (const name of Object.keys(marks)) {
    const shapes = shapesOf(name, true);
    assert.ok(shapes.length > 0, `${name} drew nothing on wrapped text`);
    assert.ok(shapes.every(finite), `${name} produced a point that is not a number on wrapped text`);
  }
});

test('every pen turns every mark into drawable paths', () => {
  for (const penName of Object.keys(pens)) {
    for (const name of Object.keys(marks)) {
      const c = context(name, false);
      const shapes = [marks[name].draw(c)].flat(4).filter((s) => s && s.text == null);
      for (const s of shapes) {
        for (const k of strokes(s, pens[penName], c)) {
          assert.ok(typeof k.d === 'string' && k.d.startsWith('M'), `${name} with ${penName} gave a broken path`);
          assert.ok(!/NaN|undefined/.test(k.d), `${name} with ${penName} gave a path with a bad number`);
        }
      }
    }
  }
});

test('the same seed always gives the same drawing', () => {
  for (const name of ['underline', 'circle', 'highlight', 'scribble', 'burst']) {
    const a = JSON.stringify(shapesOf(name, false));
    const b = JSON.stringify(shapesOf(name, false));
    assert.equal(a, b, `${name} changed between two runs`);
  }
});

test('the seeded random number generator stays between 0 and 1', () => {
  const r = rng(42);
  for (let i = 0; i < 2000; i++) {
    const v = r();
    assert.ok(v >= 0 && v < 1);
  }
  assert.equal(hash('penned'), hash('penned'));
  assert.notEqual(hash('penned'), hash('pennee'));
});
