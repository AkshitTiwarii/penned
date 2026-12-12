// React bindings: a <Pen> component and a usePen hook.
import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { pen as create } from 'penned';

const KEYS = ['mark', 'pen', 'color', 'on', 'note', 'side', 'width', 'rough', 'speed', 'delay', 'duration', 'padding', 'seed', 'repeat', 'stagger', 'fit', 'layer', 'target', 'length', 'wrap', 'noteSize', 'opacity', 'motion'];

/**
 * <Pen mark="circle" pen="marker" color="red">this</Pen>
 * Pass show={true|false} to control the mark yourself.
 */
export const Pen = forwardRef(function Pen(props, ref) {
  const { as = 'span', show, children, ...rest } = props;
  const opts = {};
  KEYS.forEach((k) => {
    if (rest[k] !== undefined) { opts[k] = rest[k]; delete rest[k]; }
  });
  const controlled = show !== undefined;
  if (controlled) opts.on = 'manual';
  const node = useRef(null);
  const ctl = useRef(null);
  const key = JSON.stringify(opts);

  useEffect(() => {
    const a = create(node.current, opts);
    ctl.current = a;
    if (controlled && show) a.show();
    return () => a.remove();
  }, [key]);

  useEffect(() => {
    if (!controlled || !ctl.current) return;
    if (show) ctl.current.show();
    else ctl.current.hide();
  }, [show]);

  useImperativeHandle(ref, () => ({
    get annotation() { return ctl.current; },
    get element() { return node.current; },
    show: () => ctl.current && ctl.current.show(),
    hide: () => ctl.current && ctl.current.hide(),
    replay: () => ctl.current && ctl.current.replay(),
  }), []);

  return createElement(as, Object.assign({}, rest, { ref: node }), children);
});

/**
 * const [ref, annotation] = usePen('underline brush blue');
 * <h1 ref={ref}>Title</h1>
 */
export function usePen(options) {
  const node = useRef(null);
  const ctl = useRef(null);
  const key = JSON.stringify(options);
  useEffect(() => {
    if (!node.current) return undefined;
    const a = create(node.current, options);
    ctl.current = a;
    return () => a.remove();
  }, [key]);
  return [node, ctl];
}
