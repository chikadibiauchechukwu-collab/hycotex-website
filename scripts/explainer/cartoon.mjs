/**
 * Cartoon "Ada" presenter, drawn as SVG so the mouth can be re-rendered for
 * every viseme while the rest of the portrait stays stable.
 *
 * The character is an illustration of the AI presenter used on the site: dark
 * skin, long black braids, navy blazer over a black top. She is not a real
 * HYCOTEX employee and is not the company owner.
 */

export const PANEL = { x: 812, y: 108, w: 404, h: 506 };
export const MOUTH = { x: 202, y: 258 };

const SKIN = '#8B5738';
const SKIN_SHADOW = '#6C3D26';
const SKIN_LIGHT = '#A26A48';
const HAIR = '#15100E';
const HAIR_LIGHT = '#2E2320';
const BLAZER = '#16283C';
const BLAZER_LIGHT = '#1F3A55';
const BLAZER_EDGE = '#2C4C6E';
const TOP = '#0A0E13';
const GOLD = '#C9A227';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function mouth(o = 0, wide = 0, round = 0) {
  const { x: cx, y: cy } = MOUTH;
  const hw = 30 * (1 + 0.05 * wide - 0.1 * round);
  const rx = hw * 0.74 * (1 + 0.06 * wide - 0.14 * round);
  const ry = 1.1 + 14 * o;
  const upper = cy - 8 - 2 * o;
  const lower = cy + 10 + 5 * o;

  const lipPath = [
    `M ${cx - hw} ${cy}`,
    `C ${cx - hw * 0.66} ${upper}, ${cx - hw * 0.32} ${upper - 3}, ${cx} ${upper - 1}`,
    `C ${cx + hw * 0.32} ${upper - 3}, ${cx + hw * 0.66} ${upper}, ${cx + hw} ${cy}`,
    `C ${cx + hw * 0.62} ${lower}, ${cx + hw * 0.3} ${lower + 2}, ${cx} ${lower + 2}`,
    `C ${cx - hw * 0.3} ${lower + 2}, ${cx - hw * 0.62} ${lower}, ${cx - hw} ${cy}`,
    'Z',
  ].join(' ');

  const teeth = o > 0.1
    ? `<g clip-path="url(#mouth-clip)">
        <rect x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${Math.max(2.4, ry * 0.86)}" fill="#F1EBE4"/>
        <ellipse cx="${cx}" cy="${cy + ry * 0.62}" rx="${rx * 0.58}" ry="${Math.max(1.5, ry * 0.46)}" fill="#A85050"/>
      </g>`
    : '';

  return `
  <defs>
    <clipPath id="mouth-clip"><ellipse cx="${cx}" cy="${cy + 0.6}" rx="${rx}" ry="${ry + 0.6}"/></clipPath>
  </defs>
  <path d="${lipPath}" fill="#8E4A44"/>
  <path d="${lipPath}" fill="none" stroke="#5A2A28" stroke-width="1" stroke-opacity="0.45"/>
  <ellipse cx="${cx}" cy="${cy + 0.6}" rx="${rx}" ry="${ry + 0.6}" fill="#2A0D11"/>
  ${teeth}
  <path d="M ${cx - hw * 0.55} ${cy + 7 + 4 * o} Q ${cx} ${cy + 12 + 6 * o} ${cx + hw * 0.55} ${cy + 7 + 4 * o}"
        fill="none" stroke="#F4C9C0" stroke-opacity="0.28" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M ${cx - hw * 0.98} ${cy} Q ${cx} ${upper - 2.2} ${cx + hw * 0.98} ${cy}"
        fill="none" stroke="#5A2A28" stroke-opacity="0.5" stroke-width="1.1"/>`;
}

function eyes(blink = 0) {
  const b = Math.min(1, Math.max(0, blink));
  const eye = (cx) => {
    const cy = 196;
    const cover = 20 * b;
    return `
      <path d="M ${cx - 14} ${cy} Q ${cx} ${cy - 10} ${cx + 14} ${cy} Q ${cx} ${cy + 8} ${cx - 14} ${cy} Z" fill="#F7F3EE"/>
      <circle cx="${cx}" cy="${cy}" r="7" fill="#4A2C1B"/>
      <circle cx="${cx}" cy="${cy}" r="3.4" fill="#120C08"/>
      <circle cx="${cx + 2.2}" cy="${cy - 2.6}" r="1.7" fill="#FFFFFF" opacity="0.92"/>
      <path d="M ${cx - 14.5} ${cy - 0.5} Q ${cx} ${cy - 11} ${cx + 14.5} ${cy - 0.5}" fill="none" stroke="#1B1210" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M ${cx - 14.5} ${cy - 0.5} l-3 -2.5" stroke="#1B1210" stroke-width="2" stroke-linecap="round"/>
      ${b > 0.02
        ? `<rect x="${cx - 16}" y="${cy - 12}" width="32" height="${12 + cover}" rx="7" fill="${SKIN}"/>
           <path d="M ${cx - 14.5} ${cy - 12 + cover} Q ${cx} ${cy - 3 + cover} ${cx + 14.5} ${cy - 12 + cover}"
                 fill="none" stroke="#1B1210" stroke-width="2.2" stroke-linecap="round"/>`
        : ''}`;
  };

  return `
    <path d="M 158 178 Q 176 168 192 176" fill="none" stroke="#241812" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M 212 176 Q 228 168 246 178" fill="none" stroke="#241812" stroke-width="4.4" stroke-linecap="round"/>
    ${eye(176)}
    ${eye(228)}`;
}

/**
 * @param {{ o?: number, wide?: number, round?: number, blink?: number, bob?: number }} state
 */
export function presenterSvg(state = {}) {
  const { o = 0, wide = 0, round = 0, blink = 0, bob = 0 } = state;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL.w}" height="${PANEL.h}" viewBox="0 0 ${PANEL.w} ${PANEL.h}">
  <defs>
    <clipPath id="panel"><rect width="${PANEL.w}" height="${PANEL.h}" rx="16"/></clipPath>
    <linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#0B1622"/><stop offset="0.6" stop-color="#081019"/><stop offset="1" stop-color="#05080C"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.38" r="0.62">
      <stop offset="0" stop-color="#2F86FF" stop-opacity="0.24"/><stop offset="1" stop-color="#2F86FF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#05080C" stop-opacity="0"/>
      <stop offset="0.55" stop-color="#05080C" stop-opacity="0.6"/>
      <stop offset="1" stop-color="#05080C" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="braid" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0F0B0A"/><stop offset="0.5" stop-color="#241A17"/><stop offset="1" stop-color="#0F0B0A"/>
    </linearGradient>
    <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M26 0H0V26" fill="none" stroke="#C6CDD6" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>

  <g clip-path="url(#panel)">
    <rect width="${PANEL.w}" height="${PANEL.h}" fill="url(#bg)"/>
    <rect width="${PANEL.w}" height="${PANEL.h}" fill="url(#grid)"/>
    <circle cx="202" cy="192" r="188" fill="url(#halo)"/>

    <g transform="translate(0 ${bob.toFixed(2)})">
      <!-- torso -->
      <path d="M 14 506 C 20 418 62 364 130 340 L 202 372 L 202 506 Z" fill="${BLAZER}"/>
      <path d="M 390 506 C 384 418 342 364 274 340 L 202 372 L 202 506 Z" fill="${BLAZER}"/>
      <path d="M 164 320 L 240 320 L 244 506 L 160 506 Z" fill="${TOP}"/>
      <path d="M 130 340 L 202 372 L 180 400 L 138 366 Z" fill="${BLAZER_LIGHT}"/>
      <path d="M 274 340 L 202 372 L 224 400 L 266 366 Z" fill="${BLAZER_LIGHT}"/>
      <path d="M 176 320 L 202 372 L 166 352 Z" fill="${BLAZER_EDGE}"/>
      <path d="M 228 320 L 202 372 L 238 352 Z" fill="${BLAZER_EDGE}"/>
      <path d="M 130 340 L 202 372 L 180 400" fill="none" stroke="${BLAZER_EDGE}" stroke-width="1.6"/>
      <path d="M 274 340 L 202 372 L 224 400" fill="none" stroke="${BLAZER_EDGE}" stroke-width="1.6"/>
      <circle cx="156" cy="408" r="3.4" fill="${GOLD}"/>

      <!-- braids falling over the shoulders -->
      <path d="M 128 158 C 112 220 106 306 110 386 C 112 428 116 456 120 486 L 150 486 C 142 442 136 402 136 356 C 136 288 142 218 150 164 Z" fill="url(#braid)"/>
      <path d="M 276 158 C 292 220 298 306 294 386 C 292 428 288 456 284 486 L 254 486 C 262 442 268 402 268 356 C 268 288 262 218 254 164 Z" fill="url(#braid)"/>
      ${Array.from({ length: 11 }, (_, i) => {
        const y = 176 + i * 28;
        return `<path d="M ${132 + i * 1.2} ${y} q 11 8 4 20" fill="none" stroke="${HAIR_LIGHT}" stroke-opacity="0.55" stroke-width="1.5"/>
                <path d="M ${272 - i * 1.2} ${y} q -11 8 -4 20" fill="none" stroke="${HAIR_LIGHT}" stroke-opacity="0.55" stroke-width="1.5"/>`;
      }).join('')}

      <!-- neck -->
      <path d="M 176 250 L 176 314 C 176 332 228 332 228 314 L 228 250 Z" fill="${SKIN_SHADOW}"/>
      <path d="M 176 250 L 176 296 C 188 308 216 308 228 296 L 228 250 Z" fill="${SKIN}"/>

      <!-- hair volume behind the head -->
      <ellipse cx="202" cy="150" rx="86" ry="84" fill="${HAIR}"/>
      <ellipse cx="202" cy="138" rx="72" ry="62" fill="#1C1512"/>

      <!-- ears + earrings -->
      <ellipse cx="126" cy="208" rx="9" ry="15" fill="${SKIN}"/>
      <ellipse cx="278" cy="208" rx="9" ry="15" fill="${SKIN}"/>
      <circle cx="126" cy="230" r="4" fill="#DCE5EE"/>
      <circle cx="278" cy="230" r="4" fill="#DCE5EE"/>

      <!-- face -->
      <path d="M 202 96 C 246 96 276 128 278 176 C 280 214 270 246 252 264 C 238 278 220 286 202 286 C 184 286 166 278 152 264 C 134 246 124 214 126 176 C 128 128 158 96 202 96 Z" fill="${SKIN}"/>

      <!-- hairline / centre part -->
      <path d="M 122 186 C 122 126 154 90 202 90 C 250 90 282 126 282 186 C 270 150 244 128 202 128 C 160 128 134 150 122 186 Z" fill="${HAIR}"/>
      <path d="M 202 104 L 202 132" stroke="#000000" stroke-opacity="0.5" stroke-width="2"/>
      ${[0, 1, 2, 3, 4].map((i) => {
        const x = 148 + i * 26;
        return `<path d="M ${x} 128 Q ${x + 4} 112 ${x + 10} 102" fill="none" stroke="${HAIR_LIGHT}" stroke-opacity="0.55" stroke-width="1.6"/>`;
      }).join('')}

      <!-- brows + eyes -->
      ${eyes(blink)}

      <!-- nose -->
      <path d="M 202 206 L 198 232 Q 202 237 209 232" fill="none" stroke="${SKIN_SHADOW}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 200 208 L 198 228" stroke="${SKIN_LIGHT}" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
      <ellipse cx="195" cy="235" rx="2.2" ry="1.3" fill="#5A3220" opacity="0.65"/>
      <ellipse cx="209" cy="235" rx="2.2" ry="1.3" fill="#5A3220" opacity="0.65"/>

      <!-- cheeks + chin -->
      <ellipse cx="158" cy="238" rx="17" ry="9" fill="#B5654A" opacity="0.12"/>
      <ellipse cx="246" cy="238" rx="17" ry="9" fill="#B5654A" opacity="0.12"/>
      <ellipse cx="202" cy="280" rx="17" ry="5" fill="${SKIN_SHADOW}" opacity="0.18"/>

      <!-- mouth (viseme driven) -->
      ${mouth(o, wide, round)}
    </g>

    <!-- label scrim -->
    <rect x="0" y="396" width="${PANEL.w}" height="110" fill="url(#scrim)"/>
    <g>
      <circle cx="34" cy="450" r="4" fill="${GOLD}"/>
      <text x="48" y="446" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" letter-spacing="3" fill="#F4F6F8">ADA</text>
      <text x="48" y="464" font-family="Arial, Helvetica, sans-serif" font-size="9" letter-spacing="1.6" fill="#9AA5B3">AI PRESENTER · VISEME LIP-SYNC</text>
    </g>
  </g>
  <rect x="0.5" y="0.5" width="${PANEL.w - 1}" height="${PANEL.h - 1}" rx="16" fill="none" stroke="#C6CDD6" stroke-opacity="0.22"/>
</svg>`;
}

/** Head-and-shoulders crop of the cartoon, used as the small avatar. */
export const AVATAR_CROP = { left: 70, top: 42, width: 264, height: 264 };
