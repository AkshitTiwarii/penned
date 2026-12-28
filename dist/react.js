/*! penned | MIT License | Akshit Tiwari (https://akshittiwari.cv) */
"use client";

// src/react.js
import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { pen as create } from "penned";
var KEYS = ["mark", "pen", "color", "on", "note", "side", "width", "rough", "speed", "delay", "duration", "padding", "seed", "repeat", "stagger", "fit", "layer", "target", "length", "wrap", "noteSize", "opacity", "motion"];
var Pen = forwardRef(function Pen2(props, ref) {
  const { as = "span", show, children, ...rest } = props;
  const opts = {};
  KEYS.forEach((k) => {
    if (rest[k] !== void 0) {
      opts[k] = rest[k];
      delete rest[k];
    }
  });
  const controlled = show !== void 0;
  if (controlled) opts.on = "manual";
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
    get annotation() {
      return ctl.current;
    },
    get element() {
      return node.current;
    },
    show: () => ctl.current && ctl.current.show(),
    hide: () => ctl.current && ctl.current.hide(),
    replay: () => ctl.current && ctl.current.replay()
  }), []);
  return createElement(as, Object.assign({}, rest, { ref: node }), children);
});
function usePen(options) {
  const node = useRef(null);
  const ctl = useRef(null);
  const key = JSON.stringify(options);
  useEffect(() => {
    if (!node.current) return void 0;
    const a = create(node.current, options);
    ctl.current = a;
    return () => a.remove();
  }, [key]);
  return [node, ctl];
}
export {
  Pen,
  usePen
};
