/**
 * Single source of truth for the centrifugal pump experience:
 * part names, GENERAL engineering descriptions, exploded-view offsets and the scroll story.
 * Nothing here is a HYCOTEX specification or product claim.
 *
 * Coordinates: the pump axis (shaft) runs along +X. Suction end is -X, motor is +X, Y is up.
 */
export type PartId =
  | 'base'
  | 'motorMount'
  | 'motor'
  | 'couplingGuard'
  | 'coupling'
  | 'shaft'
  | 'bearingHousing'
  | 'bearings'
  | 'sealChamber'
  | 'mechanicalSeal'
  | 'impeller'
  | 'volute'
  | 'suctionFlange'
  | 'dischargeFlange'
  | 'fasteners';

export type Vec3 = [number, number, number];

export interface PartDef {
  id: PartId;
  name: string;
  /** General description of what this kind of component does. */
  description: string;
  /** Exploded-view offset (pump-local units). */
  explode: Vec3;
  /** Stagger order: lower separates first. */
  order: number;
  /** Where labels / camera focus point at (assembled position). */
  anchor: Vec3;
  /** Parts that hide this one when assembled; they ghost out when this part is selected. */
  enclosedBy?: PartId[];
  /** Camera distance when focusing this part from the component list. */
  focusDistance?: number;
}

export const PARTS: PartDef[] = [
  {
    id: 'suctionFlange',
    name: 'Suction flange',
    description:
      'The inlet connection. Fluid enters the pump here, and the flange lets the suction pipework be bolted on and sealed.',
    explode: [-3.3, 0, 0],
    order: 0,
    anchor: [-4.2, 0.9, 0],
    focusDistance: 8,
  },
  {
    id: 'volute',
    name: 'Volute casing',
    description:
      'The spiral-shaped casing around the impeller. Its widening passage slows the fast-moving fluid and converts velocity into pressure before it leaves through the discharge.',
    explode: [-2.1, 0, 0],
    order: 1,
    anchor: [-3.05, 1.45, 0],
    focusDistance: 10,
  },
  {
    id: 'dischargeFlange',
    name: 'Discharge flange',
    description:
      'The outlet connection on top of the casing. Pressurised fluid leaves the pump here and continues into the discharge pipework.',
    explode: [-2.1, 2.4, 0],
    order: 2,
    anchor: [-3.05, 2.0, 0],
    focusDistance: 8,
  },
  {
    id: 'fasteners',
    name: 'Casing fasteners',
    description:
      'The bolts that clamp the volute casing to the seal chamber cover so the pressure-containing joint stays tight.',
    explode: [-1.55, 0, 0],
    order: 3,
    anchor: [-2.35, 1.34, 0],
    focusDistance: 8,
  },
  {
    id: 'impeller',
    name: 'Impeller',
    description:
      'The rotating element. Curved vanes between two shrouds throw the fluid outward, giving it the energy that the casing then turns into pressure.',
    explode: [-1.1, 0, 0],
    order: 4,
    anchor: [-3.05, 0.5, 0.3],
    enclosedBy: ['volute', 'suctionFlange'],
    focusDistance: 7,
  },
  {
    id: 'sealChamber',
    name: 'Seal chamber cover',
    description:
      'Closes the rear of the casing and forms the chamber that houses the shaft seal. It also locates the bearing bracket.',
    explode: [0, 0, 0],
    order: 5,
    anchor: [-2.35, 1.3, 0],
    focusDistance: 9,
  },
  {
    id: 'mechanicalSeal',
    name: 'Mechanical seal',
    description:
      'Stops the pumped fluid leaking along the rotating shaft. A spring-loaded rotating face runs against a stationary seat with a very thin lubricating film between them.',
    explode: [0.9, 0, 0],
    order: 6,
    anchor: [-2.05, 0.6, 0],
    enclosedBy: ['sealChamber'],
    focusDistance: 6,
  },
  {
    id: 'bearingHousing',
    name: 'Bearing housing',
    description:
      'The rigid housing that holds the bearings in alignment and carries the lubricant. It supports the shaft and connects the pump end to the base.',
    explode: [1.9, 0, 0],
    order: 7,
    anchor: [-0.8, 0.7, 0],
    focusDistance: 8,
  },
  {
    id: 'bearings',
    name: 'Bearings',
    description:
      'Rolling-element bearings that support the shaft, letting it turn with low friction while carrying radial and axial loads from the impeller.',
    explode: [1.9, 0, 0],
    order: 8,
    anchor: [-0.85, 0.45, 0],
    enclosedBy: ['bearingHousing'],
    focusDistance: 6,
  },
  {
    id: 'shaft',
    name: 'Pump shaft',
    description:
      'Transmits torque from the motor, through the coupling, to the impeller. It is machined to close tolerances so the impeller runs true.',
    explode: [1.0, 0, 0],
    order: 9,
    anchor: [0.3, 0.3, 0],
    enclosedBy: ['bearingHousing'],
    focusDistance: 9,
  },
  {
    id: 'coupling',
    name: 'Coupling',
    description:
      'Joins the motor shaft to the pump shaft. A flexible element between the hubs tolerates small misalignment and cushions starting loads.',
    explode: [3.6, 0, 0],
    order: 10,
    anchor: [0.8, 0.6, 0],
    enclosedBy: ['couplingGuard'],
    focusDistance: 6.5,
  },
  {
    id: 'couplingGuard',
    name: 'Coupling guard',
    description:
      'A safety guard around the rotating coupling that keeps hands and loose items away from moving parts.',
    explode: [3.6, 1.9, 0],
    order: 11,
    anchor: [0.85, 0.95, 0],
    focusDistance: 8,
  },
  {
    id: 'motor',
    name: 'Electric motor',
    description:
      'The prime mover. It turns electrical energy into shaft rotation. Cooling fins and a fan cowl help it shed heat.',
    explode: [6.0, 0, 0],
    order: 12,
    anchor: [3.0, 1.2, 0],
    focusDistance: 11,
  },
  {
    id: 'motorMount',
    name: 'Motor mounting structure',
    description:
      'Raises and supports the motor so its shaft sits at exactly the same height and line as the pump shaft.',
    explode: [5.6, 0, 0],
    order: 13,
    anchor: [2.9, -1.3, 1.0],
    focusDistance: 9,
  },
  {
    id: 'base',
    name: 'Mounting base',
    description:
      'The fabricated baseplate that carries the pump and motor as one unit, holds their alignment, and is anchored to the foundation with bolts.',
    explode: [0, 0, 0],
    order: 14,
    anchor: [0.5, -1.8, 1.4],
    focusDistance: 12,
  },
];

export const PART_BY_ID = Object.fromEntries(PARTS.map((p) => [p.id, p])) as Record<PartId, PartDef>;

export const PART_ORDER_MAX = Math.max(...PARTS.map((p) => p.order));

// ------------------------------------------------------------------ story ----
export interface StoryStep {
  title: string;
  text: string;
}

export const STORY_STEPS: StoryStep[] = [
  { title: 'The complete assembly', text: 'An end-suction centrifugal pump, coupled to an electric motor and mounted on a common base. Keep scrolling to take it apart.' },
  { title: 'Casing and flanges', text: 'Fluid enters through the suction flange, is carried round the volute casing and leaves through the discharge flange.' },
  { title: 'The impeller', text: 'Hidden inside the casing, the impeller spins and throws the fluid outward. This is where the pump adds energy.' },
  { title: 'Seal chamber and mechanical seal', text: 'Where the shaft passes through the casing, a mechanical seal keeps the pumped fluid from escaping.' },
  { title: 'Bearings and bearing housing', text: 'Bearings hold the shaft in position and let it turn smoothly. The housing keeps them aligned and lubricated.' },
  { title: 'Shaft, coupling and motor', text: 'The motor drives the shaft through a flexible coupling, protected by a guard.' },
  { title: 'Back together', text: 'Every part has a job. Assembled and aligned, they work as one machine.' },
  { title: 'Explore HYCOTEX engineering solutions', text: 'Talk to us about pumps, centrifugal machines and engineering services.' },
];

export interface StoryKey {
  p: number;
  explode: number;
  cam: Vec3;
  tgt: Vec3;
  step: number;
  highlight?: PartId[];
  ghost?: PartId[];
}

const HOME_CAM: Vec3 = [7.5, 3.4, 13];
const HOME_TGT: Vec3 = [0.3, 0, 0];

/** Hold keyframes (same values twice) make the camera pause on each point of interest. */
export const STORY: StoryKey[] = [
  { p: 0.0, explode: 0, cam: HOME_CAM, tgt: HOME_TGT, step: 0 },
  { p: 0.08, explode: 0, cam: HOME_CAM, tgt: HOME_TGT, step: 0 },
  { p: 0.16, explode: 0, cam: [2.5, 2.2, 8.5], tgt: [-0.5, 0, 0], step: 0 },
  { p: 0.27, explode: 0.45, cam: [-1, 2.8, 11], tgt: [-1.2, 0, 0], step: 1, highlight: ['volute', 'suctionFlange', 'dischargeFlange'] },
  { p: 0.35, explode: 0.45, cam: [-1, 2.8, 11], tgt: [-1.2, 0, 0], step: 1, highlight: ['volute', 'suctionFlange', 'dischargeFlange'] },
  { p: 0.45, explode: 1, cam: [-6.5, 2.6, 8.5], tgt: [-4.2, 0, 0], step: 2, highlight: ['impeller'], ghost: ['volute'] },
  { p: 0.53, explode: 1, cam: [-6.5, 2.6, 8.5], tgt: [-4.2, 0, 0], step: 2, highlight: ['impeller'], ghost: ['volute'] },
  { p: 0.62, explode: 1, cam: [-0.5, 2.4, 8], tgt: [-0.4, 0, 0], step: 3, highlight: ['mechanicalSeal', 'sealChamber'] },
  { p: 0.7, explode: 1, cam: [-0.5, 2.4, 8], tgt: [-0.4, 0, 0], step: 3, highlight: ['mechanicalSeal', 'sealChamber'] },
  { p: 0.76, explode: 1, cam: [3.2, 2.0, 7.5], tgt: [2.4, 0, 0], step: 4, highlight: ['bearings', 'bearingHousing'], ghost: ['bearingHousing'] },
  { p: 0.82, explode: 1, cam: [3.2, 2.0, 7.5], tgt: [2.4, 0, 0], step: 4, highlight: ['bearings', 'bearingHousing'], ghost: ['bearingHousing'] },
  { p: 0.88, explode: 1, cam: [9, 3.2, 12], tgt: [5.5, 0, 0], step: 5, highlight: ['shaft', 'coupling', 'motor'], ghost: ['couplingGuard'] },
  { p: 0.92, explode: 1, cam: [9, 3.2, 12], tgt: [5.5, 0, 0], step: 5, highlight: ['shaft', 'coupling', 'motor'], ghost: ['couplingGuard'] },
  { p: 0.97, explode: 0, cam: HOME_CAM, tgt: HOME_TGT, step: 6 },
  { p: 1.0, explode: 0, cam: HOME_CAM, tgt: HOME_TGT, step: 7 },
];
