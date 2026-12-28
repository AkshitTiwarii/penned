/*! penned | MIT License | Akshit Tiwari (https://akshittiwari.cv) */

// src/svelte.js
import { pen as create } from "penned";
function pen(node, options) {
  const a = create(node, options);
  return {
    update(next) {
      a.update(next);
    },
    destroy() {
      a.remove();
    }
  };
}
function penned(options) {
  return (node) => {
    const a = create(node, options);
    return () => a.remove();
  };
}
export {
  pen,
  penned
};
