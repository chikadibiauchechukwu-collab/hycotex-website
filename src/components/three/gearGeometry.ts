import { ExtrudeGeometry, Path, Shape } from 'three';

export const TAU = Math.PI * 2;
export const frac = (x: number) => x - Math.floor(x);

export interface GearSpec {
  teeth: number;
  /** Tooth module. Pitch radius = module * teeth / 2. Meshing gears must share a module. */
  module: number;
  thickness: number;
  boreRadius: number;
  /** Optional ring of round lightening holes (spokes look). */
  holes?: { count: number; radius: number; at: number };
  bevelSegments?: number;
}

export const pitchRadius = (teeth: number, module: number) => (teeth * module) / 2;

/**
 * Extruded spur gear, centred on the origin, axis along Z.
 * Tooth centres sit at k * (2π / teeth) so meshing phase can be computed exactly.
 */
export function createGearGeometry(spec: GearSpec): ExtrudeGeometry {
  const { teeth, module: m, thickness, boreRadius, holes, bevelSegments = 2 } = spec;
  const pr = pitchRadius(teeth, m);
  const outer = pr + m;
  const root = pr - m * 1.25;
  const pitch = TAU / teeth;
  const rootHalf = pitch * 0.27;
  const tipHalf = pitch * 0.12;

  const shape = new Shape();
  for (let k = 0; k < teeth; k++) {
    const c = k * pitch;
    const pts: [number, number][] = [
      [root, c - rootHalf],
      [outer, c - tipHalf],
      [outer, c + tipHalf],
      [root, c + rootHalf],
    ];
    pts.forEach(([r, a], i) => {
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      if (k === 0 && i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();

  const bore = new Path();
  bore.absarc(0, 0, boreRadius, 0, TAU, true);
  shape.holes.push(bore);

  if (holes) {
    for (let i = 0; i < holes.count; i++) {
      const a = (i / holes.count) * TAU;
      const h = new Path();
      h.absarc(holes.at * Math.cos(a), holes.at * Math.sin(a), holes.radius, 0, TAU, true);
      shape.holes.push(h);
    }
  }

  const bevel = Math.min(0.035, m * 0.4);
  const geo = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments: 20,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

/**
 * Rotation for a driven gear so its teeth interleave with the driver's.
 * theta = direction (radians) from driver centre to driven centre.
 * Valid while the driven gear then turns at -(driverTeeth / drivenTeeth) × the driver's turn.
 */
export function meshedRotation(theta: number, driverRot: number, driverTeeth: number, drivenTeeth: number) {
  const pD = TAU / driverTeeth;
  const pN = TAU / drivenTeeth;
  const u = frac((theta - driverRot) / pD);
  return theta + Math.PI - pN * (0.5 - u);
}
