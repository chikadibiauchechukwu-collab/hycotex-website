/**
 * Post-build SEO files.
 *
 * A sitemap needs absolute URLs, and the production domain has not been
 * confirmed. Rather than invent one, this script emits dist/sitemap.xml and a
 * sitemap-aware dist/robots.txt only when VITE_SITE_URL is set:
 *
 *   VITE_SITE_URL=https://www.example.com npm run build
 *
 * Without it the build still succeeds and public/robots.txt is served as-is.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadEnv } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

// A shell variable wins; otherwise read .env / .env.production like Vite does.
const fileEnv = loadEnv('production', root, '');
const raw = (process.env.VITE_SITE_URL || fileEnv.VITE_SITE_URL || '').trim();
if (!raw) {
  console.log('[seo] VITE_SITE_URL is not set — skipping sitemap generation.');
  process.exit(0);
}

if (!existsSync(dist)) {
  console.warn('[seo] dist/ not found — run vite build first.');
  process.exit(0);
}

const base = raw.replace(/\/+$/, '');

let equipmentSource = '';
try {
  equipmentSource = await readFile(join(root, 'src', 'data', 'equipment.ts'), 'utf8');
} catch {
  equipmentSource = '';
}
let marketplaceSource = '';
try {
  marketplaceSource = await readFile(join(root, 'src', 'data', 'marketplace.ts'), 'utf8');
} catch {
  marketplaceSource = '';
}
const equipmentSlugs = Array.from(
  new Set([
    ...[...equipmentSource.matchAll(/^\s{4}slug:\s*'([^']+)'/gm)].map((m) => m[1]),
    ...[...marketplaceSource.matchAll(/^\s{4}slug:\s*'([^']+)'/gm)].map((m) => m[1]),
  ]),
);

const staticRoutes = ['/', '/about', '/products', '/shop', '/services', '/projects', '/quotation', '/advisor', '/contact', '/privacy', '/terms'];

const routes = [
  ...staticRoutes.map((path) => ({ path, priority: path === '/' ? '1.0' : '0.8' })),
  ...equipmentSlugs.map((slug) => ({ path: `/products/${slug}`, priority: '0.7' })),
];

const today = new Date().toISOString().slice(0, 10);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${base}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;

await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(join(dist, 'robots.txt'), robots, 'utf8');
console.log(`[seo] wrote ${routes.length} URLs to dist/sitemap.xml for ${base}`);
