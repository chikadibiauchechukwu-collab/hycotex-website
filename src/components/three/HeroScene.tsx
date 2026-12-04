import { Suspense, useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { MechanicalAssembly } from './MechanicalAssembly';
import type { RigState } from './MechanicalAssembly';
import { SceneLighting } from './SceneLighting';
import type { Quality } from './capability';

interface Props {
  quality: Quality;
  reduced: boolean;
  /** false pauses the render loop (off-screen / hidden tab) */
  active: boolean;
  /** called after the first frame has actually been drawn */
  onReady: () => void;
}

const DPR: Record<Quality, [number, number]> = { high: [1, 2], medium: [1, 1.5], low: [1, 1] };

/** Fires onReady once, from inside the render loop, after the first real frame. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

/** Camera dolly-in, pointer parallax and scroll drift. */
function CameraRig({ rig, reduced }: { rig: MutableRefObject<RigState>; reduced: boolean }) {
  const { camera } = useThree();
  useFrame((_, dt) => {
    const { intro, scroll, pointer } = rig.current;
    const p = reduced ? 1 : intro.p;
    const dolly = 1 - Math.pow(1 - Math.min(1, p), 3);
    const targetZ = 24 - 8 * dolly; // 24 → 16
    const targetX = pointer.x * 0.7;
    const targetY = 0.8 + pointer.y * 0.5 - scroll.v * 1.2;
    const k = reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 3);
    camera.position.x += (targetX - camera.position.x) * k;
    camera.position.y += (targetY - camera.position.y) * k;
    camera.position.z += (targetZ - camera.position.z) * (reduced ? 1 : Math.min(1, k * 1.4));
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ quality, reduced, active, onReady }: Props) {
  const rig = useRef<RigState>({ intro: { p: reduced ? 1 : 0 }, scroll: { v: 0 }, pointer: { x: 0, y: 0 } });
  const wrapRef = useRef<HTMLDivElement>(null);

  // GSAP entrance sequence (skipped under reduced motion)
  useEffect(() => {
    if (reduced) {
      rig.current.intro.p = 1;
      return;
    }
    const tween = gsap.to(rig.current.intro, { p: 1, duration: 3.4, delay: 0.25, ease: 'power2.inOut' });
    return () => {
      tween.kill();
    };
  }, [reduced]);

  // pointer + scroll inputs (passive, no React state → no re-renders)
  useEffect(() => {
    if (reduced) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const onMove = (e: PointerEvent) => {
      rig.current.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      rig.current.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onScroll = () => {
      const h = wrapRef.current?.parentElement?.getBoundingClientRect().height ?? window.innerHeight;
      rig.current.scroll.v = Math.min(1, Math.max(0, window.scrollY / (h * 1.2)));
    };
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduced]);

  const frameloop = useMemo(() => (reduced ? 'demand' : active ? 'always' : 'never'), [reduced, active]);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <Canvas
        frameloop={frameloop}
        shadows={quality !== 'low'}
        dpr={DPR[quality]}
        camera={{ position: [0, 0.8, 24], fov: 30, near: 0.5, far: 90 }}
        gl={{ antialias: quality !== 'low', alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.15;
          gl.setClearColor(0x000000, 0);
        }}
        style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}
        aria-hidden="true"
      >
        <Suspense fallback={null}>
          <SceneLighting quality={quality} />
          <MechanicalAssembly rig={rig} reduced={reduced} quality={quality} />
          <CameraRig rig={rig} reduced={reduced} />
          <FirstFrame onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
