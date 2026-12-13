// Build the iOS app icon and launch images from icon.svg.
// Run: node scripts/gen-ios-assets.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const bg = { r: 10, g: 7, b: 5, alpha: 1 };

const iconSet = 'ios/App/App/Assets.xcassets/AppIcon.appiconset';
const splashSet = 'ios/App/App/Assets.xcassets/Splash.imageset';

// iOS app icon: 1024x1024, no transparency.
await sharp(path.join(root, 'icon.png'))
  .resize(1024, 1024, { fit: 'cover' })
  .flatten({ background: bg })
  .png()
  .toFile(path.join(root, iconSet, 'AppIcon-512@2x.png'));

// Launch images: dark background with the icon in the middle.
const icon = await sharp(path.join(root, 'icon.png'))
  .resize(512, 512, { fit: 'contain', background: { ...bg, alpha: 0 } })
  .png()
  .toBuffer();

for (const name of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
  await sharp({ create: { width: 2732, height: 2732, channels: 4, background: bg } })
    .composite([{ input: icon, gravity: 'center' }])
    .png()
    .toFile(path.join(root, splashSet, name));
}

console.log('iOS assets written.');
