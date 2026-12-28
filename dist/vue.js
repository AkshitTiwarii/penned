/*! penned | MIT License | Akshit Tiwari (https://akshittiwari.cv) */

// src/vue.js
import { pen as create, parse } from "penned";
var KEY = "__penned";
function read(binding) {
  const v = typeof binding.value === "string" ? parse(binding.value) : Object.assign({}, binding.value);
  if (binding.arg) Object.assign(v, parse(binding.arg));
  Object.keys(binding.modifiers || {}).forEach((m) => Object.assign(v, parse(m)));
  return v;
}
var vPen = {
  mounted(el, binding) {
    el[KEY] = create(el, read(binding));
  },
  updated(el, binding) {
    if (JSON.stringify(binding.value) !== JSON.stringify(binding.oldValue) && el[KEY]) el[KEY].update(read(binding));
  },
  beforeUnmount(el) {
    if (el[KEY]) el[KEY].remove();
    delete el[KEY];
  }
};
var vue_default = {
  install(app) {
    app.directive("pen", vPen);
  }
};
export {
  vue_default as default,
  vPen
};
