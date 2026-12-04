import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { Quality } from '@/components/three/capability';

/** Soft studio lighting on a dark graphite stage. Reflections are built in code — no HDR download. */
export function PumpLighting({ quality }: { quality: Quality }) {
  const shadows = quality !== 'low';
  const size = quality === 'high' ? 2048 : 1024;
  return (
    <>
      <Environment resolution={256} frames={1} background={false}>
        <Lightformer form="rect" intensity={0.7} color="#0d2c66" position={[0, 0, -14]} scale={[50, 30, 1]} />
        <Lightformer form="rect" intensity={4.2} color="#f4f7ff" position={[0, 9, 3]} rotation-x={Math.PI / 2} scale={[18, 8, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#dbe8ff" position={[-11, 2, 4]} rotation-y={Math.PI / 2} scale={[12, 2.4, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#eaf0f8" position={[11, 0, 5]} rotation-y={-Math.PI / 2} scale={[12, 2.4, 1]} />
        <Lightformer form="ring" intensity={2.6} color="#2f86ff" position={[-4, 4, -10]} scale={10} />
        <Lightformer form="rect" intensity={0.45} color="#ff8c48" position={[6, -6, 3]} rotation-x={-Math.PI / 2} scale={[10, 3, 1]} />
      </Environment>
      <ambientLight intensity={0.1} color="#9db0d8" />
      <directionalLight
        position={[6, 11, 9]}
        intensity={2.2}
        color="#fff3e2"
        castShadow={shadows}
        shadow-mapSize-width={size}
        shadow-mapSize-height={size}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <spotLight position={[-10, 5, -6]} angle={0.8} penumbra={1} intensity={150} color="#4f86ff" />

      {/* floor: soft real shadow on medium/high, one static contact shadow on low */}
      {shadows ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, -2.07, 0]} receiveShadow>
          <planeGeometry args={[60, 40]} />
          <shadowMaterial opacity={0.45} />
        </mesh>
      ) : (
        <ContactShadows position={[0.3, -2.07, 0]} opacity={0.5} scale={20} blur={2.4} far={4} frames={1} />
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, -2.065, 0]}>
        <ringGeometry args={[8.6, 8.65, 128]} />
        <meshBasicMaterial color="#2f86ff" transparent opacity={0.28} />
      </mesh>
    </>
  );
}
