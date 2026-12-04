import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import type { BufferGeometry } from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Quality } from '@/components/three/capability';

/**
 * Procedural geometry for every pump part.
 * Axis convention: shaft along +X, centred on y = 0, z = 0.  Every geometry is BAKED into
 * pump-local coordinates, so a part's group origin is (0,0,0) and exploded offsets are simple.
 * To replace a part with a real GLB later, swap the mesh in PumpModel.tsx for that part only.
 */

const CREASE = 0.65; // radians: smooth round surfaces, keep machined edges crisp

type P2 = [number, number];

/** Solid / hollow of revolution about the X axis. Profile points are [radius, x]. */
function lathe(profile: P2[], seg = 64, phiStart = 0, phiLength = Math.PI * 2): BufferGeometry {
  const g = new LatheGeometry(profile.map(([r, x]) => new Vector2(r, x)), seg, phiStart, phiLength);
  g.rotateZ(-Math.PI / 2); // lathe axis Y -> X
  return toCreasedNormals(g, CREASE);
}

/** Same but axis stays +Y (used by the vertical discharge neck). */
function latheY(profile: P2[], seg = 64): BufferGeometry {
  return toCreasedNormals(new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), seg), CREASE);
}

function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): BufferGeometry {
  const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}

/** Cylinder along X from x0 to x1 at (y, z). */
function cylX(r: number, x0: number, x1: number, y = 0, z = 0, seg = 32, radialSegs = seg): BufferGeometry {
  const g = new CylinderGeometry(r, r, x1 - x0, radialSegs, 1);
  g.rotateZ(Math.PI / 2);
  g.translate((x0 + x1) / 2, y, z);
  return g;
}

/** Hex head / nut with its axis along X. */
function hexX(r: number, x0: number, x1: number, y: number, z: number): BufferGeometry {
  return cylX(r, x0, x1, y, z, 6, 6);
}

/** Bolt/nut ring around the X axis: n hex heads at radius R. */
function hexRingX(n: number, R: number, r: number, x0: number, x1: number, phase = 0): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = phase + (i / n) * Math.PI * 2;
    parts.push(hexX(r, x0, x1, Math.cos(a) * R, Math.sin(a) * R));
  }
  const out = mergeGeometries(parts)!;
  parts.forEach((x) => x.dispose());
  return out;
}

/** Bolt shank + head ring (for the volute / cover joint). */
function boltRingX(n: number, R: number, shank: number, head: number, xs0: number, xs1: number, xh0: number, xh1: number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const y = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    parts.push(cylX(shank, xs0, xs1, y, z, 12));
    parts.push(hexX(head, xh0, xh1, y, z));
  }
  const out = mergeGeometries(parts)!;
  parts.forEach((x) => x.dispose());
  return out;
}

const TAU = Math.PI * 2;

/** Volute spiral outline in the shape's XY plane. `off` grows/shrinks the wall. */
function spiralPoints(off: number, n = 120): Vector2[] {
  const pts: Vector2[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const th = Math.PI / 2 - u * TAU; // start at the top, wind clockwise
    const r = 1.2 + 0.3 * u + off;
    pts.push(new Vector2(r * Math.cos(th), r * Math.sin(th)));
  }
  return pts;
}

/** Extrude a shape along +X between x0 and x1 (shape XY -> world Z/Y). */
function extrudeX(shape: Shape, x0: number, x1: number, bevel = 0.03): BufferGeometry {
  const g = new ExtrudeGeometry(shape, {
    depth: x1 - x0,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  g.rotateY(Math.PI / 2); // extrusion Z -> world X
  g.translate(x0, 0, 0);
  return toCreasedNormals(g, CREASE);
}

function mergeAll(list: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x)));
  list.forEach((x) => x.dispose());
  return g!;
}

export interface PumpGeometries {
  // base
  baseSteel: BufferGeometry; // plate, rails, drip lip
  baseBolts: BufferGeometry;
  // motor mount
  mountSteel: BufferGeometry;
  mountBolts: BufferGeometry;
  // motor
  motorBody: BufferGeometry;
  motorEnds: BufferGeometry;
  motorBox: BufferGeometry;
  motorStub: BufferGeometry;
  // guard
  guardShell: BufferGeometry;
  // coupling
  couplingHubs: BufferGeometry;
  couplingSpider: BufferGeometry;
  // shaft
  shaft: BufferGeometry;
  // bearing housing
  housing: BufferGeometry;
  housingFittings: BufferGeometry;
  // bearings
  bearingRings: BufferGeometry;
  bearingBalls: BufferGeometry;
  // seal chamber
  cover: BufferGeometry;
  // seal
  sealFaces: BufferGeometry;
  sealCarbon: BufferGeometry;
  sealSpring: BufferGeometry;
  sealGland: BufferGeometry;
  // impeller
  impellerBody: BufferGeometry;
  vane: BufferGeometry;
  impellerNut: BufferGeometry;
  // volute
  voluteCasting: BufferGeometry;
  // flanges
  suction: BufferGeometry;
  suctionBolts: BufferGeometry;
  discharge: BufferGeometry;
  dischargeBolts: BufferGeometry;
  // fasteners
  casingBolts: BufferGeometry;
}

export const IMPELLER_VANES = 6;

export function buildPumpGeometries(quality: Quality): PumpGeometries {
  const seg = quality === 'low' ? 40 : quality === 'medium' ? 56 : 80;

  // ---- base ---------------------------------------------------------------
  const baseSteel = mergeAll([
    box(-4.0, 5.0, -1.86, -1.7, -1.45, 1.45), // plate
    box(-4.0, 5.0, -2.06, -1.86, 1.2, 1.45), // channel rail +z
    box(-4.0, 5.0, -2.06, -1.86, -1.45, -1.2), // channel rail -z
    box(-3.6, -3.4, -2.06, -1.86, -1.2, 1.2), // cross members
    box(-1.1, -0.9, -2.06, -1.86, -1.2, 1.2),
    box(1.4, 1.6, -2.06, -1.86, -1.2, 1.2),
    box(4.4, 4.6, -2.06, -1.86, -1.2, 1.2),
    box(-4.0, 5.0, -1.7, -1.64, 1.38, 1.45), // drip lip
    box(-4.0, 5.0, -1.7, -1.64, -1.45, -1.38),
    box(-4.0, -3.93, -1.7, -1.64, -1.45, 1.45),
    box(4.93, 5.0, -1.7, -1.64, -1.45, 1.45),
    box(-3.35, -2.65, -1.7, -1.66, -0.65, 0.65), // machined pads under pump foot / bracket / motor risers
    box(-1.25, -0.25, -1.7, -1.66, -0.55, 0.55),
    box(1.8, 4.0, -1.7, -1.66, -1.2, 1.2),
  ]);
  // anchor bolts: vertical hex nuts on the plate (built directly with Y axis)
  const nuts: BufferGeometry[] = [];
  for (const x of [-3.7, -1.0, 1.5, 4.5]) {
    for (const z of [-1.15, 1.15]) {
      const n = new CylinderGeometry(0.11, 0.11, 0.1, 6);
      n.translate(x, -1.65, z);
      nuts.push(n);
    }
  }
  const baseBolts = mergeAll(nuts);

  // ---- motor mount ----------------------------------------------------------
  const mountSteel = mergeAll([
    box(1.85, 3.95, -1.25, -0.55, 0.78, 1.12), // foot +z
    box(1.85, 3.95, -1.25, -0.55, -1.12, -0.78), // foot -z
    box(1.85, 2.4, -1.7, -1.25, -1.15, 1.15), // riser front
    box(3.4, 3.95, -1.7, -1.25, -1.15, 1.15), // riser rear
  ]);
  const mb: BufferGeometry[] = [];
  for (const x of [2.05, 3.75]) for (const z of [-0.95, 0.95]) {
    const h = new CylinderGeometry(0.1, 0.1, 0.09, 6);
    h.translate(x, -1.2, z);
    mb.push(h);
  }
  const mountBolts = mergeAll(mb);

  // ---- motor ----------------------------------------------------------------
  const fin: P2[] = [[0.002, 1.62]];
  fin.push([1.12, 1.62], [1.12, 1.75]);
  for (let x = 1.75; x < 4.05; x += 0.15) {
    fin.push([1.06, x], [1.17, x + 0.01], [1.17, x + 0.08], [1.06, x + 0.09]);
  }
  fin.push([1.06, 4.2], [1.14, 4.2], [0.002, 4.2]);
  const motorBody = lathe(fin, seg);
  const cowl: P2[] = [[0.002, 4.2], [1.15, 4.2], [1.15, 4.34]];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    cowl.push([1.15 - 0.55 * (1 - Math.cos(a)) * 1.0 - 0.0, 4.34 + 0.46 * Math.sin(a)]);
  }
  cowl.push([0.002, 4.8]);
  const motorEnds = mergeAll([
    lathe([[0.3, 1.46], [1.2, 1.46], [1.2, 1.62], [0.3, 1.62]], seg), // drive-end shield
    lathe(cowl, seg), // fan cowl
    new TorusGeometry(0.17, 0.035, 10, 20).rotateY(Math.PI / 2).translate(3.9, 1.18, 0), // lifting eye
  ]);
  const motorBox = mergeAll([
    box(2.5, 3.3, 1.02, 1.42, -0.4, 0.4),
    box(2.46, 3.34, 1.42, 1.5, -0.44, 0.44),
    box(2.6, 3.2, 0.9, 1.05, -0.25, 0.25),
  ]);
  const motorStub = cylX(0.235, 0.9, 1.5, 0, 0, 32);

  // ---- coupling guard ---------------------------------------------------------
  const phiStart = Math.PI / 2 - 0.35;
  const phiLen = Math.PI + 0.7;
  const guardShell = mergeAll([
    lathe([[0.9, 0.26], [0.95, 0.26], [0.95, 1.46], [0.9, 1.46]], seg, phiStart, phiLen),
    lathe([[0.7, 0.26], [0.95, 0.26], [0.95, 0.33], [0.7, 0.33]], seg, phiStart, phiLen),
    lathe([[0.7, 1.39], [0.95, 1.39], [0.95, 1.46], [0.7, 1.46]], seg, phiStart, phiLen),
    box(0.26, 1.46, -1.7, -0.3, 0.85, 0.9), // side skirts down to the base
    box(0.26, 1.46, -1.7, -0.3, -0.9, -0.85),
    box(0.26, 1.46, -1.7, -1.62, -0.9, 0.9),
  ]);

  // ---- coupling -----------------------------------------------------------------
  const couplingHubs = mergeAll([
    lathe([[0.24, 0.25], [0.44, 0.25], [0.44, 0.52], [0.64, 0.52], [0.64, 0.72], [0.24, 0.72]], seg),
    lathe([[0.24, 1.45], [0.44, 1.45], [0.44, 1.18], [0.64, 1.18], [0.64, 0.98], [0.24, 0.98]], seg),
    hexRingX(6, 0.54, 0.045, 0.6, 0.74, 0),
    hexRingX(6, 0.54, 0.045, 0.96, 1.1, 0.5),
  ]);
  const star = new Shape();
  const lobes = 6;
  for (let i = 0; i < lobes * 8; i++) {
    const a = (i / (lobes * 8)) * TAU;
    const r = 0.5 + 0.14 * Math.cos(a * lobes);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) star.moveTo(x, y);
    else star.lineTo(x, y);
  }
  const bore = new Path();
  bore.absarc(0, 0, 0.24, 0, TAU, true);
  star.holes.push(bore);
  const couplingSpider = extrudeX(star, 0.74, 0.96, 0.015);

  // ---- shaft ------------------------------------------------------------------------
  const shaft = lathe(
    [[0.002, -3.45], [0.24, -3.45], [0.24, -2.55], [0.31, -2.55], [0.31, -1.7], [0.24, -1.7], [0.24, 0.8], [0.002, 0.8]],
    seg,
  );

  // ---- bearing housing ---------------------------------------------------------------
  const housingBody = lathe(
    [[0.42, -1.6], [0.88, -1.6], [0.88, -1.48], [0.64, -1.48], [0.64, 0.05], [0.56, 0.05], [0.56, 0.2], [0.27, 0.2], [0.27, 0.05], [0.42, 0.05]],
    seg,
  );
  const housing = mergeAll([
    housingBody,
    box(-1.25, -0.3, -1.7, -0.5, -0.45, 0.45), // pedestal
    hexRingX(6, 0.76, 0.05, -1.6, -1.66, 0.2),
  ]);
  const sight = new CylinderGeometry(0.11, 0.11, 0.1, 24);
  sight.rotateX(Math.PI / 2);
  sight.translate(-0.55, 0, 0.66);
  const breather = new CylinderGeometry(0.06, 0.06, 0.2, 12);
  breather.translate(-0.9, 0.72, 0);
  const cap = new CylinderGeometry(0.1, 0.1, 0.05, 6);
  cap.translate(-0.9, 0.84, 0);
  const housingFittings = mergeAll([sight, breather, cap]);

  // ---- bearings ----------------------------------------------------------------------
  const bearingRings = mergeAll([
    lathe([[0.4, -1.4], [0.4, -1.1], [0.34, -1.1], [0.34, -1.4]], seg),
    lathe([[0.27, -1.4], [0.27, -1.1], [0.32, -1.1], [0.32, -1.4]], seg),
    lathe([[0.4, -0.6], [0.4, -0.3], [0.34, -0.3], [0.34, -0.6]], seg),
    lathe([[0.27, -0.6], [0.27, -0.3], [0.32, -0.3], [0.32, -0.6]], seg),
  ]);
  const balls: BufferGeometry[] = [];
  for (const cx of [-1.25, -0.45]) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      balls.push(new SphereGeometry(0.052, 10, 8).translate(cx, Math.cos(a) * 0.335, Math.sin(a) * 0.335));
    }
  }
  const bearingBalls = mergeAll(balls);

  // ---- seal chamber cover -----------------------------------------------------------------
  const cover = mergeAll([
    lathe([[0.5, -2.5], [1.52, -2.5], [1.52, -2.2], [0.62, -2.2], [0.62, -1.7], [0.5, -1.7]], seg),
    hexRingX(12, 1.34, 0.085, -2.2, -2.13),
  ]);

  // ---- mechanical seal ----------------------------------------------------------------------
  const sealFaces = lathe([[0.31, -2.38], [0.46, -2.38], [0.46, -2.28], [0.31, -2.28]], seg);
  const sealCarbon = lathe([[0.34, -2.28], [0.47, -2.28], [0.47, -2.18], [0.34, -2.18]], seg);
  const helix: Vector3[] = [];
  const turns = 6;
  for (let i = 0; i <= turns * 14; i++) {
    const t = i / (turns * 14);
    const a = t * turns * TAU;
    helix.push(new Vector3(-2.18 + t * 0.3, Math.cos(a) * 0.4, Math.sin(a) * 0.4));
  }
  const sealSpring = new TubeGeometry(new CatmullRomCurve3(helix), turns * 28, 0.018, 6, false);
  const sealGland = mergeAll([
    lathe([[0.35, -1.74], [0.8, -1.74], [0.8, -1.64], [0.35, -1.64]], seg),
    hexRingX(4, 0.66, 0.06, -1.64, -1.56, 0.4),
  ]);

  // ---- impeller -------------------------------------------------------------------------------
  const impellerBody = mergeAll([
    lathe([[0.24, -3.45], [0.36, -3.45], [0.36, -2.84], [0.97, -2.84], [0.97, -2.74], [0.36, -2.74], [0.36, -2.55], [0.24, -2.55]], seg),
    lathe([[0.58, -3.4], [0.98, -3.4], [0.98, -3.33], [0.62, -3.33]], seg),
  ]);
  const vShape = new Shape();
  const left: P2[] = [];
  const right: P2[] = [];
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const r = 0.4 + 0.55 * t;
    const phi = -1.0 * t;
    const nx = -Math.sin(phi);
    const ny = Math.cos(phi);
    const w = 0.032;
    left.push([r * Math.cos(phi) + nx * w, r * Math.sin(phi) + ny * w]);
    right.push([r * Math.cos(phi) - nx * w, r * Math.sin(phi) - ny * w]);
  }
  [...left, ...right.reverse()].forEach(([x, y], i) => (i === 0 ? vShape.moveTo(x, y) : vShape.lineTo(x, y)));
  const vane = extrudeX(vShape, -3.35, -2.84, 0);
  const impellerNut = mergeAll([hexX(0.33, -3.58, -3.45, 0, 0)]);

  // ---- volute casing ------------------------------------------------------------------------------
  const outer = new Shape(spiralPoints(0));
  outer.holes.push(new Path(spiralPoints(-0.17)));
  const wall = extrudeX(outer, -3.6, -2.5, 0.025);
  const frontShape = new Shape(spiralPoints(0.0));
  const eye = new Path();
  eye.absarc(0, 0, 0.6, 0, TAU, true);
  frontShape.holes.push(eye);
  const front = extrudeX(frontShape, -3.6, -3.46, 0.025);
  const rim = new Shape(spiralPoints(0.14));
  rim.holes.push(new Path(spiralPoints(-0.17)));
  const rimGeo = extrudeX(rim, -2.64, -2.5, 0.02);
  const foot = box(-3.3, -2.7, -1.7, -1.2, -0.6, 0.6);
  const voluteCasting = mergeAll([wall, front, rimGeo, foot]);

  // ---- flanges ---------------------------------------------------------------------------------------
  const suction = lathe(
    [[0.45, -4.5], [0.92, -4.5], [0.92, -4.34], [0.62, -4.34], [0.62, -3.9], [0.78, -3.62], [0.78, -3.6], [0.45, -3.6]],
    seg,
  );
  const suctionBolts = hexRingX(8, 0.76, 0.06, -4.34, -4.27, 0.2);
  const discharge = latheY([[0.3, 1.15], [0.56, 1.15], [0.56, 1.78], [0.8, 1.78], [0.8, 1.95], [0.3, 1.95]], seg).translate(-3.05, 0, 0);
  const db: BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const a = 0.2 + (i / 8) * TAU;
    const h = new CylinderGeometry(0.06, 0.06, 0.07, 6);
    h.translate(-3.05 + Math.cos(a) * 0.68, 1.99, Math.sin(a) * 0.68);
    db.push(h);
  }
  const dischargeBolts = mergeAll(db);

  // ---- casing fasteners ------------------------------------------------------------------------------
  const casingBolts = boltRingX(12, 1.34, 0.05, 0.085, -2.9, -2.2, -2.2, -2.13);

  return {
    baseSteel, baseBolts, mountSteel, mountBolts,
    motorBody, motorEnds, motorBox, motorStub,
    guardShell, couplingHubs, couplingSpider, shaft,
    housing, housingFittings, bearingRings, bearingBalls,
    cover, sealFaces, sealCarbon, sealSpring, sealGland,
    impellerBody, vane, impellerNut, voluteCasting,
    suction, suctionBolts, discharge, dischargeBolts, casingBolts,
  };
}

export function disposeGeometries(g: PumpGeometries) {
  Object.values(g).forEach((x) => (x as BufferGeometry).dispose());
}

