import { memo, useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { PumpPart } from './PumpPart';
import { IMPELLER_VANES, buildPumpGeometries, disposeGeometries } from './pumpGeometry';
import { usePumpMaterials } from './usePumpMaterials';
import type { PartId } from './pumpData';
import type { PumpRig } from './rig';
import type { Quality } from '@/components/three/capability';

interface Props {
  rig: MutableRefObject<PumpRig>;
  quality: Quality;
  labels?: boolean;
  onSelect?: (id: PartId | null) => void;
}

/** Walk up from a hit object to the part id PumpPart tagged on its meshes. */
function partOf(obj: { userData?: { partId?: PartId } }): PartId | null {
  return obj.userData?.partId ?? null;
}

function PumpModelImpl({ rig, quality, labels = false, onSelect }: Props) {
  const geo = useMemo(() => buildPumpGeometries(quality), [quality]);
  const disposeTimer = useRef<number | null>(null);
  useEffect(() => {
    // Deferred for the same StrictMode reason as usePumpMaterials.
    if (disposeTimer.current !== null) {
      window.clearTimeout(disposeTimer.current);
      disposeTimer.current = null;
    }
    return () => {
      disposeTimer.current = window.setTimeout(() => {
        disposeGeometries(geo);
        disposeTimer.current = null;
      }, 120);
    };
  }, [geo]);
  const m = usePumpMaterials();
  const shadow = quality !== 'low';
  const invalidate = useThree((s) => s.invalidate);

  /** First hit that is not currently ghosted (so you can click "through" an x-rayed casing). */
  const pick = (e: ThreeEvent<MouseEvent | PointerEvent>): PartId | null => {
    for (const hit of e.intersections) {
      const id = partOf(hit.object);
      if (id && (rig.current.ghostValue[id] ?? 0) < 0.5) return id;
    }
    return null;
  };

  return (
    <group
      onPointerMove={(e) => {
        const id = pick(e);
        if (rig.current.hover !== id) {
          rig.current.hover = id;
          document.body.style.cursor = id ? 'pointer' : '';
          invalidate();
        }
      }}
      onPointerOut={() => {
        rig.current.hover = null;
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        if (e.delta > 6) return; // that was a drag, not a click
        const id = pick(e);
        if (!id) return;
        e.stopPropagation();
        rig.current.selected = id;
        onSelect?.(id);
        invalidate();
      }}
    >
      {/* mounting base & fasteners */}
      <PumpPart id="base" rig={rig} showLabel={labels}>
        <mesh geometry={geo.baseSteel} material={m.baseSteel} castShadow={shadow} receiveShadow={shadow} />
        <mesh geometry={geo.baseBolts} material={m.darkSteel} castShadow={shadow} />
      </PumpPart>

      <PumpPart id="motorMount" rig={rig} showLabel={labels}>
        <mesh geometry={geo.mountSteel} material={m.baseSteel} castShadow={shadow} receiveShadow={shadow} />
        <mesh geometry={geo.mountBolts} material={m.darkSteel} castShadow={shadow} />
      </PumpPart>

      {/* electric motor */}
      <PumpPart id="motor" rig={rig} showLabel={labels}>
        <mesh geometry={geo.motorBody} material={m.navy} castShadow={shadow} receiveShadow={shadow} />
        <mesh geometry={geo.motorEnds} material={m.navy} castShadow={shadow} receiveShadow={shadow} />
        <mesh geometry={geo.motorBox} material={m.baseSteel} castShadow={shadow} />
        <group>
          <mesh geometry={geo.motorStub} material={m.steel} castShadow={shadow} />
        </group>
      </PumpPart>

      {/* coupling guard (safety orange) */}
      <PumpPart id="couplingGuard" rig={rig} showLabel={labels}>
        <mesh geometry={geo.guardShell} material={m.orange} castShadow={shadow} receiveShadow={shadow} />
      </PumpPart>

      {/* coupling spins with the shaft */}
      <PumpPart id="coupling" rig={rig} spin={1} showLabel={labels}>
        <mesh geometry={geo.couplingHubs} material={m.steel} castShadow={shadow} />
        <mesh geometry={geo.couplingSpider} material={m.rubber} castShadow={shadow} />
      </PumpPart>

      {/* pump shaft spins */}
      <PumpPart id="shaft" rig={rig} spin={1} showLabel={labels}>
        <mesh geometry={geo.shaft} material={m.steel} castShadow={shadow} receiveShadow={shadow} />
      </PumpPart>

      {/* bearing housing + bearings */}
      <PumpPart id="bearingHousing" rig={rig} showLabel={labels}>
        <mesh geometry={geo.housing} material={m.cast} castShadow={shadow} receiveShadow={shadow} />
        <mesh geometry={geo.housingFittings} material={m.steel} castShadow={shadow} />
      </PumpPart>
      <PumpPart id="bearings" rig={rig} spin={0.5} showLabel={labels}>
        <mesh geometry={geo.bearingRings} material={m.steel} castShadow={shadow} />
        <mesh geometry={geo.bearingBalls} material={m.darkSteel} castShadow={shadow} />
      </PumpPart>

      {/* seal chamber, seal */}
      <PumpPart id="sealChamber" rig={rig} showLabel={labels}>
        <mesh geometry={geo.cover} material={m.cast} castShadow={shadow} receiveShadow={shadow} />
      </PumpPart>
      <PumpPart id="mechanicalSeal" rig={rig} spin={1} showLabel={labels}>
        <mesh geometry={geo.sealFaces} material={m.steel} castShadow={shadow} />
        <mesh geometry={geo.sealCarbon} material={m.carbon} castShadow={shadow} />
        <mesh geometry={geo.sealSpring} material={m.darkSteel} castShadow={shadow} />
        <mesh geometry={geo.sealGland} material={m.steel} castShadow={shadow} />
      </PumpPart>

      {/* impeller spins */}
      <PumpPart id="impeller" rig={rig} spin={1} showLabel={labels}>
        <mesh geometry={geo.impellerBody} material={m.steel} castShadow={shadow} receiveShadow={shadow} />
        {Array.from({ length: IMPELLER_VANES }, (_, i) => (
          <mesh key={i} geometry={geo.vane} material={m.darkSteel} rotation={[(i / IMPELLER_VANES) * Math.PI * 2, 0, 0]} castShadow={shadow} />
        ))}
        <mesh geometry={geo.impellerNut} material={m.darkSteel} castShadow={shadow} />
      </PumpPart>

      {/* volute + flanges */}
      <PumpPart id="volute" rig={rig} showLabel={labels}>
        <mesh geometry={geo.voluteCasting} material={m.cast} castShadow={shadow} receiveShadow={shadow} />
      </PumpPart>
      <PumpPart id="suctionFlange" rig={rig} showLabel={labels}>
        <mesh geometry={geo.suction} material={m.cast} castShadow={shadow} receiveShadow={shadow} />
        <mesh geometry={geo.suctionBolts} material={m.steel} castShadow={shadow} />
      </PumpPart>
      <PumpPart id="dischargeFlange" rig={rig} showLabel={labels}>
        <mesh geometry={geo.discharge} material={m.cast} castShadow={shadow} receiveShadow={shadow} />
        <mesh geometry={geo.dischargeBolts} material={m.steel} castShadow={shadow} />
      </PumpPart>

      <PumpPart id="fasteners" rig={rig} showLabel={labels}>
        <mesh geometry={geo.casingBolts} material={m.steel} castShadow={shadow} />
      </PumpPart>
    </group>
  );
}

/** Memoised: selection/hover/explode all flow through the rig, so this never re-renders. */
export const PumpModel = memo(PumpModelImpl);
