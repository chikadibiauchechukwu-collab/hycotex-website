import { useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import {
  Color,
  DynamicDrawUsage,
  Euler,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from 'three';
import type { Group, Mesh, PerspectiveCamera } from 'three';
import { createGearGeometry, meshedRotation, pitchRadius, TAU } from './gearGeometry';
import type { Quality } from './capability';

export interface RigState {
  /** 0 → 1 entrance progress (driven by GSAP). */
  intro: { p: number };
  /** Page scroll across the hero, 0 → 1. */
  scroll: { v: number };
  /** Smoothed pointer, -1 → 1 on each axis. */
  pointer: { x: number; y: number };
}

interface Props {
  rig: MutableRefObject<RigState>;
  reduced: boolean;
  quality: Quality;
}

// ---------------------------------------------------------------- layout ----
const M = 0.09; // shared tooth module (all meshing gears must match)
const T_A = 40;
const T_B = 20;
const T_C = 28;
const PR_A = pitchRadius(T_A, M);
const PR_B = pitchRadius(T_B, M);
const PR_C = pitchRadius(T_C, M);

const POS_A = new Vector3(0, 0, 0);
const TH_B = (25 * Math.PI) / 180; // direction A → B
const TH_C = (-125 * Math.PI) / 180; // direction A → C
const POS_B = new Vector3(Math.cos(TH_B) * (PR_A + PR_B), Math.sin(TH_B) * (PR_A + PR_B), 0);
const POS_C = new Vector3(Math.cos(TH_C) * (PR_A + PR_C), Math.sin(TH_C) * (PR_A + PR_C), 0);

const ROT_A0 = 0.2;
const ROT_B0 = meshedRotation(TH_B, ROT_A0, T_A, T_B);
const ROT_C0 = meshedRotation(TH_C, ROT_A0, T_A, T_C);

const CRANK_R = 0.5;
const ROD_L = 1.85;
const SPEED = 0.42; // rad/s of the big gear

const PLATE_R = 5.15;

// Entrance: each part flies in from here (relative offset) with a staggered delay.
const INTRO: { from: [number, number, number]; spin: number }[] = [
  { from: [0, 0, -16], spin: 0.6 }, // 0 plate + dial
  { from: [-10, 3, 9], spin: 1.4 }, // 1 gear A
  { from: [11, 7, 7], spin: -1.6 }, // 2 gear B
  { from: [-9, -10, 8], spin: 1.2 }, // 3 gear C
  { from: [5, 15, 4], spin: 0 }, // 4 piston
  { from: [0, 0, -9], spin: -0.8 }, // 5 dial ticks
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

function useMaterials() {
  const mats = useMemo(
    () => ({
      steel: new MeshStandardMaterial({ color: new Color('#c3cbd8'), metalness: 1, roughness: 0.26, envMapIntensity: 1.25 }),
      darkSteel: new MeshStandardMaterial({ color: new Color('#39445c'), metalness: 0.95, roughness: 0.38, envMapIntensity: 1.1 }),
      gold: new MeshStandardMaterial({ color: new Color('#e0b042'), metalness: 1, roughness: 0.2, envMapIntensity: 1.5 }),
      navy: new MeshStandardMaterial({ color: new Color('#0b1a38'), metalness: 0.75, roughness: 0.5, envMapIntensity: 0.9 }),
      black: new MeshStandardMaterial({ color: new Color('#0a0f1c'), metalness: 0.6, roughness: 0.6 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  return mats;
}

function Bolts({ count, radius, size, material, z = 0 }: { count: number; radius: number; size: number; material: MeshStandardMaterial; z?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * TAU;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * radius, Math.sin(a) * radius, z]}
            rotation={[Math.PI / 2, 0, a]}
            material={material}
            castShadow
          >
            <cylinderGeometry args={[size, size, size * 0.9, 6]} />
          </mesh>
        );
      })}
    </>
  );
}

function Shaft({ length, radius, z, material }: { length: number; radius: number; z: number; material: MeshStandardMaterial }) {
  return (
    <mesh position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={material} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, length, 32]} />
    </mesh>
  );
}

export function MechanicalAssembly({ rig, reduced, quality }: Props) {
  const mats = useMaterials();
  const { size, camera } = useThree();

  // ---- geometry (built once, disposed on unmount) ----
  const geos = useMemo(() => {
    const seg = quality === 'low' ? 1 : 2;
    return {
      A: createGearGeometry({ teeth: T_A, module: M, thickness: 0.46, boreRadius: 0.3, bevelSegments: seg, holes: { count: 6, radius: 0.3, at: 1.12 } }),
      B: createGearGeometry({ teeth: T_B, module: M, thickness: 0.46, boreRadius: 0.16, bevelSegments: seg, holes: { count: 4, radius: 0.13, at: 0.55 } }),
      C: createGearGeometry({ teeth: T_C, module: M, thickness: 0.46, boreRadius: 0.22, bevelSegments: seg, holes: { count: 5, radius: 0.2, at: 0.82 } }),
    };
  }, [quality]);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  // ---- refs ----
  const root = useRef<Group>(null);
  const parts = useRef<(Group | null)[]>([]);
  const gearA = useRef<Group>(null);
  const gearB = useRef<Group>(null);
  const gearC = useRef<Group>(null);
  const dial = useRef<Group>(null);
  const rod = useRef<Mesh>(null);
  const slider = useRef<Group>(null);
  const ticks = useRef<InstancedMesh>(null);
  const angle = useRef(0);
  const euler = useMemo(() => new Euler(), []);

  // ---- dial tick marks (instanced) ----
  useEffect(() => {
    const mesh = ticks.current;
    if (!mesh) return;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    const o = new Object3D();
    const n = 96;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const major = i % 8 === 0;
      o.position.set(Math.cos(a) * 4.55, Math.sin(a) * 4.55, 0);
      o.rotation.set(0, 0, a);
      o.scale.set(major ? 0.34 : 0.15, major ? 0.05 : 0.025, 0.04);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, dt) => {
    const { intro, scroll, pointer } = rig.current;
    const p = reduced ? 1 : intro.p;
    const step = Math.min(dt, 0.05);

    // spin: fast during the entrance, a little faster as the visitor scrolls
    if (!reduced) angle.current += step * SPEED * (1 + (1 - p) * 5 + scroll.v * 1.4);
    const t = angle.current;

    const rotA = ROT_A0 + t;
    const rotB = ROT_B0 - (T_A / T_B) * t;
    const rotC = ROT_C0 - (T_A / T_C) * t;
    if (gearA.current) gearA.current.rotation.z = rotA;
    if (gearB.current) gearB.current.rotation.z = rotB;
    if (gearC.current) gearC.current.rotation.z = rotC;
    if (dial.current) dial.current.rotation.z = -t * 0.12;

    // crank-slider: pin rides on gear B, rod pushes the slider up its guide
    const px = POS_B.x + CRANK_R * Math.cos(rotB);
    const py = POS_B.y + CRANK_R * Math.sin(rotB);
    const dx = POS_B.x - px;
    const sy = py + Math.sqrt(Math.max(ROD_L * ROD_L - dx * dx, 0.0001));
    if (slider.current) slider.current.position.set(POS_B.x, sy, 0.54);
    if (rod.current) {
      const ang = Math.atan2(sy - py, POS_B.x - px);
      rod.current.position.set((px + POS_B.x) / 2, (py + sy) / 2, 0.54);
      rod.current.rotation.z = ang;
      rod.current.scale.x = Math.hypot(POS_B.x - px, sy - py);
    }

    // staggered entrance
    INTRO.forEach((cfg, i) => {
      const g = parts.current[i];
      if (!g) return;
      const l = easeOut(clamp01((p - i * 0.07) / 0.58));
      const k = 1 - l;
      g.position.set(cfg.from[0] * k, cfg.from[1] * k, cfg.from[2] * k);
      g.scale.setScalar(0.35 + 0.65 * l);
      g.rotation.set(k * cfg.spin * 0.5, k * cfg.spin * 0.4, 0);
    });

    // whole-assembly motion: pointer tilt + scroll turn, damped
    const r = root.current;
    if (r) {
      // size of the view at the FINAL camera distance (16), so the model fits once the dolly-in ends
      const visH = 2 * 16 * Math.tan(((camera as PerspectiveCamera).fov * Math.PI) / 360);
      const visW = visH * (size.width / Math.max(1, size.height));
      const fit = Math.min(visW, visH) / 11.8;
      r.scale.setScalar(fit);
      const k = 1 - Math.exp(-step * 4);
      const tx = pointer.y * 0.2 + scroll.v * 0.32;
      const ty = pointer.x * 0.32 - scroll.v * 0.55;
      euler.set(r.rotation.x + (tx - r.rotation.x) * k, r.rotation.y + (ty - r.rotation.y) * k, 0);
      r.rotation.copy(euler);
    }
  });

  const m = mats;
  return (
    <group ref={root}>
      {/* 0 — mounting plate (receives shadows) */}
      <group ref={(g) => (parts.current[0] = g)}>
        <mesh position={[0, 0, -0.62]} rotation={[Math.PI / 2, 0, 0]} material={m.navy} receiveShadow castShadow>
          <cylinderGeometry args={[PLATE_R, PLATE_R, 0.3, 96]} />
        </mesh>
        {/* polished gold bezel around the plate */}
        <mesh position={[0, 0, -0.46]} material={m.gold} castShadow>
          <torusGeometry args={[PLATE_R, 0.07, 16, 128]} />
        </mesh>
        <Bolts count={10} radius={PLATE_R - 0.2} size={0.12} material={m.gold} z={-0.42} />
        {/* bearing seats behind each gear */}
        {[POS_A, POS_B, POS_C].map((p, i) => (
          <mesh key={i} position={[p.x, p.y, -0.42]} rotation={[Math.PI / 2, 0, 0]} material={m.darkSteel} castShadow receiveShadow>
            <cylinderGeometry args={[i === 0 ? 0.6 : 0.42, i === 0 ? 0.6 : 0.42, 0.2, 40]} />
          </mesh>
        ))}
        {/* vertical guide rails for the piston */}
        {[-0.24, 0.24].map((o) => (
          <mesh key={o} position={[POS_B.x + o, 3.2, 0.35]} material={m.steel} castShadow receiveShadow>
            <boxGeometry args={[0.07, 1.8, 0.3]} />
          </mesh>
        ))}
        <mesh position={[POS_B.x, 4.15, 0.35]} material={m.gold} castShadow>
          <boxGeometry args={[0.62, 0.16, 0.34]} />
        </mesh>
      </group>

      {/* 5 — rotating dial ticks */}
      <group ref={(g) => (parts.current[5] = g)} position={[0, 0, 0]}>
        <group ref={dial} position={[0, 0, -0.4]}>
          <instancedMesh ref={ticks} args={[undefined, undefined, 96]} material={m.gold} frustumCulled={false}>
            <boxGeometry args={[1, 1, 1]} />
          </instancedMesh>
        </group>
      </group>

      {/* 1 — large steel gear with gold hub */}
      <group ref={(g) => (parts.current[1] = g)} position={POS_A}>
        <group ref={gearA}>
          <mesh geometry={geos.A} material={m.steel} castShadow receiveShadow />
          <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]} material={m.gold} castShadow>
            <cylinderGeometry args={[0.52, 0.52, 0.2, 48]} />
          </mesh>
          <Bolts count={6} radius={0.36} size={0.065} material={m.darkSteel} z={0.42} />
          <mesh position={[0, 0, 0.27]} material={m.gold}>
            <torusGeometry args={[1.58, 0.025, 12, 96]} />
          </mesh>
        </group>
        <Shaft length={1.6} radius={0.17} z={0.3} material={m.darkSteel} />
      </group>

      {/* 2 — gold gear with crank pin */}
      <group ref={(g) => (parts.current[2] = g)} position={POS_B}>
        <group ref={gearB}>
          <mesh geometry={geos.B} material={m.gold} castShadow receiveShadow />
          <mesh position={[CRANK_R, 0, 0.38]} rotation={[Math.PI / 2, 0, 0]} material={m.steel} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.4, 24]} />
          </mesh>
          <mesh position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]} material={m.darkSteel} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.16, 32]} />
          </mesh>
        </group>
      </group>

      {/* 3 — dark steel gear with gold ring inlay */}
      <group ref={(g) => (parts.current[3] = g)} position={POS_C}>
        <group ref={gearC}>
          <mesh geometry={geos.C} material={m.darkSteel} castShadow receiveShadow />
          <mesh position={[0, 0, 0.27]} material={m.gold}>
            <torusGeometry args={[1.0, 0.035, 12, 80]} />
          </mesh>
          <mesh position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]} material={m.gold} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.14, 40]} />
          </mesh>
        </group>
      </group>

      {/* 4 — connecting rod + piston block (positions driven each frame) */}
      <group ref={(g) => (parts.current[4] = g)}>
        <mesh ref={rod} material={m.steel} castShadow>
          <boxGeometry args={[1, 0.13, 0.08]} />
        </mesh>
        <group ref={slider}>
          <mesh material={m.gold} castShadow>
            <boxGeometry args={[0.38, 0.5, 0.2]} />
          </mesh>
          <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={m.steel}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 20]} />
          </mesh>
        </group>
      </group>

      {quality === 'high' && !reduced && (
        <Sparkles count={46} scale={[9, 9, 4]} size={2.2} speed={0.25} opacity={0.55} color="#e8c46a" position={[0, 0, 1.2]} />
      )}
    </group>
  );
}
