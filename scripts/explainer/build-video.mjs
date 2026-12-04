/**
 * Builds the HYCOTEX & Letania introduction film.
 *
 * Everything is local — no paid APIs:
 *   scene data -> branded background + copy layers (SVG -> PNG with sharp)
 *              -> cartoon presenter portrait (SVG, redrawn per frame)
 *              -> narration WAV + phoneme/viseme timings (Windows SAPI)
 *              -> per-frame mouth/blink state streamed as raw RGBA into ffmpeg
 *              -> concatenated MP4 in public/videos/
 *
 * Lip-sync: Windows SAPI reports a viseme id and an exact audio position for
 * every phoneme. Each viseme is mapped to a mouth opening / widening / rounding
 * value, and the cartoon mouth is redrawn accordingly, frame by frame, 30
 * times a second.
 *
 * Ada is an AI-generated animated presenter. She is not a real HYCOTEX
 * employee and is not the company owner. The film says so on screen and the
 * page repeats the disclosure.
 *
 * Run:  node scripts/explainer/build-video.mjs
 *       node scripts/explainer/build-video.mjs --preview   (spot-check stills)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { presenterSvg, PANEL, AVATAR_CROP } from './cartoon.mjs';

const require = createRequire(import.meta.url);
const FFMPEG = require('ffmpeg-static');

const ROOT = process.cwd();
// Keep intermediates outside the project so the Vite dev server never watches
// (and locks) files that are being written.
const BUILD = path.join(os.tmpdir(), 'hycotex-explainer-build');
const OUT_VIDEO = path.join(ROOT, 'public', 'videos', 'hycotex-letania-explainer.mp4');
const OUT_CAPTIONS = path.join(ROOT, 'public', 'videos', 'hycotex-letania-explainer.en.vtt');
const OUT_POSTER = path.join(ROOT, 'public', 'images', 'ai-presenter-poster.jpg');
const OUT_AVATAR = path.join(ROOT, 'public', 'images', 'ada-avatar.webp');
const OUT_DATA = path.join(ROOT, 'src', 'data', 'explainerFilm.ts');

const W = 1280;
const H = 720;
const FPS = 30;
const PREVIEW = process.argv.includes('--preview');

/* Windows SAPI viseme -> mouth shape. o = openness, wide = spread, round = purse. */
const VISEME = {
  0: { o: 0.04 }, // silence
  1: { o: 0.72, wide: 0.6 }, // ae / ax / ah
  2: { o: 1.0, wide: 0.8 }, // aa
  3: { o: 0.85, round: 0.6 }, // ao
  4: { o: 0.55, wide: 0.3 }, // ey / eh
  5: { o: 0.45, round: 0.2 }, // er
  6: { o: 0.35, wide: 0.8 }, // iy / ih
  7: { o: 0.32, round: 1.0 }, // uw
  8: { o: 0.78, round: 0.8 }, // ow
  9: { o: 0.92, wide: 0.4 }, // aw
  10: { o: 0.72, round: 0.5 }, // oy
  11: { o: 0.85, wide: 0.5 }, // ay
  12: { o: 0.55 }, // h
  13: { o: 0.42, round: 0.3 }, // r
  14: { o: 0.45 }, // l
  15: { o: 0.18, wide: 0.9 }, // s / z
  16: { o: 0.3, round: 0.7 }, // sh / ch / jh
  17: { o: 0.32 }, // th / dh
  18: { o: 0.18, wide: 0.4 }, // f / v
  19: { o: 0.28 }, // d / t / n
  20: { o: 0.45 }, // k / g / ng
  21: { o: 0.03 }, // p / b / m
};

const scenes = [
  {
    eyebrow: 'CORPORATE INTRODUCTION',
    title: 'HYCOTEX & LETANIA',
    subtitle: 'Engineering Solutions for a Greater Tomorrow',
    caption: 'Meet the businesses behind dependable industrial equipment in Port Harcourt.',
    narration:
      "Hello. I'm Ada, an AI host for HYCOTEX and Letania Nigeria Limited. In the next few minutes I'll show you who we are, what we do, and how we help industry keep running.",
  },
  {
    eyebrow: 'WHO WE ARE',
    title: 'Industry, served\nwith discipline.',
    caption:
      'HYCOTEX Nigeria Limited is an industrial engineering and equipment supply company based in Port Harcourt, Rivers State. Letania Nigeria Limited is its sister company, at the same industrial premises.',
    narration:
      'HYCOTEX Nigeria Limited is an industrial engineering and equipment supply company based in Port Harcourt, Rivers State. Letania Nigeria Limited is our sister company, operating from the same industrial premises. Together, we serve the industries that keep Nigeria working.',
  },
  {
    eyebrow: 'WHAT WE DO',
    title: 'Equipment,\nspecified — not guessed.',
    caption:
      'Pumps · Centrifuges and separators · Generators · Air compressors · Electric motors · Processing equipment · Water treatment · Electrical and power · Material handling · Genuine spare parts.',
    narration:
      'We source, specify and support industrial equipment — pumps, centrifuges and separators, generators, air compressors, electric motors, processing and water treatment equipment, electrical and power systems, material handling equipment, and genuine spare parts. Every requirement is treated as an engineering problem, not a catalogue order.',
  },
  {
    eyebrow: 'REAL-LIFE PROBLEMS',
    title: 'Downtime is\nexpensive.',
    caption:
      'A failed pump stops a plant. An under-sized generator stalls production. Poor water treatment affects whole communities. We shorten the distance between a problem and a machine that works.',
    narration:
      'When a pump fails, a plant stops. When a generator under-performs, production stalls. When water treatment is wrong, entire communities are affected. We exist to shorten the distance between that problem and a machine that works — matched to the duty, the fluid, the power supply and the site conditions.',
  },
  {
    eyebrow: 'BEYOND EQUIPMENT',
    title: 'We also build\nthe protection.',
    caption:
      'Waterproofing, protective coatings and surface protection — applied on industrial sites, where the surface, drainage and weather all have to be handled properly.',
    narration:
      'Our work is not only equipment. We also carry out waterproofing, protective coatings and surface protection on industrial sites — where the surface, the drainage and the weather all have to be handled properly. That is work you can see, photograph and inspect.',
  },
  {
    eyebrow: 'HOW WE OPERATE',
    title: 'One disciplined\nprocess.',
    caption:
      'Duty point → confirmed specification → sourcing → verification → delivery and support. We quote only what can be confirmed.',
    narration:
      'Every engagement follows the same discipline. We start at the duty point — flow, head, fluid, load, site conditions and timeline. We confirm the specification, source the right unit, verify brand, model and price, and then support it after delivery. We quote only what can be confirmed.',
  },
  {
    eyebrow: 'OUR STANDARD',
    title: 'Honest by\ndesign.',
    caption:
      'Verified stock is labelled as stock. Reference equipment is labelled as reference. Prices appear only when verified — no invented brands, models or availability.',
    narration:
      'Our catalogue is honest by design. Verified stock is labelled as stock. Reference equipment is labelled as reference. Prices appear only when they are verified. We do not invent brands, model numbers, suppliers or availability — and when something is unknown, we say so.',
  },
  {
    eyebrow: 'ONE TEAM, TWO BUSINESSES',
    title: 'Letania\nNigeria Limited.',
    caption:
      'Same premises. Same standards. Same accountability to the clients and industries we serve.',
    narration:
      'Letania Nigeria Limited shares our premises in Port Harcourt, and shares our standards — the same technical discipline, and the same direct accountability to the clients and industries we serve.',
  },
  {
    eyebrow: 'NEXT STEP',
    title: 'Bring us\nthe duty.',
    caption:
      'Request a quotation, message our team on WhatsApp, or visit us in Trans-Amadi, Port Harcourt. Telephone: 0803 338 7738.',
    narration:
      'So, bring us the duty. Tell us the application, the constraint and the timeline. Request a quotation, message our team on WhatsApp, or visit us in Trans-Amadi, Port Harcourt. HYCOTEX and Letania Nigeria Limited — engineering solutions for a greater tomorrow.',
  },
];

/* ---------- helpers ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const wrap = (text, max) => {
  const out = [];
  for (const paragraph of String(text).split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      if (!line) line = word;
      else if ((line + ' ' + word).length <= max) line += ' ' + word;
      else {
        out.push(line);
        line = word;
      }
    }
    if (line) out.push(line);
  }
  return out;
};
const svgLines = (lines, x, y, lineHeight, cls) =>
  lines.map((l, i) => `<text x="${x}" y="${y + i * lineHeight}" class="${cls}">${esc(l)}</text>`).join('\n');

/* Split narration into caption-length cues (sentence, then clause boundaries). */
function splitCaptionCues(text, maxLen = 84) {
  const cues = [];
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (sentence.length <= maxLen) {
      cues.push(sentence);
      continue;
    }
    const parts = sentence.split(/(?<=[,;:])\s+/);
    let line = '';
    for (const part of parts) {
      if (!line) line = part;
      else if ((line + ' ' + part).length <= maxLen) line += ' ' + part;
      else {
        cues.push(line);
        line = part;
      }
    }
    if (line) {
      // a single very long clause: split on word boundaries
      if (line.length <= maxLen) cues.push(line);
      else {
        let current = '';
        for (const word of line.split(/\s+/)) {
          if (!current) current = word;
          else if ((current + ' ' + word).length <= maxLen) current += ' ' + word;
          else {
            cues.push(current);
            current = word;
          }
        }
        if (current) cues.push(current);
      }
    }
  }
  return cues.filter(Boolean);
}

const vttTime = (seconds) => {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rem = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(rem).padStart(3, '0')}`;
};

/* ---------- background art (zoomable, no text) ---------- */
function backgroundSvg() {
  const w = 1920;
  const h = 1080;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#070A0F"/><stop offset="0.55" stop-color="#0A0F16"/><stop offset="1" stop-color="#0D1218"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#2F86FF" stop-opacity="0.18"/><stop offset="1" stop-color="#2F86FF" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gold" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#C9A227" stop-opacity="0.10"/><stop offset="1" stop-color="#C9A227" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="96" height="96" patternUnits="userSpaceOnUse">
      <path d="M96 0H0V96" fill="none" stroke="rgba(198,205,214,0.05)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  <circle cx="1600" cy="330" r="600" fill="url(#glow)"/>
  <circle cx="300" cy="980" r="460" fill="url(#glow)" opacity="0.55"/>
  <circle cx="1180" cy="760" r="420" fill="url(#gold)"/>
  <line x1="1160" y1="120" x2="1160" y2="960" stroke="rgba(201,162,39,0.16)" stroke-width="1.5"/>
</svg>`;
}

/* ---------- per-scene copy layer (transparent) ---------- */
function copySvg(scene, index, total) {
  const dots = Array.from({ length: total }, (_, i) => {
    const cx = W / 2 + (i - (total - 1) / 2) * 26;
    return `<circle cx="${cx}" cy="${H - 30}" r="${i === index ? 5 : 2.5}" fill="${i === index ? '#C9A227' : 'rgba(198,205,214,0.35)'}" />`;
  }).join('');

  const captionLines = wrap(scene.caption, 46).slice(0, 6);
  const titleLines = wrap(scene.title, 22);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <g>
    <rect x="64" y="52" width="10" height="10" fill="#C9A227"/>
    <text x="86" y="64" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" letter-spacing="4" fill="#F4F6F8">HYCOTEX</text>
    <text x="86" y="84" font-family="Arial, Helvetica, sans-serif" font-size="10" letter-spacing="3.5" fill="#8C97A5">NIGERIA LIMITED · LETANIA</text>
  </g>
  <text x="${W - 64}" y="64" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="11" letter-spacing="3" fill="#B5BEC9">CHAPTER ${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</text>

  <text x="64" y="200" font-family="Arial, Helvetica, sans-serif" font-size="14" letter-spacing="3.2" fill="#6FA6FF">${esc(scene.eyebrow)}</text>
  <rect x="64" y="216" width="46" height="2" fill="#C9A227"/>
  ${svgLines(titleLines, 64, 286, 56, 'title')}
  ${svgLines(captionLines, 64, 412, 30, 'caption')}
  ${scene.subtitle ? `<text x="64" y="556" font-family="Arial, Helvetica, sans-serif" font-size="17" letter-spacing="1" fill="#C9A227">${esc(scene.subtitle)}</text>` : ''}

  <line x1="64" y1="${H - 78}" x2="${W - 64}" y2="${H - 78}" stroke="rgba(198,205,214,0.10)"/>
  <text x="64" y="${H - 30}" font-family="Arial, Helvetica, sans-serif" font-size="10" letter-spacing="3" fill="#7A8593">ENGINEERING SOLUTIONS FOR A GREATER TOMORROW</text>
  ${dots}
  <style>
    .title { font-family: Arial, Helvetica, sans-serif; font-size: 42px; font-weight: 700; fill: #F4F6F8; }
    .caption { font-family: Arial, Helvetica, sans-serif; font-size: 19px; fill: #C6CDD6; }
  </style>
</svg>`;
}

/* ---------- presenter ---------- */
/* The cartoon portrait is drawn per frame in scripts/explainer/cartoon.mjs. */

/* ---------- narration + viseme capture ---------- */
function writeTtsScript(dir) {
  const ps = `param([string]$Manifest, [string]$OutDir)
Add-Type -AssemblyName System.Speech
$items = Get-Content $Manifest -Raw | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
try { $s.SelectVoice('Microsoft Zira Desktop') } catch {}
$s.Rate = 0
$n = 0
foreach ($i in $items) {
  $n++
  $events = New-Object System.Collections.ArrayList
  $handler = {
    param($sender, $e)
    [void]$events.Add([pscustomobject]@{ v = [int]$e.Viseme; ms = [int]$e.AudioPosition.TotalMilliseconds })
  }
  $s.add_VisemeReached($handler)
  $s.SetOutputToWaveFile($i.wav)
  $s.Speak($i.text)
  $s.SetOutputToNull()
  try { $s.remove_VisemeReached($handler) } catch {}
  $json = ConvertTo-Json -InputObject @($events) -Depth 4 -Compress
  Set-Content -Path (Join-Path $OutDir ("visemes-" + $n + ".json")) -Value $json -Encoding UTF8
}
$s.Dispose()
`;
  const file = path.join(dir, 'tts.ps1');
  fs.writeFileSync(file, ps, 'utf8');
  return file;
}

function wavDuration(file) {
  const buf = fs.readFileSync(file);
  const fmt = buf.indexOf('fmt ');
  const data = buf.indexOf('data');
  const channels = buf.readUInt16LE(fmt + 10);
  const sampleRate = buf.readUInt32LE(fmt + 12);
  const bits = buf.readUInt16LE(fmt + 22);
  const dataSize = buf.readUInt32LE(data + 4);
  return dataSize / (channels * sampleRate * (bits / 8));
}

/* ---------- lip-sync frame generation ---------- */
function stateAt(visemes, t) {
  let cur = { o: 0.04, wide: 0, round: 0 };
  for (const e of visemes) {
    if (e.ms / 1000 <= t) cur = VISEME[e.v] ?? VISEME[0];
    else break;
  }
  return cur;
}

/* A short blink every few seconds, driven by clip time. */
function blinkAt(t) {
  const period = 4.6;
  const phase = ((t % period) + period) % period;
  const start = period - 0.18;
  if (phase < start) return 0;
  return Math.sin(((phase - start) / 0.18) * Math.PI);
}

async function presenterFrame(state) {
  return sharp(Buffer.from(presenterSvg(state))).ensureAlpha().raw().toBuffer();
}

async function renderScene(scene, index, total, visemes) {
  const wav = path.join(BUILD, `voice-${index + 1}.wav`);
  const voiceDur = wavDuration(wav);
  const audioTotal = 0.5 + voiceDur + 0.8;
  const frames = Math.ceil(audioTotal * FPS);
  const fadeOut = Math.max(0.2, audioTotal - 0.45).toFixed(2);
  const bg = path.join(BUILD, 'bg.png');
  const copy = path.join(BUILD, `copy-${index + 1}.png`);
  const clip = path.join(BUILD, `clip-${index + 1}.mp4`);

  const filter = [
    `[0:v]scale=1920:1080,zoompan=z='min(zoom+0.00035,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${W}x${H}:fps=${FPS},format=rgba[bg]`,
    `[bg][1:v]overlay=0:0[v1]`,
    `[v1][2:v]overlay=${PANEL.x}:${PANEL.y}[v2]`,
    `[v2]fade=t=in:st=0:d=0.4,fade=t=out:st=${fadeOut}:d=0.4,format=yuv420p[v]`,
    `[3:a]aresample=44100,adelay=delays=500:all=1,apad=pad_dur=0.8[a]`,
  ].join(';');

  const proc = spawn(
    FFMPEG,
    [
      '-y',
      '-i', bg,
      '-i', copy,
      '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${PANEL.w}x${PANEL.h}`, '-r', String(FPS), '-i', 'pipe:0',
      '-i', wav,
      '-filter_complex', filter,
      '-map', '[v]', '-map', '[a]',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-profile:v', 'high', '-level', '4.0',
      '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100',
      '-shortest', '-movflags', '+faststart', clip,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );

  let stderr = '';
  proc.stderr.on('data', (d) => (stderr += d.toString()));

  let smoothed = { o: 0.04, wide: 0, round: 0 };
  const tau = 0.045;
  const dt = 1 / FPS;

  for (let k = 0; k < frames; k++) {
    const t = k / FPS - 0.5; // audio starts 0.5 s into the clip
    const target = stateAt(visemes, Math.max(0, t));
    const a = 1 - Math.exp(-dt / tau);
    smoothed = {
      o: smoothed.o + ((target.o ?? 0) - smoothed.o) * a,
      wide: smoothed.wide + ((target.wide ?? 0) - smoothed.wide) * a,
      round: smoothed.round + ((target.round ?? 0) - smoothed.round) * a,
    };
    const buf = await presenterFrame({
      ...smoothed,
      blink: blinkAt(t),
      bob: Math.sin(t * 1.5) * 1.3,
    });
    if (!proc.stdin.write(buf)) await once(proc.stdin, 'drain');
  }
  proc.stdin.end();
  const [code] = await once(proc, 'close');
  if (code !== 0) throw new Error(`ffmpeg failed for scene ${index + 1}\n${stderr}`);
  console.log(`  scene ${index + 1}/${total} — ${voiceDur.toFixed(1)}s voice, ${frames} frames`);
  return { clip, audioTotal, voiceDur };
}

/* ---------- main ---------- */
async function main() {
  fs.rmSync(BUILD, { recursive: true, force: true });
  fs.mkdirSync(BUILD, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_VIDEO), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_POSTER), { recursive: true });

  console.log('Rendering background and copy layers…');
  const bgSvg = Buffer.from(backgroundSvg());
  fs.writeFileSync(path.join(BUILD, 'bg.png'), await sharp(bgSvg).resize(W * 1.5, H * 1.5).png().toBuffer());
  await Promise.all(
    scenes.map(async (scene, i) => {
      const svg = Buffer.from(copySvg(scene, i, scenes.length));
      await sharp(svg).png().toFile(path.join(BUILD, `copy-${i + 1}.png`));
    }),
  );

  const manifest = scenes.map((s, i) => ({ text: s.narration, wav: path.join(BUILD, `voice-${i + 1}.wav`) }));
  fs.writeFileSync(path.join(BUILD, 'tts-manifest.json'), JSON.stringify(manifest, null, 2));

  console.log('Synthesising narration and capturing visemes…');
  const ps1 = writeTtsScript(BUILD);
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps1, '-Manifest', path.join(BUILD, 'tts-manifest.json'), '-OutDir', BUILD], {
    stdio: 'inherit',
  });

  const visemeSets = scenes.map((_, i) => {
    const text = fs.readFileSync(path.join(BUILD, `visemes-${i + 1}.json`), 'utf8').replace(/^\uFEFF/, '');
    const raw = JSON.parse(text);
    const list = Array.isArray(raw) ? raw : [raw];
    return list.filter((e) => typeof e.ms === 'number').sort((a, b) => a.ms - b.ms);
  });

  if (PREVIEW) {
    console.log('Writing preview stills…');
    for (const o of [0.05, 0.9]) {
      const presenter = await sharp(Buffer.from(presenterSvg({ o, wide: 0.4 }))).png().toBuffer();
      await sharp(path.join(BUILD, 'bg.png'))
        .resize(W, H)
        .composite([
          { input: path.join(BUILD, 'copy-1.png') },
          { input: presenter, left: PANEL.x, top: PANEL.y },
        ])
        .jpeg({ quality: 92 })
        .toFile(path.join(ROOT, 'scripts', 'explainer', `preview-${o === 0.9 ? 'open' : 'closed'}.jpg`));
    }
    console.log('Previews written. Delete them after inspection.');
    return;
  }

  console.log('Encoding scenes…');
  const durations = scenes.map((_, i) => wavDuration(path.join(BUILD, `voice-${i + 1}.wav`)));
  const clips = [];
  let totalDur = 0;
  for (let i = 0; i < scenes.length; i++) {
    const r = await renderScene(scenes[i], i, scenes.length, visemeSets[i]);
    clips.push(r.clip);
    totalDur += r.audioTotal;
  }

  console.log('Writing captions…');
  let cursor = 0;
  const vtt = ['WEBVTT', ''];
  scenes.forEach((scene, i) => {
    const speech = Math.max(0.5, durations[i] - 0.05);
    const cues = splitCaptionCues(scene.narration);
    const totalChars = cues.reduce((n, c) => n + c.length, 0) || 1;
    let c = cursor + 0.5;
    for (const cue of cues) {
      const span = Math.max(0.9, (cue.length / totalChars) * speech);
      const end = Math.min(cursor + 0.5 + speech, c + span);
      vtt.push(`${vttTime(c)} --> ${vttTime(end)}`, cue, '');
      c = end;
    }
    cursor += 0.5 + durations[i] + 0.8;
  });
  fs.writeFileSync(OUT_CAPTIONS, vtt.join('\n'), 'utf8');

  console.log('Concatenating…');
  fs.writeFileSync(path.join(BUILD, 'concat.txt'), clips.map((c) => `file '${path.basename(c)}'`).join('\n'));
  execFileSync(FFMPEG, ['-y', '-f', 'concat', '-safe', '0', '-i', path.join(BUILD, 'concat.txt'), '-c', 'copy', '-movflags', '+faststart', OUT_VIDEO], {
    stdio: 'inherit',
  });

  console.log('Writing poster and avatar…');
  const posterPresenter = await sharp(Buffer.from(presenterSvg({ o: 0.42, wide: 0.4 }))).png().toBuffer();
  await sharp(path.join(BUILD, 'bg.png'))
    .resize(W, H)
    .composite([
      { input: path.join(BUILD, 'copy-1.png') },
      { input: posterPresenter, left: PANEL.x, top: PANEL.y },
    ])
    .jpeg({ quality: 88 })
    .toFile(OUT_POSTER);

  const avatarPanel = await sharp(Buffer.from(presenterSvg({ o: 0.08 }))).png().toBuffer();
  await sharp(avatarPanel)
    .extract(AVATAR_CROP)
    .resize({ width: 160, height: 160, fit: 'cover' })
    .webp({ quality: 90 })
    .toFile(OUT_AVATAR);

  console.log('Writing src/data/explainerFilm.ts…');
  const chapters = scenes
    .map((s, i) => `  {
    number: '${String(i + 1).padStart(2, '0')}',
    eyebrow: ${JSON.stringify(s.eyebrow)},
    title: ${JSON.stringify(s.title.replace(/\n/g, ' '))},
    caption: ${JSON.stringify(s.caption)},
  },`)
    .join('\n');

  const data = `/**
 * AUTO-GENERATED by scripts/explainer/build-video.mjs — edit the scene list
 * there and re-run to regenerate the film, poster and this file.
 *
 * "Ada" is an AI-generated presenter made for this website. She is not a real
 * HYCOTEX employee and is not the company owner.
 */
export interface ExplainerChapter {
  number: string;
  eyebrow: string;
  title: string;
  caption: string;
}

export const explainerFilm = {
  presenter: 'Ada',
  presenterRole: 'AI presenter · viseme lip-sync',
  presenterImage: '/images/ada-avatar.webp',
  disclosure:
    'The presenter "Ada" is an AI-generated animated character created for this website — not a real HYCOTEX employee, and not the company owner.',
  lipSyncNote: 'Mouth shapes are generated from the narration\\'s phoneme timing, not hand-animated.',
  videoSrc: '/videos/hycotex-letania-explainer.mp4',
  captions: '/videos/hycotex-letania-explainer.en.vtt',
  poster: '/images/ai-presenter-poster.jpg',
  durationLabel: 'About ${(totalDur / 60).toFixed(1).replace(/\.0$/, '')} minutes',
  chapters: [
${chapters}
  ],
} as const;
`;
  fs.writeFileSync(OUT_DATA, data);

  const sizeMb = (fs.statSync(OUT_VIDEO).size / 1024 / 1024).toFixed(1);
  console.log(`\nDone: ${OUT_VIDEO} (${sizeMb} MB, ${(totalDur / 60).toFixed(2)} min)`);
  console.log(`Poster: ${OUT_POSTER}`);
  console.log(`Captions: ${OUT_CAPTIONS}`);

  fs.rmSync(BUILD, { recursive: true, force: true });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
