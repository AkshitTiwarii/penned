// Script tag build. It exposes window.Penned and annotates every data-pen element on the page.
// Add data-manual to the script tag to switch the automatic start off.
export * from './index.js';
import { auto } from './auto.js';

if (typeof document !== 'undefined') {
  const script = document.currentScript;
  if (!script || !script.hasAttribute('data-manual')) {
    const start = () => auto(document);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
}
