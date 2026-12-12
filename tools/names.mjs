// Lists every mark by family and checks that no name is registered twice or clashes with a keyword.
import { readFileSync, readdirSync } from 'node:fs';
import { marks, families } from '../src/marks.js';
import '../src/more.js';
import { pens } from '../src/pens.js';
const src = readdirSync(new URL('../src/', import.meta.url)).filter((f) => /^marks/.test(f)).map((f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('\n');
const declared = [...src.matchAll(/^(?:M|D)\('([^']+)'/gm)].map((m) => m[1]);
const dup = declared.filter((n, i) => declared.indexOf(n) !== i);
const reserved = new Set([...Object.keys(pens), 'view', 'load', 'hover', 'click', 'manual', 'left', 'right', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'both', 'all', 'repeat', 'fit-box', 'fit-text', 'front', 'behind',
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'teal', 'cyan', 'blue', 'indigo', 'purple', 'pink', 'brown', 'graphite', 'black', 'white', 'snow', 'gold', 'coral', 'salmon', 'tan', 'plum', 'orchid', 'peru', 'linen', 'ivory', 'azure', 'beige', 'bisque', 'khaki', 'lavender', 'maroon', 'navy', 'olive', 'silver', 'gray', 'grey', 'aqua', 'fuchsia', 'magenta', 'crimson', 'chocolate', 'tomato', 'turquoise', 'violet', 'wheat', 'sienna', 'thistle', 'seashell', 'moccasin', 'mintcream', 'honeydew', 'transparent']);
const bad = Object.keys(marks).filter((n) => reserved.has(n) || /^\d|^x\d/.test(n));
for (const f of Object.keys(families)) {
  const ns = Object.keys(marks).filter((n) => marks[n].family === f);
  console.log(f.padEnd(11), String(ns.length).padStart(3), ns.join(' '));
}
console.log('total', Object.keys(marks).length, 'declared', declared.length, 'duplicates', dup.join(' ') || 'none', 'reserved', bad.join(' ') || 'none');
if (dup.length || bad.length) process.exit(1);
