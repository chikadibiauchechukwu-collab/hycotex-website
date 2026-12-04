import { useLayoutEffect, useRef } from 'react';
import type { MutableRefObject, ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Color } from 'three';
import type { Group, Material, Mesh, MeshStandardMaterial } from 'three';
import { PART_BY_ID, PART_ORDER_MAX } from './pumpData';
import type { PartId } from './pumpData';
import type { PumpRig } from './rig';

const ORANGE = new Color('#ff7a2b');
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const STAGGER = 0.03;

interface Props {
  id: PartId;
  rig: MutableRefObject<PumpRig>;
  /** 1 = turns with the shaft; 0 = static */
  spin?: number;
  /** show an elegant label while highlighted (story mode) */
  showLabel?: boolean;
  children: ReactNode;
}

/**
 * One selectable, explodable component. Owns: exploded offset, orange highlight,
 * ghosting (x-ray transparency) and optional shaft rotation. All driven from the rig
 * inside the render loop — no React state, no re-renders.
 */
export function PumpPart({ id, rig, spin = 0, showLabel = false, children }: Props) {
  const def = PART_BY_ID[id];
  const group = useRef<Group>(null);
  const spinner = useRef<Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const mats = useRef<MeshStandardMaterial[]>([]);
  const hl = useRef(0);
  const gh = useRef(0);
  const last = useRef({ hl: -1, gh: -1 });

  // give this part its own material instances, and tag meshes so clicks can be resolved to a part
  useLayoutEffect(() => {
    const g = group.current;
    if (!g) return;
    const clones = new Map<Material, MeshStandardMaterial>();
    g.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.userData.partId = id;
      const src = mesh.material as MeshStandardMaterial;
      let m = clones.get(src);
      if (!m) {
        m = src.clone();
        m.emissive = new Color('#000000');
        clones.set(src, m);
      }
      mesh.material = m;
    });
    mats.current = [...clones.values()];
    return () => mats.current.forEach((m) => m.dispose());
  }, [id]);

  useFrame((_, dt) => {
    const r = rig.current;
    const g = group.current;
    if (!g) return;
    const k = r.instant ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 9);

    // staggered exploded offset
    const d = def.order * STAGGER;
    const local = ease(clamp01((r.explode - d) / (1 - Math.min(0.9, PART_ORDER_MAX * STAGGER))));
    g.position.set(def.explode[0] * local, def.explode[1] * local, def.explode[2] * local);

    if (spinner.current && spin) spinner.current.rotation.x = r.spin * spin;

    // highlight / ghost targets
    const hT = r.selected === id || r.highlight.has(id) ? 1 : r.hover === id ? 0.4 : 0;
    const encl = r.selected && PART_BY_ID[r.selected].enclosedBy?.includes(id);
    const gT = r.ghost.has(id) || encl ? 1 : 0;
    hl.current += (hT - hl.current) * k;
    gh.current += (gT - gh.current) * k;
    r.ghostValue[id] = gh.current;

    if (Math.abs(hl.current - last.current.hl) > 0.004 || Math.abs(gh.current - last.current.gh) > 0.004) {
      last.current = { hl: hl.current, gh: gh.current };
      const ghosting = gh.current > 0.01;
      for (const m of mats.current) {
        m.emissive.copy(ORANGE);
        m.emissiveIntensity = 0.55 * hl.current;
        const wasTransparent = m.transparent;
        m.transparent = ghosting;
        m.opacity = 1 - 0.82 * gh.current;
        m.depthWrite = !ghosting || gh.current < 0.5;
        if (wasTransparent !== ghosting) m.needsUpdate = true;
      }
    }

    if (label.current) label.current.style.opacity = String(hl.current > 0.5 && r.highlight.has(id) ? 1 : 0);
  });

  return (
    <group ref={group}>
      <group ref={spinner}>{children}</group>
      {showLabel && (
        <Html position={def.anchor} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div
            ref={label}
            className="whitespace-nowrap rounded-sm border border-white/15 bg-graphite-950/80 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-white opacity-0 backdrop-blur transition-opacity duration-300"
          >
            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-teal-500 align-middle" />
            {def.name}
          </div>
        </Html>
      )}
    </group>
  );
}
