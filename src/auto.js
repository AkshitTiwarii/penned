// The no-JavaScript mode: marks are described in HTML with a data-pen attribute.
//   <span data-pen="circle marker red">this</span>
import { pen, parse } from './core.js';

const camel = (s) => s.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());

function read(node) {
  const extra = {};
  for (const a of node.attributes) {
    if (a.name.startsWith('data-pen-')) extra[camel(a.name.slice(9))] = a.value;
  }
  const list = (node.getAttribute('data-pen') || '').split(';').map((s) => s.trim());
  return list.filter((s, i) => s || i === 0).map((s) => Object.assign({}, extra, parse(s)));
}

/**
 * Find every element with a data-pen attribute inside root and annotate it.
 * New elements are picked up as they are added, and removed ones are cleaned up.
 * Returns an object with stop().
 */
export function auto(root) {
  if (typeof document === 'undefined') return { stop() {} };
  root = root || document;
  const managed = new Map();

  const sync = (node) => {
    const key = Array.from(node.attributes).filter((a) => a.name.startsWith('data-pen')).map((a) => a.name + '=' + a.value).join('&');
    const cur = managed.get(node);
    if (cur && cur.key === key) return;
    if (cur) cur.items.forEach((a) => a.remove());
    if (!node.hasAttribute('data-pen')) { managed.delete(node); return; }
    managed.set(node, { key, items: read(node).map((o) => pen(node, o)) });
  };
  const scan = (node) => {
    if (node.nodeType !== 1 && node.nodeType !== 9) return;
    if (node.nodeType === 1 && node.hasAttribute('data-pen')) sync(node);
    node.querySelectorAll('[data-pen]').forEach(sync);
  };
  const sweep = () => {
    managed.forEach((v, node) => {
      if (!node.isConnected) { v.items.forEach((a) => a.remove()); managed.delete(node); }
    });
  };

  scan(root);
  let mo;
  if (typeof MutationObserver !== 'undefined') {
    mo = new MutationObserver((list) => {
      let removed = false;
      for (const m of list) {
        if (m.type === 'attributes') {
          if (m.attributeName && m.attributeName.startsWith('data-pen')) sync(m.target);
          continue;
        }
        m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !(n.classList && n.classList.contains('penned'))) scan(n); });
        if (m.removedNodes.length) removed = true;
      }
      if (removed) sweep();
    });
    mo.observe(root.nodeType === 9 ? root.documentElement : root, { childList: true, subtree: true, attributes: true });
  }
  return {
    stop() {
      if (mo) mo.disconnect();
      managed.forEach((v) => v.items.forEach((a) => a.remove()));
      managed.clear();
    },
  };
}

/** The marks that plain HTML and Markdown tags turn into inside prose(). */
export const proseMarks = { mark: 'highlight', u: 'underline', ins: 'underline green', del: 'strike red', s: 'strike' };

/**
 * Give the semantic tags inside root a hand-drawn look, so Markdown or CMS content
 * needs no extra attributes: <mark> is highlighted, <u> is underlined, <del> is struck out.
 */
export function prose(root, map) {
  if (typeof document === 'undefined') return { items: [], remove() {} };
  const node = typeof root === 'string' ? document.querySelector(root) : root || document.body;
  const rules = Object.assign({}, proseMarks, map);
  const items = [];
  const touched = [];
  if (node) {
    Object.keys(rules).forEach((sel) => {
      if (!rules[sel]) return;
      node.querySelectorAll(sel).forEach((t) => {
        if (t.hasAttribute('data-pen') || t.closest('[data-pen-skip]')) return;
        t.classList.add('penned-plain');
        touched.push(t);
        items.push(pen(t, rules[sel]));
      });
    });
  }
  return {
    items,
    remove() {
      items.forEach((a) => a.remove());
      touched.forEach((t) => t.classList.remove('penned-plain'));
    },
  };
}
