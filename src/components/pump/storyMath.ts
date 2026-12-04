import { STORY } from './pumpData';
import type { PartId, Vec3 } from './pumpData';

const sm = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export interface StorySample {
  explode: number;
  cam: Vec3;
  tgt: Vec3;
  step: number;
  /** index of the nearest keyframe (changes when highlight/ghost sets should change) */
  keyIndex: number;
  highlight: PartId[];
  ghost: PartId[];
}

/** Interpolates the keyframes (eased per segment; duplicate keyframes create camera holds). */
export function sampleStory(p: number): StorySample {
  const pp = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < STORY.length - 2 && pp > STORY[i + 1].p) i++;
  const a = STORY[i];
  const b = STORY[i + 1];
  const t = Math.min(1, Math.max(0, (pp - a.p) / (b.p - a.p)));
  const s = sm(t);
  const keyIndex = t < 0.5 ? i : i + 1;
  const near = STORY[keyIndex];
  return {
    explode: lerp(a.explode, b.explode, s),
    cam: lerp3(a.cam, b.cam, s),
    tgt: lerp3(a.tgt, b.tgt, s),
    step: near.step,
    keyIndex,
    highlight: near.highlight ?? [],
    ghost: near.ghost ?? [],
  };
}
