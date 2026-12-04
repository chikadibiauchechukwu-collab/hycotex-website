/**
 * Optimises the fetched equipment photographs for the web:
 * resizes to a max width of 1400px, converts to WebP (~q80), replaces the
 * original file and updates src/data/equipmentPhotoCredits.ts to match.
 *
 * Run: node scripts/optimize-equipment-images.mjs
 */
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'public', 'images', 'equipment');
const creditsPath = join(root, 'src', 'data', 'equipmentPhotoCredits.ts');

const marker = 'equipmentPhotoCredits: Record<string, EquipmentPhotoCredit> = ';
const ts = readFileSync(creditsPath, 'utf8');
const at = ts.indexOf(marker);
const credits = JSON.parse(ts.slice(at + marker.length, ts.lastIndexOf('}') + 1));

let saved = 0;
let before = 0;
let after = 0;

for (const photo of readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
  const slug = photo.replace(/\.[^.]+$/, '');
  const src = join(dir, photo);
  const dest = join(dir, `${slug}.webp`);
  const size = (await sharp(src).metadata()).width;
  const inputBytes = Buffer.byteLength(readFileSync(src));
  before += inputBytes;

  await sharp(src)
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 80, effort: 4 })
    .toFile(dest);

  const outputBytes = Buffer.byteLength(readFileSync(dest));
  after += outputBytes;
  saved += 1;

  if (credits[slug]) credits[slug].file = `${slug}.webp`;
  rmSync(src, { force: true });
  console.log(
    `${photo} (${size}px, ${(inputBytes / 1024).toFixed(0)} KB) -> ${slug}.webp (${(outputBytes / 1024).toFixed(0)} KB)`,
  );
}

// Rewrite the credits file with updated file names.
const header = ts.slice(0, at + marker.length);
writeFileSync(creditsPath, `${header}${JSON.stringify(credits, null, 2)};\n`, 'utf8');

console.log(
  `\nOptimised ${saved} images: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`,
);
