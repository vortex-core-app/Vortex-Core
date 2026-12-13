// Copies the app files into www/, the folder Capacitor packs into the Android app.
import fs from 'node:fs';
import path from 'node:path';

const FILES = ['index.html', 'style.css', 'app.js', 'manifest.json', 'sw.js', 'icon.svg', 'icon.png'];
const OUT = 'www';

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const f of FILES) {
  if (!fs.existsSync(f)) {
    console.error('missing file:', f);
    process.exit(1);
  }
  fs.copyFileSync(f, path.join(OUT, f));
}

console.log('synced', FILES.length, 'files to', OUT + '/');
