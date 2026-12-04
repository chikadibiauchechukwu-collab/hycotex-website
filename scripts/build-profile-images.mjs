/**
 * Builds the equipment-family card photographs from the two contact sheets
 * supplied by HYCOTEX:
 *
 *   public/images/engines.png  — 2 x 3 (pump, motor, compressor, generator,
 *                                valves, excavator)
 *   public/images/engine2.png  — 3 x 2 (water pump, submersible pumps,
 *                                multistage pump, motor, spares, booster set)
 *
 * Each cell is cropped, lightly graded and written as a 16:10 WebP for the
 * "sourcing profile" cards. These are illustrative photographs of the
 * equipment type — they are labelled as such on every card and are not
 * photographs of stock.
 *
 * engine2.png has diagonal cyan dividers between its cells, and the cells are
 * parallelograms rather than rectangles. A straight card crop therefore picks
 * up a bright sliver of the divider and a wedge of the neighbouring photo. To
 * avoid that, every pixel outside a cell is replaced by the nearest pixel
 * inside it — the photo's own edge is stretched across the corner, so the
 * divider disappears and the frame stays continuous.
 *
 * Run: node scripts/build-profile-images.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = 'public/images/profiles';

/* Divider positions in engine2.png, measured from the supplied sheet. Each row
 * has its own slightly curved diagonal, so the paths are fitted quadratics. */
const SPLIT = 481;
const s1 = (y) =>
  y < SPLIT
    ? 0.000177 * y * y - 0.2883 * y + 667.576
    : 610 - 0.243 * (y - SPLIT);
const s2 = (y) =>
  y < SPLIT
    ? -0.00015 * y * y - 0.202 * y + 1143.405
    : 1128 - 0.242 * (y - SPLIT);

const SHEETS = [
  {
    source: 'public/images/engines.png',
    cells: {
      'centrifugal-pumps': { left: 2, top: 2, width: 602, height: 424 },
      'industrial-motors': { left: 610, top: 2, width: 602, height: 424 },
      compressors: { left: 2, top: 433, width: 602, height: 418 },
      generators: { left: 610, top: 433, width: 602, height: 418 },
      'valves-and-fittings': { left: 2, top: 856, width: 602, height: 437 },
      'construction-machinery': { left: 610, top: 856, width: 602, height: 437 },
    },
  },
  {
    // 3 x 2 sheet: row 1 = water pump, submersible pumps, multistage pump;
    // row 2 = motor, bearings/seals/impeller spares, booster set. The motor and
    // booster cells are not used — those families already have a better photo.
    source: 'public/images/engine2.png',
    cells: {
      'industrial-water-pumps': { left: 4, top: 4, width: 548, height: 474, clipRight: s1 },
      'submersible-pumps': { left: 556, top: 4, width: 500, height: 474, clipLeft: s1, clipRight: s2 },
      'multistage-pumps': { left: 1060, top: 4, width: 608, height: 474, clipLeft: s2 },
      'mechanical-and-spares': { left: 556, top: 486, width: 500, height: 452, clipLeft: s1, clipRight: s2 },
    },
  },
];

/** Crop one cell, stretching its own edge pixels over anything outside it. */
async function cropCell(source, region) {
  const { data, info } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: SW, height: SH } = info;
  const { left, top, width, height, clipLeft, clipRight } = region;
  const out = Buffer.alloc(width * height * 3);

  const px = (x, y, c) => data[(Math.min(SH - 1, Math.max(0, y)) * SW + Math.min(SW - 1, Math.max(0, x))) * 3 + c];

  for (let y = 0; y < height; y++) {
    const sy = top + y;
    const leftEdge = clipLeft ? Math.round(clipLeft(sy)) + 10 : -Infinity;
    const rightEdge = clipRight ? Math.round(clipRight(sy)) - 10 : Infinity;

    // Colours just inside each divider, averaged across a short run so the fill
    // reads as a soft continuation of the photo rather than a hard stripe.
    const avgIn = (from, to) => {
      const a = [0, 0, 0];
      let n = 0;
      for (let x = from; x <= to; x++, n++) for (let c = 0; c < 3; c++) a[c] += px(x, sy, c);
      return n ? a.map((v) => v / n) : [0, 0, 0];
    };
    const leftAvg = Number.isFinite(leftEdge) ? avgIn(leftEdge, leftEdge + 29) : null;
    const rightAvg = Number.isFinite(rightEdge) ? avgIn(rightEdge - 29, rightEdge) : null;

    for (let x = 0; x < width; x++) {
      const sx = left + x;
      let rgb;
      if (sx < leftEdge) {
        const base = [px(leftEdge, sy, 0), px(leftEdge, sy, 1), px(leftEdge, sy, 2)];
        const w = Math.min(1, (leftEdge - sx) / 30);
        rgb = base.map((v, c) => v * (1 - w) + leftAvg[c] * w);
      } else if (sx > rightEdge) {
        const base = [px(rightEdge, sy, 0), px(rightEdge, sy, 1), px(rightEdge, sy, 2)];
        const w = Math.min(1, (sx - rightEdge) / 30);
        rgb = base.map((v, c) => v * (1 - w) + rightAvg[c] * w);
      } else {
        rgb = [px(sx, sy, 0), px(sx, sy, 1), px(sx, sy, 2)];
      }
      const o = (y * width + x) * 3;
      for (let c = 0; c < 3; c++) out[o + c] = Math.round(rgb[c]);
    }
  }

  return sharp(out, { raw: { width, height, channels: 3 } });
}

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const sheet of SHEETS) {
  for (const [slug, region] of Object.entries(sheet.cells)) {
    const out = path.join(OUT_DIR, `${slug}.webp`);
    const clipped = typeof region.clipLeft === 'function' || typeof region.clipRight === 'function';
    const pipeline = clipped ? await cropCell(sheet.source, region) : sharp(sheet.source).extract(region);
    const info = await pipeline
      .resize({ width: 900, height: 563, fit: 'cover', position: 'centre' })
      .modulate({ saturation: 1.04, brightness: 1.01 })
      .sharpen({ sigma: 0.6 })
      .webp({ quality: 84, effort: 5 })
      .toFile(out);
    console.log(`${slug.padEnd(24)} ${info.width}x${info.height}  ${Math.round(info.size / 1024)} KB`);
  }
}
