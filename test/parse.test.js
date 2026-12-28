import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, marks, pens, colors, families, defaults, defineMark, definePen, version } from '../src/index.js';

test('parse reads a mark, a pen and a colour in any order', () => {
  assert.deepEqual(parse('circle marker red'), { mark: 'circle', pen: 'marker', color: 'red' });
  assert.deepEqual(parse('red marker circle'), { mark: 'circle', pen: 'marker', color: 'red' });
});

test('parse reads triggers, sides and flags', () => {
  const o = parse('arrow hover top-right repeat front');
  assert.equal(o.mark, 'arrow');
  assert.equal(o.on, 'hover');
  assert.equal(o.side, 'top-right');
  assert.equal(o.repeat, true);
  assert.equal(o.layer, 'front');
  assert.equal(parse('highlight behind').layer, 'back');
  assert.equal(parse('box fit-text').fit, 'text');
  assert.equal(parse('box fit-box').fit, 'box');
});

test('parse reads durations and widths', () => {
  assert.equal(parse('underline 600ms').duration, 600);
  assert.equal(parse('underline 1.2s').duration, 1200);
  assert.equal(parse('underline x2').width, 2);
  assert.equal(parse('underline x0.5').width, 0.5);
});

test('parse keeps an unknown word as a colour, with its case', () => {
  assert.equal(parse('underline #FF0066').color, '#FF0066');
  assert.equal(parse('underline rebeccapurple').color, 'rebeccapurple');
});

test('parse copes with empty input', () => {
  assert.deepEqual(parse(''), {});
  assert.deepEqual(parse(undefined), {});
  assert.deepEqual(parse('   '), {});
});

test('the first mark name wins and a second one is not lost silently as a mark', () => {
  const o = parse('circle box');
  assert.equal(o.mark, 'circle');
});

test('the library ships the marks, pens and colours it promises', () => {
  assert.equal(Object.keys(marks).length, 285);
  assert.equal(Object.keys(pens).length, 8);
  assert.equal(Object.keys(colors).length, 16);
  assert.equal(Object.keys(families).length, 11);
  assert.equal(version, JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
  assert.equal(defaults.mark, 'underline');
});

test('every mark belongs to a known family and has a label and a draw function', () => {
  for (const [name, m] of Object.entries(marks)) {
    assert.ok(families[m.family], `${name} has the unknown family ${m.family}`);
    assert.equal(typeof m.draw, 'function', `${name} cannot draw`);
    assert.ok(m.label && typeof m.label === 'string', `${name} has no label`);
  }
});

test('no mark name collides with a pen, a trigger, a side or a colour', () => {
  const reserved = new Set([
    ...Object.keys(pens), ...Object.keys(colors),
    'view', 'load', 'hover', 'click', 'manual',
    'left', 'right', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'both', 'all',
    'repeat', 'fit-box', 'fit-text', 'front', 'behind',
  ]);
  for (const name of Object.keys(marks)) assert.ok(!reserved.has(name), `${name} is a reserved word`);
});

test('defineMark and definePen register new entries that parse understands', () => {
  defineMark('test-dash', { family: 'lines', label: 'Test dash', draw: () => [] });
  definePen('test-pen', { label: 'Test pen', w: 1.4 });
  assert.deepEqual(parse('test-dash test-pen'), { mark: 'test-dash', pen: 'test-pen' });
  delete marks['test-dash'];
  delete pens['test-pen'];
});
