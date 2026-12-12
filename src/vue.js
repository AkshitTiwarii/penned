// Vue bindings: a v-pen directive.
//   <span v-pen="'circle marker red'">this</span>
//   <span v-pen:underline.brush.hover="{ color: 'blue' }">this</span>
import { pen as create, parse } from 'penned';

const KEY = '__penned';

function read(binding) {
  const v = typeof binding.value === 'string' ? parse(binding.value) : Object.assign({}, binding.value);
  if (binding.arg) Object.assign(v, parse(binding.arg));
  Object.keys(binding.modifiers || {}).forEach((m) => Object.assign(v, parse(m)));
  return v;
}

export const vPen = {
  mounted(el, binding) { el[KEY] = create(el, read(binding)); },
  updated(el, binding) {
    if (JSON.stringify(binding.value) !== JSON.stringify(binding.oldValue) && el[KEY]) el[KEY].update(read(binding));
  },
  beforeUnmount(el) {
    if (el[KEY]) el[KEY].remove();
    delete el[KEY];
  },
};

/** app.use(Penned) registers v-pen everywhere. */
export default {
  install(app) { app.directive('pen', vPen); },
};
