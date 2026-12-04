/* Audit headings for dark-on-dark (invisible) text.
 *
 * The global base rule gives every h1–h4 a direct `text-graphite-900` colour,
 * which beats any colour inherited from an ancestor. So a heading inside a
 * dark section is invisible unless it carries its own light colour class.
 * This walks the JSX tag stack and flags headings whose ancestors are dark
 * but whose own classes set no light colour.
 *
 * Run: node scripts/audit-heading-contrast.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)],
  );

const files = walk('src').filter((f) => f.endsWith('.tsx'));

const darkRe = /on-dark|bg-graphite-9|bg-slate-9|bg-\[#|bg-navy|bg-black|bg-gradient-to-br.*slate/;
const ownLightRe =
  /text-(white|teal|orange|amber|emerald|sky|blue|zinc|slate|gray|stone|neutral|mist|charcoal|graphite-9|ember)|text-gradient|text-brass|text-gold/;

const openRe = /<([a-zA-Z][\w.]*)((?:"[^"]*"|'[^']*'|`[^`]*`|[^>"'`])*)>/g;
const closeRe = /<\/([a-zA-Z][\w.]*)>/g;

let hits = 0;
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  /** @type {Array<{ tag: string, cls: string }>} */
  const stack = [];

  lines.forEach((line, i) => {
    // closing tags pop first (they appear after their content)
    let c;
    closeRe.lastIndex = 0;
    while ((c = closeRe.exec(line))) {
      // pop the nearest matching open tag
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === c[1]) {
          stack.splice(k, 1);
          break;
        }
      }
    }

    openRe.lastIndex = 0;
    let m;
    while ((m = openRe.exec(line))) {
      const [, tag, rawAttrs] = m;
      const selfClose = /\/\s*$/.test(rawAttrs) || tag === 'img' || tag === 'br' || tag === 'hr';
      const cls = (/className="([^"]*)"/.exec(rawAttrs) || /className='([^']*)'/.exec(rawAttrs) || [, ''])[1];

      if (/^h[1-4]$/.test(tag)) {
        // a heading whose visible text lives in child spans may colour those
        // children instead — look ahead to the closing tag before flagging
        const tail = lines.slice(i, i + 15).join('\n');
        const closeAt = tail.indexOf(`</${tag}>`);
        const inner = closeAt === -1 ? tail : tail.slice(0, closeAt);
        const childColoured = /text-(white|teal|orange|amber|emerald|sky|blue|mist|charcoal|graphite-9)|text-gradient/.test(inner);
        const hasOwnLight = ownLightRe.test(rawAttrs) || /sr-only/.test(rawAttrs) || /text-\[#|text-\[color:/.test(rawAttrs);
        const darkAncestor = stack.some((s) => darkRe.test(s.cls));
        if (!hasOwnLight && !childColoured && darkAncestor) {
          hits += 1;
          const dark = stack.filter((s) => darkRe.test(s.cls)).map((s) => s.cls.slice(0, 50));
          console.log(`DARK ${f}:${i + 1}\n      ancestors: ${dark.join(' | ')}\n      ${line.trim().slice(0, 130)}`);
        }
      }

      if (!selfClose) stack.push({ tag, cls });
    }
  });
}
console.log(hits === 0 ? 'No dark-on-dark headings found.' : `\n${hits} heading(s) at risk.`);
