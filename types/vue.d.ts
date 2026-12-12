import type { ObjectDirective, Plugin } from 'vue';
import type { PenOptions } from './index';

/** <span v-pen="'circle marker red'">this</span> */
export const vPen: ObjectDirective<HTMLElement, PenOptions | string | undefined>;

/** app.use(Penned) registers v-pen everywhere. */
declare const Penned: Plugin;
export default Penned;
