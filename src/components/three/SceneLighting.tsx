import { Environment, Lightformer } from '@react-three/drei';
import type { Quality } from './capability';

/**
 * Cinematic studio lighting.
 *  - A procedurally built environment (Lightformers) provides the reflections that
 *    make metal look like metal. It needs NO network download (no HDR file).
 *  - Key, rim and gold kicker lights shape the form; shadows are skipped on 'low'.
 */
export function SceneLighting({ quality }: { quality: Quality }) {
  const shadows = quality !== 'low';
  const mapSize = quality === 'high' ? 2048 : 1024;
  return (
    <>
      <Environment resolution={256} frames={1} background={false}>
        {/* deep navy wash so metals never reflect pure black */}
        <Lightformer form="rect" intensity={0.7} color="#1b2f66" position={[0, 0, -12]} scale={[40, 30, 1]} />
        {/* overhead softbox */}
        <Lightformer form="rect" intensity={4.5} color="#fff6e3" position={[0, 8, 2]} rotation-x={Math.PI / 2} scale={[14, 6, 1]} />
        {/* long strip lights for crisp edge highlights on gear teeth */}
        <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[-9, 1, 3]} rotation-y={Math.PI / 2} scale={[10, 2.2, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#ffd98a" position={[9, -1, 3]} rotation-y={-Math.PI / 2} scale={[10, 2.2, 1]} />
        {/* cool back rim */}
        <Lightformer form="ring" intensity={2.2} color="#6f93ff" position={[0, 2, -8]} scale={9} />
        {/* warm floor bounce */}
        <Lightformer form="rect" intensity={1.4} color="#e0b04a" position={[0, -8, 1]} rotation-x={-Math.PI / 2} scale={[16, 6, 1]} />
      </Environment>

      <ambientLight intensity={0.12} color="#8fa6d8" />
      <directionalLight
        position={[5, 8, 9]}
        intensity={2.1}
        color="#fff1d6"
        castShadow={shadows}
        shadow-mapSize-width={mapSize}
        shadow-mapSize-height={mapSize}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <spotLight position={[-8, 4, -4]} angle={0.7} penumbra={1} intensity={90} color="#5d86ff" />
      <pointLight position={[-4, -5, 5]} intensity={26} color="#e8b64a" distance={22} decay={2} />
    </>
  );
}
