// Svelte bindings: an action for use: and an attachment for Svelte 5.
//   <span use:pen={'circle marker red'}>this</span>
//   <span {@attach penned('circle marker red')}>this</span>
import { pen as create } from 'penned';

export function pen(node, options) {
  const a = create(node, options);
  return {
    update(next) { a.update(next); },
    destroy() { a.remove(); },
  };
}

export function penned(options) {
  return (node) => {
    const a = create(node, options);
    return () => a.remove();
  };
}
