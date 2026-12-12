# Changelog

## 0.1.0

This is the first release.

- 285 marks in 11 families: underlines, highlights, circles and boxes, brackets and frames, cross-outs, arrows, notes and badges, margin marks, proofreading marks, accents and doodles.
- 8 pens: ink, ballpoint, pencil, crayon, marker, brush, chalk and highlighter.
- 16 named colours, and any CSS colour works as well.
- A `data-pen` attribute for plain HTML, a `pen()` function for JavaScript, and bindings for React, Vue and Svelte in the same package.
- Marks follow their text when the window resizes, when a web font loads and when the text changes.
- Marks wrap with the text, sit behind the letters when they are highlights, and respect the reduced motion setting.
- `prose()` draws the `mark`, `u`, `ins`, `del` and `s` tags of an article by hand.
- `defineMark()` and `definePen()` add marks and pens of your own.
- A lite entry, `penned/lite`, carries the 68 core marks at about half the size.
