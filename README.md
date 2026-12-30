[![npm](https://img.shields.io/npm/v/penned?style=flat-square)](https://www.npmjs.com/package/penned) [![Weekly downloads](https://img.shields.io/npm/dw/penned?style=flat-square)](https://www.npmjs.com/package/penned) [![Bundle size](https://img.shields.io/bundlephobia/minzip/penned?style=flat-square)](https://bundlephobia.com/package/penned) [![Direct dependencies](https://img.shields.io/badge/dependencies-0-238636?style=flat-square)](https://www.npmjs.com/package/penned?activeTab=dependencies) [![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](https://github.com/AkshitTiwarii/penned/blob/main/LICENSE) [![GitHub stars](https://img.shields.io/github/stars/AkshitTiwarii/penned?style=flat-square)](https://github.com/AkshitTiwarii/penned/stargazers)

# Penned

Draw an animated annotation around a page element.

**[Try the live playground](https://penned.akshittiwari.cv)** · [Akshit Tiwari](https://akshittiwari.cv)

```sh
npm install penned
```

```js
import { pen } from 'penned';
const label = document.body.appendChild(document.createElement('span'));
label.textContent = 'Remember this';
pen(label, 'underline brush');
```

<p align="center">
  <img src="https://raw.githubusercontent.com/AkshitTiwarii/penned/main/.github/assets/banner.svg" alt="Penned. Hand-drawn annotations for the web." width="100%">
</p>

<p align="center">
  <a href="https://penned.akshittiwari.cv"><b>Website</b></a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;
  <a href="https://github.com/AkshitTiwarii/penned/issues"><b>Issues</b></a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;
  <a href="https://github.com/sponsors/AkshitTiwarii"><b>Sponsor</b></a>
</p>

Hand-drawn annotations for the web. Penned underlines, circles, highlights and points at anything on your page, and every stroke draws itself.

```html
<script src="https://unpkg.com/penned"></script>

<p>Keep the sentence that is <span data-pen="circle marker red">true</span>.</p>
```

You add one attribute. Penned measures the text, draws the mark as an SVG, animates the stroke and keeps the mark in place when the page changes.

- **285 marks** in 11 families, from a plain underline to proofreading marks, arrows with handwritten notes and small doodles.
- **8 pens**: ink, ballpoint, pencil, crayon, marker, brush, chalk and highlighter.
- **No dependencies.** The full script is 31 KB gzipped, and the lite build with the 68 core marks is 16 KB.
- **HTML first.** A `data-pen` attribute is enough, and React, Vue and Svelte bindings ship in the same package.
- **It stays attached.** Marks are measured again when the window resizes, when a web font loads and when the text changes.
- **Wrapped text works.** A phrase that breaks across three lines gets three underlines, or one circle around all of it.

## Install

```sh
npm i penned
```

You can also load the script from a CDN, as in the example above. The script tag build finds every `data-pen` attribute by itself.

## Use it in HTML

Describe the mark in plain words, in any order: a mark, a pen, a colour and a trigger.

```html
<h1>Ship the <em data-pen="underline brush">small</em> version first.</h1>

<span data-pen="highlight">Highlights sit behind the text.</span>

<a href="/pricing" data-pen="underline blue hover">Pricing</a>

<b data-pen="arrow right" data-pen-note="new price">$19</b>

<!-- Two marks on one element are separated by a semicolon. -->
<span data-pen="strike red; circle marker">old plan</span>
```

In a project with a bundler, start the same behaviour with one import.

```js
import 'penned/auto';
```

### Words you can use

| Word | Meaning |
| --- | --- |
| `circle`, `underline`, `highlight` and 282 more | The mark. The default is `underline`. |
| `ink`, `ballpoint`, `pencil`, `crayon`, `marker`, `brush`, `chalk`, `highlighter` | The pen. The default is `ink`. |
| `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `teal`, `cyan`, `blue`, `indigo`, `purple`, `pink`, `brown`, `graphite`, `black`, `white` | A named colour. Any other word is passed on as a CSS colour, so `#ff0066` works too. |
| `view`, `load`, `hover`, `click`, `manual` | When the mark is drawn. The default is `view`, which waits until the element scrolls into view. |
| `left`, `right`, `top`, `bottom`, `top-left`, `top-right`, `bottom-left`, `bottom-right`, `both`, `all` | The side for arrows, notes, brackets and margin marks. |
| `repeat` | Draw again each time the element comes back into view. |
| `600ms`, `1.2s` | A fixed drawing time. |
| `x2`, `x0.5` | Stroke thickness as a multiplier. |
| `front`, `behind` | Force the mark in front of the text or behind it. |
| `fit-text`, `fit-box` | Measure the text itself or the element's box. |

Every option also has its own attribute, such as `data-pen-note`, `data-pen-delay`, `data-pen-rough` and `data-pen-seed`.

## Use it in JavaScript

```js
import { pen } from 'penned';

pen('h1 em', 'underline brush');

const note = pen('#price', { mark: 'arrow', note: 'new price', on: 'manual' });
await note.show();
```

`pen()` returns an annotation.

| Member | What it does |
| --- | --- |
| `show()` | Draws the mark. The promise resolves when the drawing has finished. |
| `hide()` | Erases the mark by running the drawing backwards. |
| `toggle()` | Shows a hidden mark and hides a visible one. |
| `replay()` | Erases the mark at once and draws it again. |
| `progress(0.5)` | Shows a part of the drawing, which links a mark to scrolling. |
| `update(options)` | Changes options. A short description such as `'circle red'` works too. |
| `refresh()` | Measures the element again and redraws. |
| `remove()` | Removes the drawing and every listener. |

Other exports:

- `pen.all(selector, options)` annotates every match and returns a group with `show()`, `hide()`, `replay()`, `update()` and `remove()`.
- `group(annotations, { gap })` plays several annotations one after another.
- `unpen(target)` removes every annotation from an element.
- `prose(root)` draws the `mark`, `u`, `ins`, `del` and `s` tags inside an article by hand, so Markdown and CMS content needs no attributes.
- `refresh()` measures every annotation again after a layout change that Penned cannot see.
- `defaults` holds the options every annotation starts from, and `colors` holds the named colours.

The element fires `penned:show`, `penned:shown`, `penned:hide` and `penned:hidden` events.

### Options

| Option | Default | Meaning |
| --- | --- | --- |
| `mark` | `'underline'` | Which mark to draw. |
| `pen` | `'ink'` | Which pen draws it. |
| `on` | `'view'` | `view`, `load`, `hover`, `click` or `manual`. |
| `color` | text colour | A named colour or any CSS colour. |
| `width` | `1` | Stroke thickness as a multiplier. |
| `rough` | `1` | How unsteady the hand is. `0` is ruler straight. |
| `speed` | `1` | Drawing speed as a multiplier. |
| `delay` | `0` | Milliseconds to wait before drawing starts. |
| `duration` | | A fixed drawing time in milliseconds. It overrides `speed`. |
| `padding` | | Extra space between the text and the mark, in pixels. |
| `seed` | from the text | A number that fixes the wobble. |
| `repeat` | `false` | Draw again each time the element comes back into view. |
| `stagger` | `true` | Draw the strokes one after another. |
| `fit` | `'auto'` | `text` measures the letters and `box` measures the element. |
| `layer` | | `front` or `back`. |
| `side` | | Where arrows, notes, brackets and margin marks sit. |
| `note` | | Handwritten text for marks that carry a note. |
| `noteSize` | | Note size in pixels. |
| `length` | | Length of an arrow or a pointer, in pixels. |
| `wrap` | `22` | How many characters a note may hold before it wraps. |
| `opacity` | | Opacity from 0 to 1. |
| `motion` | `'auto'` | `always` keeps the animation even when the visitor prefers reduced motion. |

## React

```jsx
import { Pen, usePen } from 'penned/react';

export function Price() {
  return <p>Now only <Pen mark="circle" pen="marker">$19</Pen> a month.</p>;
}

export function Title() {
  const [ref] = usePen('underline brush blue');
  return <h1 ref={ref}>Release notes</h1>;
}
```

Pass `show={true}` or `show={false}` to `Pen` when you want to control the mark yourself.

## Vue

```vue
<script setup>
import { vPen } from 'penned/vue';
</script>

<template>
  <h1>Ship the <em v-pen="'underline brush'">small</em> version first.</h1>
</template>
```

## Svelte

```svelte
<script>
  import { pen } from 'penned/svelte';
</script>

<h1>Ship the <em use:pen={'underline brush'}>small</em> version first.</h1>
```

Svelte 5 projects can use the attachment instead: `{@attach penned('underline brush')}`.

## Colours and theming

A mark without a colour uses the text colour, and a highlight uses a soft yellow. Two CSS variables change that for a whole page or one section.

```css
:root {
  --pen-color: #e5484d;
  --pen-highlight: #ffe066;
}
```

## The marks

| Family | Count | Marks |
| --- | --- | --- |
| Underlines | 37 | underline, double, wavy, zigzag, dashed, dotted, swoosh, loop, scribble, arrowline, overline, triple, thick, taper, curve, squiggle, double-wavy, coil, braid, dashdot, trail, ticks, rail, scallop, castle, sawtooth, bunting, beads, chain, stitches, grass, ground, pulse, flourish, flick, measure, rules |
| Highlights | 27 | highlight, half, hatch, crosshatch, shade, tape, blob, offset, underlight, sweep, block, skew, pillfill, glow, stripes, bars, dots, waves, loopfill, sticky, ribbon, tagfill, torn, edge, drybrush, starfill, cloudfill |
| Circles and boxes | 37 | circle, rings, box, round, cloud, burst, lasso, bubble, stamp, shadow, stitch, scrawl, dashed-circle, dotted-circle, spiral, pebble, target, octagon, diamond, hexagon, slant, ticket, pricetag, banner, signpost, double-box, dotted-box, wavy-box, zigzag-box, postage, thought, fold, tab, pinned, inheart, shield, cutout |
| Brackets and frames | 24 | underbrace, overbrace, bracket, brace, parens, corners, quotes, angles, chevrons, pipes, double-bracket, slashes, asterisks, dashes, flank, tildes, curlyquotes, swashes, laurel, hooks, crop, mounts, arc, cup |
| Cross-outs | 19 | strike, double-strike, wavy-strike, cross, scratch, slash, redact, zigzag-strike, loop-strike, dashed-strike, dotted-strike, heavy-strike, xxx, scribble-out, hatch-out, no, void, correct, zorro |
| Arrows | 20 | arrow, swoop, pointer, curl, elbow, zag, wavy-arrow, dashed-arrow, double-arrow, hook, spiral-arrow, snake, block-arrow, wedge, chevron-arrow, leader, callout, arrows, bounce, dart |
| Notes and badges | 33 | note, badge, check, xmark, asterisk, question, exclaim, label, speech, footnote, square-badge, bullet, plus, minus, checkbox, checked, crossed, info, warn, up, down, sticker, pin, flag, bookmark, clip, tally, grade, ellipsis, external, dagger, above, below |
| Margin marks | 16 | sideline, side-double, side-wavy, side-dashed, side-dots, side-scribble, side-bar, side-bracket, side-paren, side-brace, side-span, side-note, side-number, side-exclaim, side-question, side-star |
| Proofreading | 17 | caret, dele, transpose, close-up, stet, ital, bf, caps, sp, lc, pilcrow, space, query, indent, stop, break, centre |
| Accents | 24 | rays, pop, accent, sparkle, speed, confetti, buzz, halo, drops, steam, zzz, music, bubbles, orbit, hop, rain, flakes, dust, ping, twinkle, echo, fireworks, swirl, crackle |
| Doodles | 31 | stars, star, heart, hearts, crown, flame, bolt, bulb, flower, leaf, sun, moon, puff, smiley, sad, hat, bow, gem, medal, rocket, anger, balloon, umbrella, planet, ghost, paw, coffee, eyes, ears, wings, blush |

## A smaller build

`penned/lite` is the same engine with the 68 core marks, at about half the size.

```js
import { pen } from 'penned/lite';

pen('.title', 'highlight');
```

## Your own marks and pens

A mark is a function that receives the measured text and returns strokes. A pen describes how a stroke is laid down.

```js
import { defineMark, definePen, pen } from 'penned';

defineMark('underdot', {
  family: 'lines',
  label: 'Dot under the middle',
  draw: (c) => c.lines.map((line) => ({
    pts: [[line.x + line.w / 2, line.bottom + 4], [line.x + line.w / 2 + 1, line.bottom + 4]],
    w: 2.4,
  })),
});

definePen('fineliner', { label: 'Fineliner', w: 0.7, passes: [[1, 0.3, 1]] });

pen('h2', 'underdot fineliner');
```

## Accessibility

- The drawings are hidden from assistive technology, and a written note is exposed as a description of the element.
- People who ask their system for reduced motion see the finished mark without the animation.
- Hover marks also respond to keyboard focus.

## Browser support

Penned works in current versions of Chrome, Edge, Firefox and Safari. It uses the Web Animations API, ResizeObserver and IntersectionObserver.

## Development

```sh
npm install
npm run build   # writes dist/
npm test        # runs the tests
```

## Support

If Penned helps you point at what matters on a page, you can support the work by [sponsoring me on GitHub](https://github.com/sponsors/AkshitTiwarii). A star on this repository also helps other people find it, and bug reports and ideas are welcome in the [issues](https://github.com/AkshitTiwarii/penned/issues).

## Licence

Penned is released under the MIT licence. It is made by [Akshit Tiwari](https://akshittiwari.cv).

## More Open-Source Libraries by Akshit Tiwari

[Pocket Worlds](https://pocketworld.akshittiwari.cv) · [Presence](https://presence.akshittiwari.cv) · [Blinkkin](https://blinkkin.akshittiwari.cv) · [Doodlekit](https://doodlekit.akshittiwari.cv)  
[Chartcoal](https://chartcoal.akshittiwari.cv) · [Decoupage](https://decoupage.akshittiwari.cv) · [Holofoil](https://holofoil.akshittiwari.cv) · [Keyart](https://keyart.akshittiwari.cv)  
[Lunetta](https://lunetta.akshittiwari.cv) · [Partenza](https://partenza.akshittiwari.cv) · [Toran](https://toran.akshittiwari.cv)

[Explore the collection](https://akshittiwari.cv) · If this saved you time, drop a [⭐ on GitHub](https://github.com/AkshitTiwarii/penned) or follow [@akshittiwarii](https://x.com/akshittiwarii).

[Canonical documentation](https://akshittiwari.cv/libraries/penned) · [Community showcase](https://akshittiwari.cv/showcase)

## Attribution (Optional)

Visible credit is off by default. No backlink is required. Keep the MIT notice when redistributing code.

Import the helper only if needed. Give the host `position: relative` and enough room in the lower right.

```js
import { createCredit } from 'penned/credit'
const credit = createCredit({ showCredit: true })
if (credit) host.append(credit)
// On unmount
credit?.remove()
```

## Colophon / Credit Snippet

```md
Built with [Penned](https://akshittiwari.cv/libraries/penned)
```

```html
Built with <a href="https://akshittiwari.cv/libraries/penned">Penned</a>
```
