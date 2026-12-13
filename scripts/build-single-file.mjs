// Build one HTML file with the CSS and the JavaScript inside it.
// Use it in an Android app builder that takes a single page.
// Run: node scripts/build-single-file.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

let html = read('index.html');
const css = read('style.css');
const js = read('app.js');
const icon = read('icon.svg').trim().replace(/\s+/g, ' ');
const iconUrl = 'data:image/svg+xml;base64,' + Buffer.from(icon).toString('base64');

html = html.replace('<link rel="stylesheet" href="style.css" />', `<style>\n${css}\n</style>`);
html = html.replace('<script src="app.js"></script>', `<script>\n${js}\n</script>`);
html = html.replace('<link rel="icon" href="icon.svg" type="image/svg+xml" />', `<link rel="icon" href="${iconUrl}" type="image/svg+xml" />`);
html = html.replace('<link rel="apple-touch-icon" href="icon.svg" />', `<link rel="apple-touch-icon" href="${iconUrl}" />`);
html = html.replace(/\s*<link rel="manifest" href="manifest.json" \/>/, '');

if (html.includes('href="style.css"') || html.includes('src="app.js"')) {
  throw new Error('Could not inline every file.');
}

const out = path.join(root, 'vortex-core-android.html');
fs.writeFileSync(out, html);
console.log(`Wrote ${out} (${(html.length / 1024).toFixed(1)} KB)`);
