// The engine: measures the text, asks a mark for its strokes, draws them with a pen
// into a small SVG that lives inside the annotated element, and animates the drawing.
import { marks } from './marks.js';
import { pens, strokes } from './pens.js';
import { rng, hash, clamp, bounds, f1 } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const DOM = typeof window !== 'undefined' && typeof document !== 'undefined';
const REPLACED = /^(img|input|textarea|select|video|canvas|iframe|hr|br|svg|object|embed|meter|progress|audio|picture)$/i;
const EASE = 'cubic-bezier(.45,.05,.25,1)';

/** Named colours. Any CSS colour works too. */
export const colors = {
  red: '#e5484d', orange: '#f76b15', amber: '#f5a623', yellow: '#ffd21f', lime: '#99d52a', green: '#30a46c',
  teal: '#12a594', cyan: '#0aa5c2', blue: '#3e63dd', indigo: '#5b5bd6', purple: '#8e4ec6', pink: '#e93d82',
  brown: '#a0714f', graphite: '#6b6e76', black: '#1b1b1f', white: '#ffffff',
};

/** Options every annotation starts from. Change them to set site-wide defaults. */
export const defaults = {
  mark: 'underline', pen: 'ink', on: 'view', color: '', width: 1, rough: 1, speed: 1,
  delay: 0, repeat: false, stagger: true, fit: 'auto', wrap: 22,
};

const TRIGGERS = ['view', 'load', 'hover', 'click', 'manual'];
const SIDES = ['left', 'right', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'both', 'all'];
const NUMERIC = ['width', 'rough', 'speed', 'delay', 'duration', 'padding', 'seed', 'length', 'wrap', 'noteSize', 'opacity'];

/**
 * Read a short description such as "circle marker red hover 600ms" into options.
 * Words can come in any order. Unknown words are treated as a colour.
 */
export function parse(str) {
  const o = {};
  String(str || '').trim().split(/\s+/).filter(Boolean).forEach((raw) => {
    const t = raw.toLowerCase();
    let m;
    if (marks[t] && !o.mark) o.mark = t;
    else if (pens[t]) o.pen = t;
    else if (TRIGGERS.includes(t)) o.on = t;
    else if (SIDES.includes(t)) o.side = t;
    else if (t === 'repeat') o.repeat = true;
    else if (t === 'fit-box') o.fit = 'box';
    else if (t === 'fit-text') o.fit = 'text';
    else if (t === 'front') o.layer = 'front';
    else if (t === 'behind') o.layer = 'back';
    else if ((m = /^(\d*\.?\d+)(ms|s)$/.exec(t))) o.duration = m[2] === 's' ? +m[1] * 1000 : +m[1];
    else if ((m = /^x(\d*\.?\d+)$/.exec(t))) o.width = +m[1];
    else o.color = raw;
  });
  return o;
}

function normalise(opts) {
  const o = Object.assign({}, defaults, typeof opts === 'string' ? parse(opts) : opts);
  if (o.trigger && !opts.on) o.on = o.trigger;
  if (!marks[o.mark]) o.mark = defaults.mark;
  if (!pens[o.pen]) o.pen = defaults.pen;
  NUMERIC.forEach((k) => {
    if (typeof o[k] === 'string' && o[k] !== '') {
      const s = o[k].trim();
      o[k] = /s$/.test(s) && !/ms$/.test(s) ? parseFloat(s) * 1000 : parseFloat(s);
    }
  });
  return o;
}

/* ───────────── shared page plumbing ───────────── */

const live = new Set();
const byEl = DOM ? new WeakMap() : null;
const hosts = DOM ? new WeakMap() : null;
let uid = 0, styled = false, frame = 0, ro, io, wired = false, queueFree = 0;
const roCount = DOM ? new WeakMap() : null;
const fontCache = new Map();
let ctx2d;

const CSS =
  '.penned-host{position:relative}.penned-iso{isolation:isolate}' +
  'svg.penned{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;-webkit-user-select:none;user-select:none;z-index:1;fill:none}' +
  'svg.penned-back{z-index:-1}' +
  'svg.penned text{font-family:var(--pen-font,"Caveat","Shantell Sans","Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive);font-weight:var(--pen-font-weight,500);font-style:normal;letter-spacing:0;fill:currentColor;stroke:none}' +
  '.penned-plain{background:none;color:inherit;text-decoration:none}';

function setup() {
  if (!styled) {
    styled = true;
    const s = document.createElement('style');
    s.setAttribute('data-penned', '');
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  if (wired) return;
  wired = true;
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule);
  if (document.fonts) {
    const again = () => { fontCache.clear(); schedule(); };
    if (document.fonts.ready) document.fonts.ready.then(again);
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', again);
  }
  if (typeof ResizeObserver !== 'undefined') ro = new ResizeObserver(schedule);
}

function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    live.forEach((a) => a.refresh());
  });
}

/** Measure every annotation again. Call it after a layout change that Penned cannot see. */
export function refresh() {
  if (DOM) schedule();
}

const reduced = () => DOM && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fontMetrics(cs) {
  const key = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
  let m = fontCache.get(key);
  if (m) return m;
  m = { a: 0.92, d: 0.24, cap: 0.71, xh: 0.5, desc: 0.21 };
  try {
    ctx2d = ctx2d || document.createElement('canvas').getContext('2d');
    ctx2d.font = key;
    const t = ctx2d.measureText('Hxp');
    if (t.fontBoundingBoxAscent) { m.a = t.fontBoundingBoxAscent / 100; m.d = t.fontBoundingBoxDescent / 100; }
    const H = ctx2d.measureText('H').actualBoundingBoxAscent, x = ctx2d.measureText('x').actualBoundingBoxAscent;
    const p = ctx2d.measureText('p').actualBoundingBoxDescent;
    if (H > 20) m.cap = H / 100;
    if (x > 15) m.xh = x / 100;
    if (p > 5) m.desc = p / 100;
  } catch (e) { /* canvas is not available: keep the typical values */ }
  fontCache.set(key, m);
  return m;
}

function blockOf(el) {
  let n = el;
  while (n && n.parentElement && /^inline$|^contents$/.test(getComputedStyle(n).display)) n = n.parentElement;
  return n || el;
}

function textRects(el) {
  const out = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if (!p || p.closest('svg.penned,script,style,[data-pen-skip]')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const range = document.createRange();
  let n;
  while ((n = walker.nextNode())) {
    range.selectNodeContents(n);
    const rs = range.getClientRects();
    for (let i = 0; i < rs.length; i++) if (rs[i].width > 0.5 && rs[i].height > 0.5) out.push(rs[i]);
  }
  return out;
}

function onlyInline(el) {
  for (const ch of el.children) {
    if (ch.classList.contains('penned')) continue;
    const d = getComputedStyle(ch).display;
    if (!/^inline|^contents$|^ruby/.test(d) || d === 'inline-block' || d === 'inline-flex' || d === 'inline-grid') {
      if (d !== 'none') return false;
    }
  }
  return true;
}

function el(name, attrs) {
  const n = document.createElementNS(NS, name);
  if (attrs) for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
  return n;
}

/** The element's own words, without the note text Penned adds inside its drawings. */
function ownText(node) {
  let out = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) out += n.nodeValue;
    else if (n.nodeType === 1 && !(n.classList && n.classList.contains('penned'))) out += ownText(n);
    if (out.length > 64) break;
  }
  return out;
}

function colorOf(o, mark, pen) {
  if (o.color) return colors[String(o.color).toLowerCase()] || o.color;
  return mark.tint || pen.tint ? 'var(--pen-highlight, #ffd21f)' : 'var(--pen-color, currentColor)';
}

/* ───────────── one annotation ───────────── */

class Annotation {
  constructor(target, opts) {
    this.el = target;
    this.o = normalise(opts);
    this.id = ++uid;
    this.state = 'idle';
    this.anims = [];
    this.sig = '';
    this.total = 0;
    this.token = 0;
    this.off = [];
    this.mount();
    this.arm();
    live.add(this);
    let set = byEl.get(target);
    if (!set) byEl.set(target, (set = new Set()));
    set.add(this);
  }

  get mark() { return marks[this.o.mark]; }
  get pen() { return pens[this.o.pen]; }
  get shown() { return this.state === 'shown' || this.state === 'showing'; }
  get back() { return this.o.layer ? this.o.layer === 'back' : this.mark.back; }

  mount() {
    const t = this.el;
    this.replaced = REPLACED.test(t.tagName);
    const host = (this.host = this.replaced ? t.parentElement || t : t);
    const info = hosts.get(host) || { n: 0, rel: false, iso: 0 };
    if (!info.n && getComputedStyle(host).position === 'static') { host.classList.add('penned-host'); info.rel = true; }
    info.n++;
    if (this.back && !this.replaced) { info.iso++; host.classList.add('penned-iso'); }
    hosts.set(host, info);
    this.svg = el('svg', { class: 'penned' + (this.back ? ' penned-back' : ''), 'aria-hidden': 'true', focusable: 'false', 'data-penned': this.o.mark });
    this.block = blockOf(t);
    if (ro) {
      roCount.set(this.block, (roCount.get(this.block) || 0) + 1);
      ro.observe(this.block);
    }
    if (typeof MutationObserver !== 'undefined') {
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
    const listen = (node, type, fn) => { node.addEventListener(type, fn); this.off.push(() => node.removeEventListener(type, fn)); };
    if (on === 'load') {
      if (document.readyState === 'loading') listen(document, 'DOMContentLoaded', () => this.show());
      else requestAnimationFrame(() => this.state === 'idle' && this.show());
    } else if (on === 'hover' || on === 'click') {
      let target = t;
      if (this.o.target) target = typeof this.o.target === 'string' ? t.closest(this.o.target) || document.querySelector(this.o.target) || t : this.o.target;
      if (on === 'hover') {
        listen(target, 'pointerenter', () => this.show());
        listen(target, 'pointerleave', () => this.hide());
        listen(target, 'focusin', () => this.show());
        listen(target, 'focusout', () => this.hide());
      } else listen(target, 'click', () => this.toggle());
    } else if (on === 'view') {
      if (typeof IntersectionObserver === 'undefined') { requestAnimationFrame(() => this.show()); return; }
      io = io || new IntersectionObserver(seen, { rootMargin: '0px 0px -6% 0px', threshold: [0.01, 0.4, 0.75] });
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
    if (m && (m.a || m.b)) { ox = m.e; oy = m.f; sx = Math.hypot(m.a, m.b) || 1; sy = Math.hypot(m.c, m.d) || 1; }
    else { const b = svg.getBoundingClientRect(); ox = b.left; oy = b.top; }
    const loc = (r) => ({ x: (r.left - ox) / sx, y: (r.top - oy) / sy, x2: (r.right - ox) / sx, y2: (r.bottom - oy) / sy });
    const cs = getComputedStyle(t);
    let lines = [], fs = parseFloat(cs.fontSize) || 16;
    const wantText = o.fit === 'text' || (o.fit !== 'box' && !this.replaced && onlyInline(t));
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
          if (h > row.y2 - row.y) { row.y = r.y; row.y2 = r.y2; }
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
    const sig = lines.map((L) => [L.x, L.x2, L.top, L.bottom].map(Math.round).join(',')).join('|') + '/' + Math.round(fs);
    return { lines, box, fs, sig };
  }

  /** Build the SVG for the current size. Returns false when there is nothing to draw yet. */
  build(geo) {
    geo = geo || this.measure();
    if (!geo) return false;
    const o = this.o, mark = this.mark, pen = this.pen, svg = this.svg;
    const seed = o.seed != null && !isNaN(o.seed) ? +o.seed : hash(o.mark + '|' + ownText(this.el).trim().slice(0, 48));
    const c = {
      lines: geo.lines, box: geo.box, fs: geo.fs, o,
      pad: o.padding != null && !isNaN(o.padding) ? +o.padding : geo.fs * 0.1,
      bw: clamp(1 + geo.fs * 0.034, 1.2, 5) * (o.width || 1),
      rough: o.rough == null ? 1 : +o.rough,
      r: rng(seed * 7919 + 13),
    };
    let shapes = mark.draw(c);
    shapes = (Array.isArray(shapes) ? shapes : [shapes]).flat(3).filter(Boolean);

    this.cancel();
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.style.color = colorOf(o, mark, pen);
    if (o.opacity != null && !isNaN(o.opacity)) svg.style.opacity = o.opacity;
    const g = el('g', { stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
    const parts = [];
    let box = [Infinity, Infinity, -Infinity, -Infinity], maxW = 0;

    shapes.forEach((s) => {
      if (s.text != null) { parts.push(this.label(s, c)); return; }
      const nodes = [];
      let len = 0;
      const b = bounds(s.pts);
      box = [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])];
      strokes(s, pen, c).forEach((k) => {
        const p = el('path', { d: k.d });
        if (k.fill) { p.setAttribute('fill', 'currentColor'); p.setAttribute('stroke', 'none'); }
        else {
          p.setAttribute('stroke-width', f1(k.w));
          if (k.cap && k.cap !== 'round') p.setAttribute('stroke-linecap', k.cap);
          if (!k.dot) { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; }
          maxW = Math.max(maxW, k.w);
        }
        if (k.o < 1) p.setAttribute('opacity', f1(k.o * 100) / 100);
        p._o = k.o; p._kind = k.fill || k.dot ? 'fade' : 'draw';
        g.appendChild(p);
        nodes.push(p);
        len = Math.max(len, k.len);
      });
      parts.push({ nodes, weight: s.fill ? c.fs * 5 : s.dot ? c.fs * 0.7 : Math.max(len, c.fs * 1.2) });
    });

    if (pen.grain && g.firstChild) {
      const [warp, freq, slope, cut] = pen.grain, id = 'penned-g' + this.id, pad = maxW + warp * 2 + 6;
      const f = el('filter', { id, filterUnits: 'userSpaceOnUse', x: f1(box[0] - pad), y: f1(box[1] - pad), width: f1(box[2] - box[0] + pad * 2), height: f1(box[3] - box[1] + pad * 2), 'color-interpolation-filters': 'sRGB' });
      f.appendChild(el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.04', numOctaves: '2', seed: seed % 997, result: 'w' }));
      f.appendChild(el('feDisplacementMap', { in: 'SourceGraphic', in2: 'w', scale: warp, xChannelSelector: 'R', yChannelSelector: 'G', result: 'r' }));
      f.appendChild(el('feTurbulence', { type: 'fractalNoise', baseFrequency: freq, numOctaves: '2', seed: (seed % 997) + 11, result: 'n' }));
      f.appendChild(el('feColorMatrix', { in: 'n', type: 'matrix', values: `0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${slope} 0 0 0 ${cut}`, result: 'm' }));
      f.appendChild(el('feComposite', { in: 'r', in2: 'm', operator: 'in' }));
      const defs = el('defs');
      defs.appendChild(f);
      svg.appendChild(defs);
      g.setAttribute('filter', `url(#${id})`);
    }
    svg.appendChild(g);
    parts.forEach((p) => p.text && svg.appendChild(p.nodes[0]));
    this.parts = parts;
    this.sig = geo.sig;
    this.len = parts.reduce((n, p) => n + p.weight, 0);
    if (o.note && !this.described && !this.el.hasAttribute('aria-description')) {
      this.el.setAttribute('aria-description', o.note);
      this.described = true;
    }
    return true;
  }

  label(s, c) {
    const words = String(s.text).split(/\s+/), max = Math.max(6, +this.o.wrap || 22), rows = [];
    let cur = '';
    String(s.text).split('\n').forEach((para) => {
      cur = '';
      para.split(/\s+/).forEach((w) => {
        if (cur && (cur + ' ' + w).length > max) { rows.push(cur); cur = w; }
        else cur = cur ? cur + ' ' + w : w;
      });
      rows.push(cur);
    });
    const lh = s.size * 1.02, n = rows.length;
    const y0 = s.va === 'above' ? s.y - (n - 1) * lh - s.size * 0.26 : s.va === 'below' ? s.y + s.size * 0.78 : s.y - ((n - 1) * lh) / 2 + s.size * 0.3;
    const t = el('text', { x: f1(s.x), y: f1(y0), 'text-anchor': s.anchor || 'start', 'font-size': f1(s.size), transform: s.rot ? `rotate(${f1(s.rot)} ${f1(s.x)} ${f1(s.y)})` : null });
    rows.forEach((row, i) => {
      const ts = el('tspan', { x: f1(s.x), dy: i ? f1(lh) : 0 });
      ts.textContent = row;
      t.appendChild(ts);
    });
    t._o = 1; t._kind = 'fade';
    return { nodes: [t], weight: c.fs * 4 + words.length * c.fs, text: true };
  }

  cancel() {
    this.anims.forEach((a) => { try { a.cancel(); } catch (e) { /* already gone */ } });
    this.anims = [];
  }

  /** Create the drawing animations. With paused set they wait for progress(). */
  animate(extraDelay, paused) {
    const o = this.o;
    const base = o.duration != null && !isNaN(o.duration) ? +o.duration : clamp(260 + this.len * 1.05, 380, 1500) / (o.speed || 1);
    let t = (o.delay || 0) + (extraDelay || 0);
    const sum = this.len || 1;
    this.parts.forEach((p) => {
      const d = Math.max(60, (base * p.weight) / sum);
      p.nodes.forEach((n, j) => {
        const op = n._o == null ? 1 : n._o;
        const frames = n._kind === 'draw'
          ? [{ strokeDashoffset: 1, opacity: 0 }, { opacity: op, offset: 0.06 }, { strokeDashoffset: 0, opacity: op }]
          : [{ opacity: 0 }, { opacity: op }];
        const a = n.animate(frames, { duration: n._kind === 'draw' ? d : Math.max(d * 0.6, 140), delay: t + (n._kind === 'draw' ? j * d * 0.07 : 0), easing: n._kind === 'draw' ? EASE : 'ease-out', fill: 'both' });
        if (paused) a.pause();
        this.anims.push(a);
      });
      t += d;
    });
    this.total = t;
  }

  emit(name) {
    this.el.dispatchEvent(new CustomEvent('penned:' + name, { bubbles: true, detail: { annotation: this, mark: this.o.mark } }));
  }

  /** Draw the mark. Resolves when the drawing has finished. */
  show(opt) {
    if (this.state === 'shown' || this.state === 'showing') return this.finished || Promise.resolve(this);
    const token = ++this.token;
    if (!this.build()) { this.state = 'waiting'; return Promise.resolve(this); }
    this.el.classList.add('penned-on');
    this.emit('show');
    const instant = (opt && opt.instant) || (reduced() && this.o.motion !== 'always') || !this.svg.animate;
    if (instant) { this.state = 'shown'; this.total = 0; this.emit('shown'); return (this.finished = Promise.resolve(this)); }
    this.state = 'showing';
    this.animate(opt && opt.delay);
    return (this.finished = Promise.all(this.anims.map((a) => a.finished)).then(() => {
      if (token === this.token) { this.state = 'shown'; this.emit('shown'); }
      return this;
    }, () => this));
  }

  /** Erase the mark by running the drawing backwards. */
  hide(opt) {
    if (this.state === 'idle' || this.state === 'hiding') return Promise.resolve(this);
    const token = ++this.token;
    const clear = () => {
      if (token !== this.token) return this;
      this.cancel();
      while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);
      this.state = 'idle';
      this.sig = '';
      this.el.classList.remove('penned-on');
      this.emit('hidden');
      return this;
    };
    this.emit('hide');
    if (this.state === 'waiting' || !this.anims.length || (opt && opt.instant) || reduced()) return Promise.resolve(clear());
    this.state = 'hiding';
    this.anims.forEach((a) => { a.playbackRate = -2.6; a.play(); });
    return Promise.all(this.anims.map((a) => a.finished)).then(clear, clear);
  }

  toggle() { return this.shown ? this.hide() : this.show(); }

  /** Erase at once and draw again. */
  replay(opt) {
    this.token++;
    this.cancel();
    this.state = 'idle';
    return this.show(opt);
  }

  /** Set how much of the drawing is visible, from 0 to 1. Useful for scroll-linked drawing. */
  progress(p) {
    if (!this.paused || this.state !== 'scrub') {
      this.token++;
      if (!this.build()) return this;
      this.el.classList.add('penned-on');
      if (this.svg.animate) this.animate(0, true);
      this.state = 'scrub';
      this.paused = true;
    }
    const t = clamp(p, 0, 1) * this.total;
    this.anims.forEach((a) => { a.currentTime = t; });
    return this;
  }

  /** Change options. A visible mark is redrawn in place. */
  update(opts) {
    const was = this.shown || this.state === 'scrub';
    const prevOn = this.o.on, prevBack = this.back;
    this.o = normalise(Object.assign({}, this.o, typeof opts === 'string' ? parse(opts) : opts));
    if (this.back !== prevBack) {
      this.svg.setAttribute('class', 'penned' + (this.back ? ' penned-back' : ''));
      if (this.back && !this.replaced) { const i = hosts.get(this.host); i.iso++; this.host.classList.add('penned-iso'); }
    }
    this.svg.setAttribute('data-penned', this.o.mark);
    if (this.o.on !== prevOn) this.arm();
    this.paused = false;
    if (was) { this.token++; this.cancel(); this.state = 'idle'; this.show({ instant: true }); }
    return this;
  }

  /** Called when the layout may have changed. Redraws only when the text really moved. */
  refresh() {
    if (!this.el.isConnected) return;
    if (this.state === 'waiting') { this.state = 'idle'; this.show(); return; }
    if (this.state !== 'shown' && this.state !== 'showing' && this.state !== 'scrub') return;
    const geo = this.measure();
    if (!geo || geo.sig === this.sig) return;
    if (this.state === 'scrub') {
      const p = this.total && this.anims[0] ? (this.anims[0].currentTime || 0) / this.total : 1;
      this.paused = false; this.state = 'idle';
      this.progress(p);
      return;
    }
    this.token++;
    this.build(geo);
    this.state = 'shown';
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
      if (info.iso <= 0) this.host.classList.remove('penned-iso');
      if (info.n <= 0) { if (info.rel) this.host.classList.remove('penned-host'); hosts.delete(this.host); }
    }
    this.el.classList.remove('penned-on');
    if (this.described) this.el.removeAttribute('aria-description');
    live.delete(this);
    const set = byEl.get(this.el);
    if (set) set.delete(this);
    this.state = 'removed';
  }
}

function seen(entries) {
  const list = [];
  entries.forEach((e) => {
    const set = byEl.get(e.target);
    if (!set) return;
    const vh = (e.rootBounds && e.rootBounds.height) || window.innerHeight;
    const inView = e.isIntersecting && (e.intersectionRatio >= 0.7 || e.intersectionRect.height > vh * 0.3);
    set.forEach((a) => {
      if (a.o.on !== 'view') return;
      if (inView && a.state === 'idle') list.push([a, e.boundingClientRect]);
      else if (!e.isIntersecting && a.o.repeat && a.shown) a.hide({ instant: true });
    });
  });
  list.sort((p, q) => p[1].top - q[1].top || p[1].left - q[1].left || p[0].id - q[0].id);
  const now = performance.now();
  list.forEach(([a]) => {
    if (!a.o.repeat) io.unobserve(a.el);
    if (!a.o.stagger) { a.show(); return; }
    const at = Math.max(now, Math.min(queueFree, now + 2400));
    a.show({ delay: at - now });
    queueFree = at + Math.min((a.total - (at - now) - (a.o.delay || 0)) * 0.62, 620);
  });
}

/* ───────────── public API ───────────── */

const NOOP = { show: () => Promise.resolve(), hide: () => Promise.resolve(), toggle() {}, replay() {}, progress() {}, update() {}, refresh() {}, remove() {} };

function resolve(target) {
  if (!DOM || !target) return [];
  if (typeof target === 'string') return Array.from(document.querySelectorAll(target));
  if (target.nodeType === 1) return [target];
  return Array.from(target).filter((n) => n && n.nodeType === 1);
}

/**
 * Annotate one element.
 *   pen(el, 'circle marker red')
 *   pen('#price', { mark: 'underline', pen: 'brush', on: 'hover' })
 * @see https://akshittiwari.cv
 * @author Akshit Tiwari
 */
export function pen(target, opts) {
  const t = resolve(target)[0];
  if (!t) return NOOP;
  setup();
  return new Annotation(t, opts || {});
}

/** Annotate every matching element. Returns a group you can show, hide and remove together. */
pen.all = function (target, opts) {
  return group(resolve(target).map((t) => pen(t, opts)));
};

/** Every annotation on an element. */
pen.get = function (target) {
  const t = resolve(target)[0];
  return t && byEl.get(t) ? Array.from(byEl.get(t)) : [];
};

/** Remove every annotation from an element. */
export function unpen(target) {
  resolve(target).forEach((t) => pen.get(t).forEach((a) => a.remove()));
}

/** Play several annotations one after another. */
export function group(items, opts) {
  const list = Array.from(items || []);
  const gap = (opts && opts.gap) || 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  return {
    items: list,
    async show() {
      for (const a of list) { await a.show(); if (gap) await wait(gap); }
      return this;
    },
    hide: () => Promise.all(list.map((a) => a.hide())),
    async replay() {
      list.forEach((a) => a.hide({ instant: true }));
      return this.show();
    },
    update: (o) => list.forEach((a) => a.update(o)),
    remove: () => list.forEach((a) => a.remove()),
  };
}
