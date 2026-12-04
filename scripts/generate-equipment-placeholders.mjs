/**
 * Generates one unique, attractive SVG placeholder per reference-catalogue
 * product under public/images/equipment/. These are clearly labelled
 * illustrative placeholders (not stock photos, not manufacturer images).
 * Run: node scripts/generate-equipment-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'images', 'equipment');
mkdirSync(outDir, { recursive: true });

const categories = [
  {
    slug: 'pumps',
    accent: '#14b8a6',
    glyph: (x, y, s) => `
      <circle cx="${x}" cy="${y}" r="${s * 0.42}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.09}"/>
      <circle cx="${x}" cy="${y}" r="${s * 0.14}" fill="#e2e8f0"/>
      <path d="M${x + s * 0.42} ${y} h${s * 0.55} v${s * 0.3} " fill="none" stroke="#e2e8f0" stroke-width="${s * 0.09}"/>
      <rect x="${x - s * 0.62}" y="${y - s * 0.16}" width="${s * 0.2}" height="${s * 0.32}" rx="${s * 0.05}" fill="#94a3b8"/>`,
    items: [
      ['pumps-centrifugal-pumps', 'Centrifugal Pumps'],
      ['pumps-submersible-pumps', 'Submersible Pumps'],
      ['pumps-industrial-water-pumps', 'Industrial Water Pumps'],
      ['pumps-chemical-transfer-pumps', 'Chemical Transfer Pumps'],
    ],
  },
  {
    slug: 'centrifuges-separators',
    accent: '#38bdf8',
    glyph: (x, y, s) => `
      <ellipse cx="${x}" cy="${y - s * 0.35}" rx="${s * 0.42}" ry="${s * 0.12}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <path d="M${x - s * 0.42} ${y - s * 0.35} v${s * 0.6} a${s * 0.42} ${s * 0.12} 0 0 0 ${s * 0.84} 0 v${-s * 0.6}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <line x1="${x}" y1="${y - s * 0.55}" x2="${x}" y2="${y + s * 0.45}" stroke="#94a3b8" stroke-width="${s * 0.06}"/>`,
    items: [
      ['centrifuges-separators-industrial-centrifuges', 'Industrial Centrifuges'],
      ['centrifuges-separators-disc-stack-separators', 'Disc-Stack Separators'],
      ['centrifuges-separators-decanter-centrifuges', 'Decanter Centrifuges'],
      ['centrifuges-separators-industrial-separation-systems', 'Industrial Separation Systems'],
    ],
  },
  {
    slug: 'generators',
    accent: '#f59e0b',
    glyph: (x, y, s) => `
      <rect x="${x - s * 0.55}" y="${y - s * 0.38}" width="${s * 1.1}" height="${s * 0.76}" rx="${s * 0.08}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <path d="M${x - s * 0.12} ${y - s * 0.24} l${-s * 0.24} ${s * 0.3} h${s * 0.2} l${-s * 0.12} ${s * 0.24} l${s * 0.42} ${-s * 0.34} h${-s * 0.2} z" fill="#f59e0b"/>`,
    items: [
      ['generators-diesel-generators', 'Diesel Generators'],
      ['generators-industrial-standby-generators', 'Industrial Standby Generators'],
      ['generators-soundproof-generators', 'Soundproof Generators'],
      ['generators-generator-control-systems', 'Generator Control Systems'],
    ],
  },
  {
    slug: 'air-compressors',
    accent: '#60a5fa',
    glyph: (x, y, s) => `
      <circle cx="${x}" cy="${y}" r="${s * 0.4}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <path d="M${x} ${y - s * 0.4} a${s * 0.4} ${s * 0.4} 0 0 1 ${s * 0.34} ${s * 0.2}" fill="none" stroke="#60a5fa" stroke-width="${s * 0.1}"/>
      <rect x="${x + s * 0.45}" y="${y - s * 0.12}" width="${s * 0.45}" height="${s * 0.34}" rx="${s * 0.08}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.07}"/>`,
    items: [
      ['air-compressors-industrial-air-compressors', 'Industrial Air Compressors'],
      ['air-compressors-screw-compressors', 'Screw Compressors'],
      ['air-compressors-piston-compressors', 'Piston Compressors'],
      ['air-compressors-air-receiver-tanks', 'Air Receiver Tanks'],
    ],
  },
  {
    slug: 'electric-motors',
    accent: '#a78bfa',
    glyph: (x, y, s) => `
      <rect x="${x - s * 0.62}" y="${y - s * 0.3}" width="${s * 0.8}" height="${s * 0.6}" rx="${s * 0.12}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <circle cx="${x + s * 0.34}" cy="${y}" r="${s * 0.2}" fill="none" stroke="#a78bfa" stroke-width="${s * 0.08}"/>
      <line x1="${x + s * 0.54}" y1="${y}" x2="${x + s * 0.78}" y2="${y}" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>`,
    items: [
      ['electric-motors-industrial-electric-motors', 'Industrial Electric Motors'],
      ['electric-motors-three-phase-motors', 'Three-Phase Motors'],
      ['electric-motors-heavy-duty-motors', 'Heavy-Duty Motors'],
      ['electric-motors-motor-accessories', 'Motor Accessories'],
    ],
  },
  {
    slug: 'processing-equipment',
    accent: '#f472b6',
    glyph: (x, y, s) => `
      <path d="M${x - s * 0.4} ${y - s * 0.42} h${s * 0.8} l${-s * 0.14} ${s * 0.84} h${-s * 0.52} z" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <line x1="${x}" y1="${y - s * 0.62}" x2="${x}" y2="${y - s * 0.05}" stroke="#f472b6" stroke-width="${s * 0.08}"/>
      <line x1="${x - s * 0.22}" y1="${y - s * 0.05}" x2="${x + s * 0.22}" y2="${y - s * 0.05}" stroke="#f472b6" stroke-width="${s * 0.08}"/>`,
    items: [
      ['processing-equipment-industrial-mixers', 'Industrial Mixers'],
      ['processing-equipment-processing-machines', 'Processing Machines'],
      ['processing-equipment-industrial-vessels', 'Industrial Vessels'],
      ['processing-equipment-production-equipment', 'Production Equipment'],
    ],
  },
  {
    slug: 'water-treatment',
    accent: '#2dd4bf',
    glyph: (x, y, s) => `
      <path d="M${x} ${y - s * 0.55} c${s * 0.34} ${s * 0.36} ${s * 0.44} ${s * 0.6} ${s * 0.44} ${s * 0.78} a${s * 0.44} ${s * 0.44} 0 0 1 ${-s * 0.88} 0 c0 ${-s * 0.18} ${s * 0.1} ${-s * 0.42} ${s * 0.44} ${-s * 0.78} z" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <path d="M${x - s * 0.2} ${y + s * 0.16} a${s * 0.2} ${s * 0.2} 0 0 0 ${s * 0.4} 0" fill="none" stroke="#2dd4bf" stroke-width="${s * 0.07}"/>`,
    items: [
      ['water-treatment-water-filtration-systems', 'Water Filtration Systems'],
      ['water-treatment-reverse-osmosis-systems', 'Reverse Osmosis Systems'],
      ['water-treatment-industrial-filtration-units', 'Industrial Filtration Units'],
      ['water-treatment-water-treatment-pumps', 'Water Treatment Pumps'],
    ],
  },
  {
    slug: 'electrical-power',
    accent: '#facc15',
    glyph: (x, y, s) => `
      <rect x="${x - s * 0.5}" y="${y - s * 0.44}" width="${s * 1}" height="${s * 0.88}" rx="${s * 0.08}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <circle cx="${x - s * 0.2}" cy="${y}" r="${s * 0.16}" fill="none" stroke="#facc15" stroke-width="${s * 0.07}"/>
      <circle cx="${x + s * 0.2}" cy="${y}" r="${s * 0.16}" fill="none" stroke="#facc15" stroke-width="${s * 0.07}"/>
      <line x1="${x - s * 0.2}" y1="${y - s * 0.44}" x2="${x - s * 0.2}" y2="${y - s * 0.24}" stroke="#e2e8f0" stroke-width="${s * 0.06}"/>
      <line x1="${x + s * 0.2}" y1="${y + s * 0.44}" x2="${x + s * 0.2}" y2="${y + s * 0.24}" stroke="#e2e8f0" stroke-width="${s * 0.06}"/>`,
    items: [
      ['electrical-power-industrial-transformers', 'Industrial Transformers'],
      ['electrical-power-electrical-control-panels', 'Electrical Control Panels'],
      ['electrical-power-distribution-equipment', 'Distribution Equipment'],
      ['electrical-power-power-protection-systems', 'Power Protection Systems'],
    ],
  },
  {
    slug: 'material-handling',
    accent: '#fb923c',
    glyph: (x, y, s) => `
      <rect x="${x - s * 0.55}" y="${y - s * 0.36}" width="${s * 0.6}" height="${s * 0.5}" rx="${s * 0.06}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.08}"/>
      <line x1="${x + s * 0.05}" y1="${y - s * 0.36}" x2="${x + s * 0.05}" y2="${y + s * 0.34}" stroke="#fb923c" stroke-width="${s * 0.09}"/>
      <line x1="${x + s * 0.05}" y1="${y + s * 0.34}" x2="${x + s * 0.6}" y2="${y + s * 0.34}" stroke="#fb923c" stroke-width="${s * 0.09}"/>
      <circle cx="${x - s * 0.36}" cy="${y + s * 0.3}" r="${s * 0.12}" fill="#94a3b8"/>
      <circle cx="${x - s * 0.08}" cy="${y + s * 0.3}" r="${s * 0.12}" fill="#94a3b8"/>`,
    items: [
      ['material-handling-industrial-forklifts', 'Industrial Forklifts'],
      ['material-handling-lifting-equipment', 'Lifting Equipment'],
      ['material-handling-handling-systems', 'Handling Systems'],
      ['material-handling-industrial-transport-equipment', 'Industrial Transport Equipment'],
    ],
  },
  {
    slug: 'industrial-spare-parts',
    accent: '#94a3b8',
    glyph: (x, y, s) => `
      <circle cx="${x}" cy="${y}" r="${s * 0.44}" fill="none" stroke="#e2e8f0" stroke-width="${s * 0.09}"/>
      <circle cx="${x}" cy="${y}" r="${s * 0.18}" fill="none" stroke="#94a3b8" stroke-width="${s * 0.08}"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315]
        .map((a) => {
          const r = (a * Math.PI) / 180;
          return `<circle cx="${x + Math.cos(r) * s * 0.44}" cy="${y + Math.sin(r) * s * 0.44}" r="${s * 0.07}" fill="#e2e8f0"/>`;
        })
        .join('')}`,
    items: [
      ['industrial-spare-parts-bearings', 'Bearings'],
      ['industrial-spare-parts-mechanical-seals', 'Mechanical Seals'],
      ['industrial-spare-parts-industrial-filters', 'Industrial Filters'],
      ['industrial-spare-parts-gears-and-couplings', 'Gears and Couplings'],
    ],
  },
];

const escapeXml = (v) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let count = 0;
for (const category of categories) {
  for (const [slug, name] of category.items) {
    const w = 1200;
    const h = 900;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${escapeXml(name)} — illustrative placeholder">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1b33"/>
      <stop offset="55%" stop-color="#12294a"/>
      <stop offset="100%" stop-color="#0a1628"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="${category.accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${category.accent}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0 H0 V40" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <g opacity="0.95">${category.glyph(w / 2, h / 2 - 40, 340)}</g>
  <text x="${w / 2}" y="${h / 2 + 250}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="52" font-weight="700" fill="#f8fafc">${escapeXml(name)}</text>
  <text x="${w / 2}" y="${h / 2 + 310}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="26" font-weight="500" letter-spacing="6" fill="${category.accent}">${escapeXml(category.slug.replace(/-/g, ' ').toUpperCase())}</text>
  <rect x="${w / 2 - 260}" y="36" width="520" height="52" rx="6" fill="#ffffff" fill-opacity="0.08" stroke="#ffffff" stroke-opacity="0.18"/>
  <text x="${w / 2}" y="70" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="24" letter-spacing="3" fill="#cbd5e1">ILLUSTRATIVE PLACEHOLDER — NOT STOCK</text>
</svg>
`;
    writeFileSync(join(outDir, `${slug}.svg`), svg, 'utf8');
    count += 1;
  }
}

console.log(`Generated ${count} placeholder images in public/images/equipment/`);
