import { Suspense, useEffect, useRef } from 'react';
import type { ElementRef, MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3 } from 'three';
import gsap from 'gsap';
import { PumpLighting } from './PumpLighting';
import { PumpModel } from './PumpModel';
import { PART_BY_ID, STORY } from './pumpData';
import type { PartId } from './pumpData';
import { sampleStory } from './storyMath';
import type { PumpApi, PumpRig } from './rig';
import type { Quality } from '@/components/three/capability';

export type SceneMode = 'hero' | 'story';

export interface PumpSceneProps {
  mode: SceneMode;
  quality: Quality;
  reduced: boolean;
  active: boolean;
  rig: MutableRefObject<PumpRig>;
  apiRef?: MutableRefObject<PumpApi | null>;
  /** hero: wheel/pinch zoom + touch-action none (visitor chose to explore) */
  interactive?: boolean;
  idleRotate?: boolean;
  labels?: boolean;
  onReady: () => void;
  onSelect?: (id: PartId | null) => void;
  onInteract?: () => void;
  onStep?: (step: number) => void;
}

const DPR: Record<Quality, [number, number]> = { high: [1, 2], medium: [1, 1.5], low: [1, 1] };
const HOME_POS: [number, number, number] = [7.5, 3.4, 13];
const HOME_TGT: [number, number, number] = [0.3, 0, 0];
/** the exploded assembly grows mostly towards the motor (+X), so it needs its own centre */
const EXPLODE_TGT: [number, number, number] = [2.2, 0, 0];

function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

/** Advances shaft rotation (skipped under reduced motion, where the loop is on-demand anyway). */
function SpinDriver({ rig, reduced }: { rig: MutableRefObject<PumpRig>; reduced: boolean }) {
  useFrame((_, dt) => {
    if (!reduced) rig.current.spin += Math.min(dt, 0.05) * (0.8 + rig.current.explode * 0.6);
  });
  return null;
}

/** Hero: drag-to-orbit with sensible limits, plus the imperative API used by the UI buttons. */
function HeroControls({ rig, apiRef, interactive, idleRotate, reduced, onInteract }: Pick<PumpSceneProps, 'rig' | 'apiRef' | 'interactive' | 'idleRotate' | 'reduced' | 'onInteract'>) {
  const { camera, gl, invalidate, size } = useThree();
  const controls = useRef<ElementRef<typeof OrbitControls>>(null);

  /**
   * The camera has a fixed vertical FOV, so a narrow canvas sees far less
   * horizontally. Pull the camera back on tall/narrow viewports so the whole
   * exploded machine stays in frame on phones.
   */
  const fitRef = useRef(1);
  const aspect = size.width / Math.max(1, size.height);
  fitRef.current = Math.max(1, Math.min(1.8, 1.6 / Math.max(0.85, aspect)));

  const homePosition = (exploded = false) => {
    // a fully exploded assembly is much wider and shifts towards the motor
    const tgt = exploded ? EXPLODE_TGT : HOME_TGT;
    const f = fitRef.current * (exploded ? 1.7 : 1);
    return new Vector3(
      tgt[0] + (HOME_POS[0] - HOME_TGT[0]) * f,
      tgt[1] + (HOME_POS[1] - HOME_TGT[1]) * f,
      tgt[2] + (HOME_POS[2] - HOME_TGT[2]) * f,
    );
  };

  // vertical page scroll must keep working over the canvas until the visitor opts in to exploring
  useEffect(() => {
    gl.domElement.style.touchAction = interactive ? 'none' : 'pan-y';
  }, [gl, interactive]);

  // cinematic entrance: dolly in while the machine assembles
  useEffect(() => {
    if (reduced) return;
    const home = homePosition();
    camera.position.set(
      HOME_TGT[0] + (home.x - HOME_TGT[0]) * 1.35,
      home.y + 1.5,
      HOME_TGT[2] + (home.z - HOME_TGT[2]) * 1.35,
    );
    rig.current.explode = 0.55;
    const t1 = gsap.to(camera.position, { x: home.x, y: home.y, z: home.z, duration: 2.6, ease: 'power3.out', onUpdate: () => controls.current?.update() });
    const t2 = gsap.to(rig.current, { explode: 0, duration: 2.4, delay: 0.2, ease: 'power3.inOut' });
    return () => {
      t1.kill();
      t2.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, rig, reduced]);

  useEffect(() => {
    if (!apiRef) return;
    const tweenTo = (pos: Vector3, tgt: Vector3, dur = 0.9) => {
      const c = controls.current;
      if (!c) return;
      if (reduced) {
        camera.position.copy(pos);
        c.target.copy(tgt);
        c.update();
        invalidate();
        return;
      }
      gsap.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: dur, ease: 'power3.inOut', onUpdate: () => c.update() });
      gsap.to(c.target, { x: tgt.x, y: tgt.y, z: tgt.z, duration: dur, ease: 'power3.inOut', onUpdate: () => c.update() });
    };
    apiRef.current = {
      invalidate,
      resetView: () => tweenTo(homePosition(), new Vector3(...HOME_TGT), 1.0),
      explodeView: () => tweenTo(homePosition(true), new Vector3(...EXPLODE_TGT), 1.2),
      zoom: (factor) => {
        const c = controls.current;
        if (!c) return;
        const dir = camera.position.clone().sub(c.target);
        const d = Math.min(c.maxDistance, Math.max(c.minDistance, dir.length() * factor));
        tweenTo(c.target.clone().add(dir.setLength(d)), c.target.clone(), 0.45);
      },
      focus: (id) => {
        const c = controls.current;
        if (!c) return;
        const def = PART_BY_ID[id];
        const e = rig.current.explode;
        const tgt = new Vector3(def.anchor[0] + def.explode[0] * e, def.anchor[1] * 0.4 + def.explode[1] * e, def.anchor[2] * 0.4 + def.explode[2] * e);
        const dir = camera.position.clone().sub(c.target).normalize();
        tweenTo(tgt.clone().add(dir.multiplyScalar((def.focusDistance ?? 9) * fitRef.current)), tgt, 0.9);
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, camera, invalidate, reduced, rig]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={HOME_TGT}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      zoomSpeed={0.7}
      minDistance={6}
      maxDistance={34}
      minPolarAngle={0.3}
      maxPolarAngle={Math.PI * 0.52}
      enableZoom={!!interactive}
      autoRotate={!!idleRotate && !reduced}
      autoRotateSpeed={0.55}
      onStart={onInteract}
    />
  );
}

/** Story: scroll progress drives camera, exploded amount, highlights and x-ray ghosting. */
function StoryRig({ rig, onStep, reduced }: Pick<PumpSceneProps, 'rig' | 'onStep' | 'reduced'>) {
  const { camera, size } = useThree();
  const cur = useRef(0);
  const key = useRef(-1);
  const step = useRef(-1);

  // The story camera positions are composed for a wide desktop canvas. On a
  // portrait phone the same distance crops the machine to a single component,
  // so pull back proportionally to the canvas aspect.
  const fitRef = useRef(1);
  const aspect = size.width / Math.max(1, size.height);
  fitRef.current = Math.max(1, Math.min(3.3, 1.7 / Math.max(0.5, aspect)));
  const tmp = useRef({ target: new Vector3(), offset: new Vector3(), parallaxX: 0, parallaxY: 0 });

  useFrame((state, dt) => {
    const r = rig.current;
    const clampedDt = Math.min(dt, 0.05);
    const k = reduced ? 1 : 1 - Math.exp(-clampedDt * 5.5);
    cur.current += (r.progress - cur.current) * k;
    const s = sampleStory(cur.current);
    r.explode = s.explode;
    if (s.keyIndex !== key.current) {
      key.current = s.keyIndex;
      r.highlight = new Set(s.highlight);
      r.ghost = new Set(s.ghost);
    }
    const pk = reduced ? 0 : 1 - Math.exp(-clampedDt * 3.5);
    tmp.current.parallaxX += (state.pointer.x * 0.45 - tmp.current.parallaxX) * pk;
    tmp.current.parallaxY += (state.pointer.y * 0.25 - tmp.current.parallaxY) * pk;

    const target = tmp.current.target.set(s.tgt[0], s.tgt[1], s.tgt[2]);
    const offset = tmp.current.offset
      .set(s.cam[0], s.cam[1], s.cam[2])
      .sub(target)
      .multiplyScalar(fitRef.current);
    offset.x += tmp.current.parallaxX;
    offset.y += tmp.current.parallaxY;
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    if (s.step !== step.current) {
      step.current = s.step;
      onStep?.(s.step);
    }
  });
  return null;
}

export default function PumpScene(props: PumpSceneProps) {
  const { mode, quality, reduced, active, rig, apiRef, interactive, idleRotate, labels, onReady, onSelect, onInteract, onStep } = props;
  const frameloop = reduced ? 'demand' : active ? 'always' : 'never';
  const first = mode === 'story' ? STORY[0] : null;
  return (
    <Canvas
      frameloop={frameloop}
      shadows={quality !== 'low'}
      dpr={DPR[quality]}
      camera={{ position: first ? first.cam : HOME_POS, fov: 32, near: 0.5, far: 120 }}
      gl={{ antialias: quality !== 'low', alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.1;
        gl.setClearColor(0x000000, 0);
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <Suspense fallback={null}>
        <PumpLighting quality={quality} />
        <PumpModel rig={rig} quality={quality} labels={labels} onSelect={onSelect} />
        <SpinDriver rig={rig} reduced={reduced} />
        {mode === 'hero' ? (
          <HeroControls rig={rig} apiRef={apiRef} interactive={interactive} idleRotate={idleRotate} reduced={reduced} onInteract={onInteract} />
        ) : (
          <StoryRig rig={rig} onStep={onStep} reduced={reduced} />
        )}
        <FirstFrame onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
