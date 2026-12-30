// Builds dist/: an ES module, a CommonJS file, a script tag build and the framework bindings.
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { readFileSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
const { name: packageName, version: packageVersion } = JSON.parse((await import('node:fs')).readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const banner = { js: `/*! ${packageName} v${packageVersion} | MIT License | https://akshittiwari.cv */` };
const common = { banner, bundle: true, target: 'es2019', legalComments: 'none', logLevel: 'warning' };

await build({ ...common, entryPoints: ['src/index.js'], format: 'esm', outfile: 'dist/penned.js' });
await build({ ...common, entryPoints: ['src/index.js'], format: 'cjs', outfile: 'dist/penned.cjs' });
await build({ ...common, entryPoints: ['src/lite.js'], format: 'esm', outfile: 'dist/lite.js' });
await build({ ...common, entryPoints: ['src/lite.js'], format: 'esm', minify: true, outfile: 'dist/lite.min.js' });
await build({ ...common, entryPoints: ['src/global.js'], format: 'iife', globalName: 'Penned', minify: true, outfile: 'dist/penned.global.js' });
for (const name of ['react', 'vue', 'svelte']) {
  await build({
    ...common, entryPoints: [`src/${name}.js`], format: 'esm', outfile: `dist/${name}.js`,
    external: ['penned', 'react', 'vue', 'svelte'],
    banner: name === 'react' ? { js: banner.js + '\n"use client";' } : banner,
  });
}
await build({ ...common, entryPoints: ['src/auto-start.js'], format: 'esm', outfile: 'dist/auto.js', external: ['penned'] });

const min = readFileSync('dist/penned.global.js');
const lite = readFileSync('dist/lite.min.js');
console.log(`lite.min.js  ${(lite.length / 1024).toFixed(1)} KB, ${(gzipSync(lite).length / 1024).toFixed(1)} KB gzipped`);
console.log(`penned.global.js  ${(min.length / 1024).toFixed(1)} KB, ${(gzipSync(min).length / 1024).toFixed(1)} KB gzipped`);
