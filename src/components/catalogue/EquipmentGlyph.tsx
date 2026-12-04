import { useId } from 'react';
import type { EquipmentArtKey } from '@/data/equipment';

interface Props {
  art: EquipmentArtKey;
  className?: string;
  title?: string;
}

const BLUE = '#2F86FF';
const ORANGE = '#FF791F';

/**
 * Technical line drawings for the machinery families. They are deliberately
 * illustrative — generic engineering diagrams, not photographs or claims about
 * a specific machine in stock.
 */
export function EquipmentGlyph({ art, className = '', title }: Props) {
  const gridId = `grid-${art}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const common = {
    viewBox: '0 0 400 260',
    className: `h-full w-full ${className}`,
    fill: 'none' as const,
    role: 'img',
    'aria-label': title ?? `${art} technical illustration`,
  };
  const stroke = 'currentColor';

  return (
    <svg {...common}>
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="400" height="260" fill={`url(#${gridId})`} opacity="0.9" />
      <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.92">
        {art === 'pump' && <Pump />}
        {art === 'water' && <Water />}
        {art === 'submersible' && <Submersible />}
        {art === 'multistage' && <Multistage />}
        {art === 'motor' && <Motor />}
        {art === 'compressor' && <Compressor />}
        {art === 'generator' && <Generator />}
        {art === 'valve' && <Valve />}
        {art === 'machinery' && <Machinery />}
        {art === 'spares' && <Spares />}
      </g>
      {/* calibration marks — shared across every drawing */}
      <g stroke="currentColor" strokeOpacity="0.35" strokeWidth="1">
        <path d="M24 236h40M24 232v8M64 232v8" />
        <path d="M336 236h40M336 232v8M376 232v8" />
      </g>
      <text x="24" y="252" fill="currentColor" opacity="0.45" fontFamily="IBM Plex Mono, monospace" fontSize="8" letterSpacing="2">
        HYCOTEX / ILLUSTRATIVE
      </text>
      <circle cx="374" cy="196" r="3" fill={ORANGE} />
    </svg>
  );
}

function Pump() {
  return (
    <>
      <path d="M40 206h320M52 206v-10h296v10" />
      {/* volute */}
      <path d="M142 92a52 52 0 1 0 0 104" stroke={BLUE} strokeWidth="2.2" />
      <path d="M142 196c34 0 52-18 52-52s-18-52-52-52" stroke={BLUE} strokeWidth="2.2" />
      <path d="M142 92c20 0 30 22 30 52s-10 52-30 52" opacity="0.7" />
      <circle cx="142" cy="144" r="8" fill={BLUE} fillOpacity="0.25" />
      {/* discharge + flange */}
      <path d="M142 92V44M120 44h44M124 36h36" stroke={BLUE} strokeWidth="2" />
      {/* suction + flange */}
      <path d="M90 144H34M34 122v44M26 126v36" stroke={BLUE} strokeWidth="2" />
      {/* shaft, bearing, guard */}
      <path d="M194 144h52M246 130v28" />
      <path d="M246 118h34v52h-34" opacity="0.8" />
      <path d="M280 130h14v28h-14" />
      {/* motor */}
      <rect x="294" y="106" width="62" height="76" rx="5" strokeWidth="2" />
      <path d="M306 106v76M318 106v76M330 106v76M342 106v76" opacity="0.45" />
      <path d="M294 126h-6v36h6M356 120h8v48h-8" />
      <rect x="310" y="92" width="26" height="14" opacity="0.8" />
      <path d="M304 182v10h42v-10" />
      <path d="M350 144h10" stroke={ORANGE} strokeWidth="2.4" />
      <path d="M142 196v10M230 182v14" opacity="0.6" />
    </>
  );
}

function Water() {
  return (
    <>
      <path d="M52 72c26 0 26 16 52 16s26-16 52-16 26 16 52 16 26-16 52-16 26 16 52 16" stroke={BLUE} strokeWidth="1.8" opacity="0.7" />
      <path d="M52 92c26 0 26 16 52 16s26-16 52-16 26 16 52 16 26-16 52-16 26 16 52 16" opacity="0.35" />
      <circle cx="176" cy="158" r="54" stroke={BLUE} strokeWidth="2.2" />
      <circle cx="176" cy="158" r="34" opacity="0.7" />
      <path d="M176 104v54l28 22" stroke={BLUE} strokeWidth="2" />
      <path d="M176 158l-26 24" opacity="0.8" />
      <path d="M176 104V62M158 62h36M162 54h28" stroke={BLUE} strokeWidth="2" />
      <path d="M122 158H70M70 140v36M62 144v28" stroke={BLUE} strokeWidth="2" />
      <path d="M230 158h44M274 132v52h34v-26h26v36" />
      <path d="M48 208h304M84 208v-12M318 208v-12" opacity="0.7" />
      <path d="M292 86c0 9 7 16 16 16s16-7 16-16-16-26-16-26-16 17-16 26Z" stroke={ORANGE} strokeWidth="1.8" />
    </>
  );
}

function Submersible() {
  return (
    <>
      <path d="M84 216h232M112 216v-14M288 216v-14" />
      <path d="M200 42v20" stroke={BLUE} strokeWidth="2" />
      <path d="M178 42h44M182 32h36" stroke={BLUE} strokeWidth="2" />
      <rect x="172" y="62" width="56" height="140" rx="26" stroke={BLUE} strokeWidth="2.2" />
      {[86, 108, 130, 152, 174].map((y) => (
        <path key={y} d={`M174 ${y}h52`} opacity="0.65" />
      ))}
      <path d="M200 62v140" opacity="0.25" />
      <path d="M228 70c26 10 30 32 22 50s-26 22-24 44" stroke={ORANGE} strokeWidth="1.8" />
      <path d="M236 66c10-4 18-2 24 4" stroke={ORANGE} strokeWidth="1.8" />
      <path d="M148 216v-18h104v18" opacity="0.5" />
      <path d="M158 96h-18M158 120h-18M158 144h-18" opacity="0.4" />
      <path d="M262 84h20M262 104h20M262 124h20" opacity="0.4" />
    </>
  );
}

function Multistage() {
  return (
    <>
      <path d="M48 208h304M64 208v-12h272v12" />
      <rect x="86" y="112" width="158" height="64" rx="18" stroke={BLUE} strokeWidth="2.2" />
      {[112, 136, 160, 184, 208].map((x) => (
        <path key={x} d={`M${x} 114v60`} opacity="0.55" />
      ))}
      <path d="M244 130h36v28h-36" />
      <rect x="280" y="98" width="58" height="80" rx="4" opacity="0.9" />
      <path d="M292 98v80M304 98v80M316 98v80" opacity="0.35" />
      <path d="M84 128H52M52 110v38M44 114v30" stroke={BLUE} strokeWidth="2" />
      <path d="M126 112v-28h28v28" opacity="0.7" />
      <path d="M118 176v16M218 176v16M306 178v14" opacity="0.6" />
      <path d="M280 138h-8" stroke={ORANGE} strokeWidth="2.4" />
      <path d="M58 72h74M58 64v16M132 64v16" opacity="0.25" />
    </>
  );
}

function Motor() {
  return (
    <>
      <path d="M56 206h288M78 206v-18h244v18" />
      <rect x="100" y="96" width="150" height="90" rx="28" stroke={BLUE} strokeWidth="2.2" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${118 + i * 16} 96v90`} opacity="0.4" />
      ))}
      <path d="M100 120h150" opacity="0.25" />
      <path d="M250 128h46v26h-46" />
      <rect x="296" y="118" width="24" height="46" rx="3" />
      <path d="M272 96v-14h34v14" opacity="0.8" />
      <rect x="152" y="72" width="46" height="24" opacity="0.9" />
      <path d="M162 72V60h26v12" opacity="0.5" />
      <path d="M126 186v12M226 186v12" opacity="0.6" />
      <path d="M320 141h18" stroke={BLUE} strokeWidth="2" />
      <circle cx="320" cy="141" r="6" stroke={ORANGE} strokeWidth="2" />
      <path d="M100 60h60M100 52v16M160 52v16" opacity="0.25" />
    </>
  );
}

function Compressor() {
  return (
    <>
      <path d="M48 214h304M70 214v-14h260v14" />
      <rect x="82" y="70" width="86" height="128" rx="34" stroke={BLUE} strokeWidth="2.2" />
      <path d="M82 104h86M82 132h86M82 160h86" opacity="0.35" />
      <rect x="190" y="112" width="92" height="58" rx="6" />
      <circle cx="236" cy="141" r="22" opacity="0.8" />
      <path d="M236 119v44M214 141h44" opacity="0.5" />
      <path d="M282 122h34v38h-34" opacity="0.8" />
      <path d="M316 128h20v24h-20" />
      <path d="M190 122h-22V96h-28" opacity="0.7" />
      <path d="M126 198v-6M218 226v-12M298 226v-12" opacity="0.6" />
      <path d="M98 70V52h38v18" opacity="0.7" />
      <path d="M336 100c16 0 16 16 32 16" stroke={ORANGE} strokeWidth="1.8" opacity="0.8" />
      <path d="M120 54h44" opacity="0.25" />
    </>
  );
}

function Generator() {
  return (
    <>
      <path d="M42 210h316M58 210v-16h284v16" />
      <rect x="74" y="62" width="252" height="132" rx="6" stroke={BLUE} strokeWidth="2.2" />
      <path d="M74 188h252" opacity="0.6" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${110 + i * 18} 150v26`} opacity="0.45" />
      ))}
      <rect x="96" y="80" width="74" height="42" rx="3" />
      <path d="M106 92h44M106 104h30" opacity="0.6" />
      <circle cx="290" cy="102" r="22" opacity="0.8" />
      <path d="M290 80v44M268 102h44" opacity="0.45" />
      <path d="M196 62V34h30v28" />
      <path d="M226 42h24" opacity="0.6" />
      <path d="M342 120h18v36h-18" opacity="0.7" />
      <path d="M91 194v16M309 194v16" opacity="0.6" />
      <path d="M150 62V50h30v12" opacity="0.5" />
      <circle cx="350" cy="138" r="4" stroke={ORANGE} strokeWidth="2" />
      <path d="M84 56h90" opacity="0.25" />
    </>
  );
}

function Valve() {
  return (
    <>
      <path d="M34 150h62M304 150h62" stroke={BLUE} strokeWidth="2.2" />
      <path d="M34 132v36M26 136v28M304 132v36M296 136v28" stroke={BLUE} strokeWidth="2" />
      <path d="M96 118h44l28 32-28 32H96" stroke={BLUE} strokeWidth="2.2" />
      <path d="M140 118l64 32-64 32" opacity="0.8" />
      <path d="M204 118h28l22 32-22 32h-28" stroke={BLUE} strokeWidth="2.2" />
      <path d="M162 118V88h26v30" />
      <path d="M148 88h52M152 72h44" />
      <path d="M175 88V72" opacity="0.6" />
      <circle cx="175" cy="58" r="18" stroke={BLUE} strokeWidth="2" />
      <path d="M158 58h34M175 41v34" opacity="0.7" />
      <path d="M232 150h46" stroke={ORANGE} strokeWidth="2.4" />
      <path d="M56 196h288" opacity="0.2" />
      <path d="M120 196v-14M300 196v-14" opacity="0.3" />
    </>
  );
}

function Machinery() {
  return (
    <>
      {/* tracks */}
      <path d="M54 214h104M62 214a18 18 0 0 1 0-36h88a18 18 0 0 1 0 36" stroke={BLUE} strokeWidth="2.2" />
      <circle cx="84" cy="196" r="9" opacity="0.7" />
      <circle cx="120" cy="196" r="9" opacity="0.7" />
      <circle cx="156" cy="196" r="9" opacity="0.7" />
      {/* body + cab */}
      <path d="M72 178v-36h74v36M72 158h74" stroke={BLUE} strokeWidth="2" />
      <path d="M90 142v-34h44v34" opacity="0.9" />
      <path d="M96 114h30v20H96" opacity="0.5" />
      {/* boom + arm + bucket */}
      <path d="M146 152l44-72 62 30" stroke={BLUE} strokeWidth="2.2" />
      <path d="M252 110l54 52-30 18" stroke={BLUE} strokeWidth="2.2" />
      <path d="M276 180l34-8 12 26-34 10-12-28Z" stroke={ORANGE} strokeWidth="2" />
      <path d="M190 80v-14h18v14" opacity="0.7" />
      <path d="M146 152l10-16" opacity="0.5" />
      <path d="M206 92l14 34" opacity="0.4" />
      <path d="M238 186h24" opacity="0.3" />
      <path d="M46 232h308" opacity="0.4" />
      <path d="M336 60v28M328 60h16" opacity="0.25" />
    </>
  );
}

function Spares() {
  return (
    <>
      <circle cx="128" cy="132" r="52" stroke={BLUE} strokeWidth="2.2" />
      <circle cx="128" cy="132" r="28" opacity="0.8" />
      <circle cx="128" cy="132" r="10" fill={BLUE} fillOpacity="0.2" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <path
            key={i}
            d={`M${128 + Math.cos(a) * 52} ${132 + Math.sin(a) * 52}l${Math.cos(a) * 8} ${Math.sin(a) * 8}`}
            opacity="0.7"
          />
        );
      })}
      <circle cx="278" cy="118" r="34" stroke={BLUE} strokeWidth="2" opacity="0.9" />
      <circle cx="278" cy="118" r="20" opacity="0.6" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <circle key={i} cx={278 + Math.cos(a) * 26} cy={118 + Math.sin(a) * 26} r="3" opacity="0.75" />;
      })}
      <path d="M232 190h92M240 182v16M316 182v16" opacity="0.5" />
      <path d="M268 190v-22h20v22" opacity="0.8" />
      <path d="M268 178h20" opacity="0.5" />
      <circle cx="342" cy="190" r="5" stroke={ORANGE} strokeWidth="2" />
      <path d="M62 196h44M62 188v16M106 188v16" opacity="0.35" />
    </>
  );
}
