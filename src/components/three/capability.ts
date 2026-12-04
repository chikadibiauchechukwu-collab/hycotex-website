export type Quality = 'high' | 'medium' | 'low';

let webglCache: boolean | null = null;

/** True if a WebGL context can actually be created (cached). */
export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    webglCache = !!gl;
    // release the probe context immediately
    (gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** Rough device tier used to choose pixel ratio, shadows and particle effects. */
export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth < 640;
  if (mem <= 2 || cores <= 2 || (coarse && narrow && cores <= 4)) return 'low';
  if (coarse || narrow || cores <= 4 || mem <= 4) return 'medium';
  return 'high';
}
