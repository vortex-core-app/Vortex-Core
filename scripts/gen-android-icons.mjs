// Renders the Android launcher icons from icon.svg.
// Legacy square icons plus the adaptive foreground, at every screen density.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const RES = 'android/app/src/main/res';
const fullIcon = fs.readFileSync('icon.svg');

const V_ONLY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="96 120 320 304">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ff6a00"/><stop offset="1" stop-color="#ffb066"/>
  </linearGradient></defs>
  <path d="M104 128h76l76 160 76-160h76L256 416z" fill="url(#g)"/>
</svg>`;

const DENSITY = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const roundMask = (size) =>
  Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`
  );

let count = 0;

for (const [name, scale] of Object.entries(DENSITY)) {
  const dir = path.join(RES, `mipmap-${name}`);
  if (!fs.existsSync(dir)) continue;

  const launcher = Math.round(48 * scale);
  const foreground = Math.round(108 * scale);

  await sharp(fullIcon).resize(launcher, launcher).png().toFile(path.join(dir, 'ic_launcher.png'));

  const square = await sharp(fullIcon).resize(launcher, launcher).png().toBuffer();
  await sharp(square)
    .composite([{ input: roundMask(launcher), blend: 'dest-in' }])
    .png()
    .toFile(path.join(dir, 'ic_launcher_round.png'));

  const inner = Math.round(foreground * 0.62);
  const glyph = await sharp(Buffer.from(V_ONLY)).resize(inner, inner).png().toBuffer();
  const pad = Math.round((foreground - inner) / 2);
  await sharp({
    create: { width: foreground, height: foreground, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: glyph, top: pad, left: pad }])
    .png()
    .toFile(path.join(dir, 'ic_launcher_foreground.png'));

  count++;
}

console.log('android icons updated in', count, 'folders');
