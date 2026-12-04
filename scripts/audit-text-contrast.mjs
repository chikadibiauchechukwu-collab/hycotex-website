/*
 * Contrast audit for text on dark backgrounds.
 *
 * Why this exists: `src/index.css` gives every h1–h4 a direct
 * `text-graphite-900` in @layer base, which overrides any colour inherited
 * from an ancestor — so headings inside dark sections render invisible unless
 * they carry their own light colour. Paragraphs inherit normally, but can
 * still be too dark (e.g. charcoal-600 on graphite-950 ≈ 2.6:1).
 *
 * This walks the JSX open-tag stack, resolves each text element's effective
 * colour (own class → inherited → body default) and its nearest dark/light
 * background, computes the WCAG contrast ratio and reports anything below
 * AA (4.5:1), separating hard failures (<3:1) from warnings.
 *
 * Run: node scripts/audit-text-contrast.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

/* ---------- palette (tailwind.config.js + tailwind defaults used in src) ---------- */
const palette = {
  white: '#ffffff',
  black: '#000000',
  'graphite-50': '#F2F5F8', 'graphite-100': '#DDE3EA', 'graphite-200': '#B5BFCC',
  'graphite-300': '#8794A5', 'graphite-400': '#5B6878', 'graphite-500': '#3E4A5A',
  'graphite-600': '#2B3542', 'graphite-700': '#1E2632', 'graphite-800': '#151B24',
  'graphite-900': '#0D1218', 'graphite-950': '#080B10',
  'teal-50': '#EAF2FF', 'teal-100': '#D3E5FF', 'teal-200': '#A9CAFF', 'teal-300': '#6FA6FF',
  'teal-400': '#2F86FF', 'teal-500': '#075DE8', 'teal-600': '#064FC2', 'teal-700': '#0A3578',
  'teal-800': '#0A3578', 'teal-900': '#0B2B5C',
  'ember-300': '#FFA36E', 'ember-500': '#FF791F', 'ember-600': '#E8620C',
  'charcoal-50': '#F4F6F8', 'charcoal-100': '#E9EDF2', 'charcoal-200': '#D6DCE3',
  'charcoal-300': '#B5BEC9', 'charcoal-400': '#8C97A5', 'charcoal-500': '#65707E',
  'charcoal-600': '#4B5563', 'charcoal-700': '#39424E', 'charcoal-800': '#252C35',
  'charcoal-900': '#141A21',
  'mist-50': '#F4F6F8', 'mist-100': '#ECF0F4', 'mist-200': '#DEE4EA', 'mist-300': '#CBD3DC',
  'silver': '#C6CDD6', 'silver-light': '#E6E9EE', 'silver-dark': '#858E9B',
  'navy-500': '#27407a', 'navy-600': '#1c3060', 'navy-700': '#15244a', 'navy-800': '#0f1b38', 'navy-900': '#0a1330',
  'orange-200': '#fed7aa', 'orange-400': '#fb923c', 'orange-600': '#ea580c',
  'amber-800': '#92400e', 'amber-900': '#78350f',
  'red-700': '#b91c1c', 'red-800': '#991b1b',
};

/* ---------- colour maths ---------- */
const hex = (c) => {
  const h = c.replace('#', '');
  const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
};
const lum = ([r, g, b]) => {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
};
const contrast = (fg, bg) => {
  const [l1, l2] = [lum(hex(fg)), lum(hex(bg))].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
};
const blend = (fg, alpha, bg) => {
  const f = hex(fg), b = hex(bg);
  return '#' + f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('');
};

/* ---------- class helpers ---------- */
const colorRe = /(?:^|\s)(?:!)?text-([a-z]+(?:-[0-9]+)?)(?:\/([0-9]+))?(?=\s|$)/;
const bgRe = /(?:^|\s)bg-([a-z]+(?:-[0-9]+)?)(?:\/([0-9]+))?(?=\s|$)/;
const darkBgs = new Set(['graphite-950', 'graphite-900', 'graphite-800', 'graphite-700', 'black', 'navy-500', 'navy-600', 'navy-700', 'navy-800', 'navy-900']);

const textEls = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'span', 'a', 'li', 'td', 'th', 'button', 'label', 'small', 'strong', 'em', 'caption', 'blockquote', 'dt', 'dd', 'summary', 'time', 'cite', 'legend', 'option']);

const sizeTokens = new Set(['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl']);

const resolveColorAgainst = (cls, backdrop = '#ffffff') => {
  // `text-` also carries sizes (text-lg) — take the first token that is a real colour
  const re = /(?:^|\s)(?:!)?text-([a-z]+(?:-[0-9]+)?)(?:\/([0-9]+))?(?=\s|$)/g;
  let m;
  while ((m = re.exec(cls))) {
    if (sizeTokens.has(m[1])) continue;
    const base = palette[m[1]];
    if (!base) continue;
    if (m[2]) return blend(base, parseInt(m[2], 10) / 100, backdrop);
    return base;
  }
  return null;
};
const resolveColor = (cls) => resolveColorAgainst(cls);

/* ---------- walk ---------- */
const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)],
  );

const files = walk('src').filter((f) => f.endsWith('.tsx'));
const openRe = /<([a-zA-Z][\w.]*)((?:"[^"]*"|'[^']*'|`[^`]*`|[^>"'`])*)>/g;
const closeRe = /<\/([a-zA-Z][\w.]*)>/g;

const hard = [];
const soft = [];

for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  /** @type {Array<{tag:string, cls:string, color:string|null, bg:string|null}>} */
  const stack = [];

  lines.forEach((line, i) => {
    closeRe.lastIndex = 0;
    let c;
    while ((c = closeRe.exec(line))) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === c[1]) { stack.splice(k, 1); break; }
      }
    }

    openRe.lastIndex = 0;
    let m;
    while ((m = openRe.exec(line))) {
      const [, tag, rawAttrs] = m;
      const selfClose = /\/\s*$/.test(rawAttrs) || ['img', 'br', 'hr', 'input', 'meta', 'link', 'path', 'circle', 'rect', 'line'].includes(tag);
      const cls = (/className="([^"]*)"/.exec(rawAttrs) || /className='([^']*)'/.exec(rawAttrs) || [, ''])[1];

      if (textEls.has(tag) && !/aria-hidden="true"/.test(rawAttrs)) {
        const parent = stack[stack.length - 1] || { color: null, bg: null };

        const bgm = bgRe.exec(' ' + cls);
        const bgName = bgm ? bgm[1] : null;
        let bg = parent.bg ?? '#ffffff';
        if (bgName && palette[bgName]) {
          bg = bgm[2] ? blend(palette[bgName], parseInt(bgm[2], 10) / 100, parent.bg ?? '#ffffff') : palette[bgName];
        } else if (bgName === 'white') bg = '#ffffff';
        else if (bgName === 'black') bg = '#000000';

        // own colour (blended against this element's background when translucent),
        // else inherited colour, else the body default
        const own = resolveColorAgainst(cls, bg);
        const om = /(?:^|\s)(?:!)?text-(?:white|black|[a-z]+-[0-9]+)\/([0-9]+)(?=\s|$)/.exec(' ' + cls);
        let color = own ?? parent.color ?? palette['charcoal-800'];
        if (!own && om && parent.color) color = blend(parent.color, parseInt(om[1], 10) / 100, bg);

        if (lum(hex(bg)) < 0.06 && !/gradient|sr-only/.test(cls)) {
          const ratio = contrast(color, bg);
          const threshold = 4.5; // conservative: AA for all text sizes
          if (ratio < threshold) {
            const rec = `${f}:${i + 1}  ${ratio.toFixed(2)}:1  ${tag}  text=${color} bg=${bg}\n      ${line.trim().slice(0, 120)}`;
            (ratio < 3 ? hard : soft).push(rec);
          }
        }
      }

      if (!selfClose) {
        const parent = stack[stack.length - 1] || { color: null, bg: null };
        const clsColor = resolveColor(cls);
        const bgm = bgRe.exec(' ' + cls);
        let bg = parent.bg;
        if (bgm && palette[bgm[1]]) {
          bg = bgm[2] ? blend(palette[bgm[1]], parseInt(bgm[2], 10) / 100, parent.bg ?? '#ffffff') : palette[bgm[1]];
        } else if (bgm && /white|black/.test(bgm[1])) {
          bg = bgm[1] === 'white' ? '#ffffff' : '#000000';
        } else if (/bg-white\//.test(cls)) {
          bg = '#ffffff';
        }
        stack.push({ tag, cls, color: clsColor ?? parent.color, bg });
      }
    }
  });
}

console.log('=== HARD FAILURES (<3:1, effectively invisible) ===');
console.log(hard.length ? hard.join('\n') : 'none');
console.log('\n=== WARNINGS (3–4.5:1, below WCAG AA) ===');
console.log(soft.length ? soft.join('\n') : 'none');
console.log(`\n${hard.length} hard, ${soft.length} warnings.`);
