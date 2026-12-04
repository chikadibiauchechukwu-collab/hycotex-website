import { useEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  Color,
  DoubleSide,
  LinearFilter,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
} from 'three';

export type PumpMaterials = ReturnType<typeof createPumpMaterials>;

/** Fine streaks across U so lathe surfaces read as brushed along the shaft axis. */
function brushedTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 4;
  const ctx = c.getContext('2d')!;
  for (let x = 0; x < c.width; x++) {
    const v = 150 + Math.random() * 90;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 1, c.height);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(6, 1);
  t.magFilter = LinearFilter;
  return t;
}

function createPumpMaterials() {
  const brush = brushedTexture();
  const std = (color: string, metalness: number, roughness: number, envMapIntensity = 1) =>
    new MeshStandardMaterial({ color: new Color(color), metalness, roughness, envMapIntensity, side: DoubleSide });
  return {
    brush,
    // brushed stainless / aluminium — flanges, shaft, fasteners
    steel: Object.assign(std('#cfd6df', 1, 0.3, 1.35), { roughnessMap: brush }),
    // darker machined steel
    darkSteel: std('#59636f', 0.95, 0.38, 1.15),
    // electric-blue metallic paint — volute casing, seal cover, bearing housing
    cast: new MeshPhysicalMaterial({
      color: new Color('#0A4FC4'),
      metalness: 0.55,
      roughness: 0.3,
      clearcoat: 0.85,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.25,
      side: DoubleSide,
    }),
    // heavy base frame
    baseSteel: std('#1b2129', 0.8, 0.5, 0.95),
    // graphite industrial motor paint with clear-coat
    navy: new MeshPhysicalMaterial({
      color: new Color('#1E2A38'),
      metalness: 0.45,
      roughness: 0.36,
      clearcoat: 0.7,
      clearcoatRoughness: 0.24,
      envMapIntensity: 1.1,
      side: DoubleSide,
    }),
    // safety orange coupling guard
    orange: std('#FF791F', 0.2, 0.4, 1),
    rubber: std('#14171b', 0.05, 0.85, 0.5),
    carbon: std('#0e1013', 0.3, 0.35, 0.8),
    glass: std('#223a63', 0.1, 0.1, 1.2),
  };
}

/** One palette per canvas. Parts clone what they need so highlight/ghost stay per-part. */
export function usePumpMaterials(): PumpMaterials {
  const mats = useMemo(createPumpMaterials, []);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    // StrictMode runs effect → cleanup → effect on mount. Cancel the pending
    // disposal on re-mount so the memoised materials are never used after
    // being disposed; on a real unmount the timer fires and frees them.
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    return () => {
      timer.current = window.setTimeout(() => {
        Object.values(mats).forEach((m) => (m as { dispose: () => void }).dispose());
        timer.current = null;
      }, 120);
    };
  }, [mats]);

  return mats;
}
