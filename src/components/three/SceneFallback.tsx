/**
 * Static engineering-drawing placeholder. It is the BASE layer of the hero:
 * it reserves the exact space of the 3D canvas (no layout shift), is what
 * visitors see while the 3D chunk downloads, and stays visible if WebGL is
 * unavailable or the scene fails. When the 3D scene draws its first frame it
 * fades in on top of this layer.
 */
function gearPath(cx: number, cy: number, teeth: number, rOut: number, rRoot: number) {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let k = 0; k < teeth; k++) {
    const c = k * step;
    const seq: [number, number][] = [
      [rRoot, c - step * 0.27],
      [rOut, c - step * 0.12],
      [rOut, c + step * 0.12],
      [rRoot, c + step * 0.27],
    ];
    seq.forEach(([r, a]) => pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`));
  }
  return `M${pts.join('L')}Z`;
}

export function SceneFallback() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" fill="none" role="img" aria-label="Engineering drawing of meshing gears">
      <circle cx="200" cy="200" r="186" stroke="#F26B1D" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="200" cy="200" r="172" stroke="#F26B1D" strokeOpacity="0.5" strokeWidth="8" strokeDasharray="2 7" />
      <path d={gearPath(168, 214, 40, 98, 86)} stroke="#b1bacb" strokeOpacity="0.8" strokeWidth="2" fill="#12203f" />
      <circle cx="168" cy="214" r="62" stroke="#b1bacb" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="168" cy="214" r="26" stroke="#F26B1D" strokeWidth="3" fill="#14171c" />
      <path d={gearPath(286, 130, 20, 52, 42)} stroke="#F26B1D" strokeWidth="2" fill="#1c2a4b" />
      <circle cx="286" cy="130" r="12" stroke="#F26B1D" strokeWidth="2" fill="#14171c" />
      <path d={gearPath(98, 330, 28, 70, 59)} stroke="#b1bacb" strokeOpacity="0.8" strokeWidth="2" fill="#12203f" />
      <circle cx="98" cy="330" r="16" stroke="#F26B1D" strokeWidth="2.5" fill="#14171c" />
    </svg>
  );
}
