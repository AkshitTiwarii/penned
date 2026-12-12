import type { PenOptions } from './index';

/** <span use:pen={'circle marker red'}>this</span> */
export function pen(
  node: Element,
  options?: PenOptions | string,
): { update(next: PenOptions | string): void; destroy(): void };

/** Svelte 5 attachment: <span {@attach penned('circle marker red')}>this</span> */
export function penned(options?: PenOptions | string): (node: Element) => () => void;
