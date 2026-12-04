/**
 * Fetches one openly-licensed photograph per reference-catalogue product from
 * Openverse (CC0/PDM/BY/BY-SA, commercial use allowed), with Wikimedia
 * Commons as a fallback, and writes:
 *   - public/images/equipment/<slug>.<ext>   (the photo)
 *   - src/data/equipmentPhotoCredits.ts      (attribution data)
 *
 * The existing SVG placeholders are kept as <slug>.svg fallbacks.
 *
 * Run: node scripts/fetch-equipment-photos.mjs
 */
import { mkdirSync, writeFileSync, existsSync, readFileSync, rmSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'images', 'equipment');
mkdirSync(outDir, { recursive: true });

const UA = 'HYCOTEXCatalogue/1.0 (industrial equipment catalogue; contact: web@hycotex.example)';

/** slug -> Openverse/Commons search query */
const PRODUCTS = {
  'pumps-centrifugal-pumps': 'centrifugal water pump industrial',
  'pumps-submersible-pumps': 'submersible pump',
  'pumps-industrial-water-pumps': 'industrial water pump',
  'pumps-chemical-transfer-pumps': 'chemical process pump',
  'centrifuges-separators-industrial-centrifuges': 'industrial centrifuge machine',
  'centrifuges-separators-disc-stack-separators': 'disc stack separator',
  'centrifuges-separators-decanter-centrifuges': 'decanter centrifuge',
  'centrifuges-separators-industrial-separation-systems': 'liquid separation plant equipment',
  'generators-diesel-generators': 'diesel generator set',
  'generators-industrial-standby-generators': 'standby generator enclosure',
  'generators-soundproof-generators': 'diesel generator enclosure',
  'generators-generator-control-systems': 'generator control panel',
  'air-compressors-industrial-air-compressors': 'industrial air compressor',
  'air-compressors-screw-compressors': 'rotary screw compressor',
  'air-compressors-piston-compressors': 'piston compressor',
  'air-compressors-air-receiver-tanks': 'compressed air receiver tank',
  'electric-motors-industrial-electric-motors': 'industrial electric motor',
  'electric-motors-three-phase-motors': 'three phase electric motor',
  'electric-motors-heavy-duty-motors': 'heavy duty electric motor',
  'electric-motors-motor-accessories': 'motor starter control gear',
  'processing-equipment-industrial-mixers': 'industrial mixer machine',
  'processing-equipment-processing-machines': 'industrial processing machine',
  'processing-equipment-industrial-vessels': 'industrial process vessel tank',
  'processing-equipment-production-equipment': 'production line factory machinery',
  'water-treatment-water-filtration-systems': 'water filtration system plant',
  'water-treatment-reverse-osmosis-systems': 'reverse osmosis water treatment',
  'water-treatment-industrial-filtration-units': 'industrial filter housing',
  'water-treatment-water-treatment-pumps': 'water treatment plant pump',
  'electrical-power-industrial-transformers': 'electrical distribution transformer',
  'electrical-power-electrical-control-panels': 'electrical control panel cabinet',
  'electrical-power-distribution-equipment': 'electrical switchgear distribution board',
  'electrical-power-power-protection-systems': 'circuit breaker protection device',
  'material-handling-industrial-forklifts': 'forklift truck warehouse',
  'material-handling-lifting-equipment': 'chain hoist crane lifting',
  'material-handling-handling-systems': 'conveyor belt system industrial',
  'material-handling-industrial-transport-equipment': 'pallet truck forklift warehouse',
  'industrial-spare-parts-bearings': 'ball bearing mechanical',
  'industrial-spare-parts-mechanical-seals': 'mechanical seal pump',
  'industrial-spare-parts-industrial-filters': 'industrial filter element',
  'industrial-spare-parts-gears-and-couplings': 'gear coupling shaft',
};

const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);
const GOOD_LICENSES = new Set(['cc0', 'pdm', 'by', 'by-sa']);

const tokens = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 3 && !['the', 'and', 'with', 'from', 'industrial'].includes(t));

function scoreResult(result, query) {
  const q = new Set(tokens(query));
  const title = tokens(result.title || '');
  const hits = title.filter((t) => q.has(t)).length;
  if (hits === 0) return -1;
  const width = result.width || 0;
  return hits * 10 + Math.min(width, 2400) / 240;
}

function wikimediaThumb(url, width = 1400) {
  const m = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/([0-9a-f])\/([0-9a-f]{2})\/(.+)$/);
  if (!m) return null;
  const [, base, a, b, file] = m;
  if (file.endsWith('.svg') || file.endsWith('.gif')) return null;
  return `${base}/thumb/${a}/${b}/${file}/${width}px-${file}`;
}

async function fetchJson(url, attempt = 0) {
  let res;
  try {
    res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  } catch (err) {
    if (attempt < 4) {
      await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
      return fetchJson(url, attempt + 1);
    }
    throw err;
  }
  if (res.status === 429) {
    const wait = Number(res.headers.get('retry-after') || 20);
    console.log(`  rate limited, waiting ${wait}s...`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return fetchJson(url, attempt);
  }
  if (res.status >= 500) {
    if (attempt < 4) {
      await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
      return fetchJson(url, attempt + 1);
    }
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function download(url, dest, attempt = 0) {
  let res;
  try {
    res = await fetch(url, { headers: { 'User-Agent': UA } });
  } catch (err) {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)));
      return download(url, dest, attempt + 1);
    }
    throw err;
  }
  if (res.status >= 500 && attempt < 3) {
    await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)));
    return download(url, dest, attempt + 1);
  }
  if (!res.ok) throw new Error(`download HTTP ${res.status}`);
  const type = res.headers.get('content-type') || '';
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 8000) throw new Error(`file too small (${buf.length} bytes)`);
  let ext = 'jpg';
  if (type.includes('png')) ext = 'png';
  else if (type.includes('webp')) ext = 'webp';
  else if (type.includes('gif')) throw new Error('gif not allowed');
  if (!ALLOWED_EXT.has(ext)) throw new Error(`unsupported type ${type}`);
  writeFileSync(dest, buf);
  return ext;
}

async function fromOpenverse(query) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    query,
  )}&license_type=commercial&page_size=20&mature=false`;
  const data = await fetchJson(url);
  const pool = (data.results || []).filter(
    (r) => r.url && GOOD_LICENSES.has(r.license) && (r.width || 0) >= 700,
  );
  const scored = pool.map((r) => ({ ...r, score: scoreResult(r, query) }));
  const strong = scored.filter((r) => r.score > 0);
  const candidates = (strong.length > 0 ? strong : scored)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  return candidates.map((best) => {
    const thumb = wikimediaThumb(best.url);
    const urls = thumb && thumb !== best.url ? [thumb, best.url] : [best.url];
    return {
      urls,
      credit: {
        title: best.title || query,
        author: best.creator || 'Unknown',
        license: `${best.license}${best.license_version ? ` ${best.license_version}` : ''}`.toUpperCase(),
        licenseUrl: best.license_url || `https://creativecommons.org/licenses/${best.license}/`,
        sourceUrl: best.foreign_landing_url || best.url,
      },
    };
  });
}

async function fromCommons(query) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&' +
    'generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=' +
    encodeURIComponent(query) +
    '&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1400';
  const data = await fetchJson(url);
  const pages = Object.values(data.query?.pages || {});
  const candidates = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    const file = p.title.replace(/^File:/, '');
    if (/\.(svg|gif|tif|tiff)$/i.test(file)) continue;
    if ((info.width || 0) < 700) continue;
    const meta = info.extmetadata || {};
    const licenseShort = (meta.LicenseShortName?.value || '').toLowerCase();
    const isFree = [...GOOD_LICENSES].some((l) => licenseShort.startsWith(l));
    if (!isFree) continue;
    candidates.push({
      url: info.thumburl || info.url,
      title: file,
      score: scoreResult({ title: file, width: info.width }, query),
      credit: {
        title: file,
        author:
          (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 80) || 'Unknown',
        license: (meta.LicenseShortName?.value || 'CC').toUpperCase(),
        licenseUrl: meta.LicenseUrl?.value || 'https://creativecommons.org/',
        sourceUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      },
    });
  }
  const strong = candidates.filter((c) => c.score > 0);
  const pool = (strong.length > 0 ? strong : candidates)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  return pool.map((c) => ({ urls: [c.url], credit: c.credit }));
}

const credits = {};
// Preserve credits recorded by earlier runs for photos already downloaded.
const creditsPath = join(root, 'src', 'data', 'equipmentPhotoCredits.ts');
if (existsSync(creditsPath)) {
  const prior = readFileSync(creditsPath, 'utf8');
  const marker = 'equipmentPhotoCredits: Record<string, EquipmentPhotoCredit> = ';
  const at = prior.indexOf(marker);
  if (at !== -1) {
    const start = at + marker.length;
    const end = prior.lastIndexOf('}');
    try {
      Object.assign(credits, JSON.parse(prior.slice(start, end + 1)));
      console.log(`loaded ${Object.keys(credits).length} prior credit(s)`);
    } catch (err) {
      console.log(`WARN: could not parse prior credits: ${err.message}`);
    }
  }
}
let ok = 0;
let failed = [];

for (const [slug, query] of Object.entries(PRODUCTS)) {
  const existing = ['jpg', 'jpeg', 'png', 'webp']
    .map((e) => join(outDir, `${slug}.${e}`))
    .find((p) => existsSync(p));
  if (existing && credits[slug]) {
    console.log(`skip (exists): ${slug}`);
    ok += 1;
    continue;
  }
  if (existing && !credits[slug]) {
    // Credit metadata was lost for this file; re-fetch so attribution
    // provably matches the image actually stored on disk.
    rmSync(existing, { force: true });
    console.log(`re-fetching (no credit on file): ${slug}`);
  }
  let pool = null;
  let lastErr = '';
  for (const source of [fromOpenverse, fromCommons]) {
    try {
      const list = await source(query);
      if (list && list.length) pool = [...(pool || []), ...list];
    } catch (err) {
      lastErr = String(err.message || err);
    }
    // Enough candidates to attempt; don't hammer a failing API.
    if (pool && pool.length >= 4) break;
  }
  const got = pool;
  if (!got) {
    console.log(`FAILED: ${slug} (${lastErr || 'no candidate'})`);
    failed.push(slug);
    continue;
  }
  const dest = join(outDir, `${slug}.photo`);
  let downloaded = null;
  for (const candidate of got) {
    for (const url of candidate.urls) {
      try {
        const ext = await download(url, dest);
        downloaded = { ext, credit: candidate.credit };
        break;
      } catch (err) {
        lastErr = err.message;
      }
    }
    if (downloaded) break;
  }
  if (!downloaded) {
    failed.push(slug);
    console.log(`download FAILED: ${slug} — ${lastErr}`);
    continue;
  }
  const finalPath = join(outDir, `${slug}.${downloaded.ext}`);
  renameSync(dest, finalPath);
  credits[slug] = { file: `${slug}.${downloaded.ext}`, ...downloaded.credit };
  ok += 1;
  console.log(`ok: ${slug} -> ${slug}.${downloaded.ext} (${downloaded.credit.license})`);
  await new Promise((r) => setTimeout(r, 350));
}

const ts = `/**
 * AUTO-GENERATED by scripts/fetch-equipment-photos.mjs
 * Attribution for openly licensed photographs used on reference-catalogue
 * products. These photos illustrate equipment type only; they are not
 * photographs of HYCOTEX stock and do not imply any manufacturer relationship.
 */
export interface EquipmentPhotoCredit {
  file: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

export const equipmentPhotoCredits: Record<string, EquipmentPhotoCredit> = ${JSON.stringify(
  credits,
  null,
  2,
)};
`;
writeFileSync(join(root, 'src', 'data', 'equipmentPhotoCredits.ts'), ts, 'utf8');

console.log(`\nDone: ${ok} ok, ${failed.length} failed`);
if (failed.length) console.log('Failed slugs:', failed.join(', '));
