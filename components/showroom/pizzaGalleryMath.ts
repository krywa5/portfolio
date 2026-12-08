import type { GalleryFormation } from "./pizzaGalleryData";

export interface CardPose3D {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
}

export interface SpringAxisState {
  value: number;
  velocity: number;
}

export interface CardSpringState {
  x: SpringAxisState;
  y: SpringAxisState;
  z: SpringAxisState;
  rotX: SpringAxisState;
  rotY: SpringAxisState;
  rotZ: SpringAxisState;
  scale: SpringAxisState;
}

const RAD_TO_DEG = 180 / Math.PI;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export const normalizeAngleDelta = (deltaDeg: number): number => {
  let d = ((deltaDeg + 180) % 360 + 360) % 360 - 180;
  if (d < -180) d += 360;
  return d;
};

export const computeFormationPose = (
  formation: GalleryFormation,
  index: number,
  total: number,
  orbitYRad: number,
  orbitXRad: number,
  scaleFactor: number,
): CardPose3D => {
  const s = scaleFactor;

  if (formation === "sphere") {
    const radius = 202 * s;
    const t = (index + 0.5) / total;
    const phi = Math.acos(1 - 2 * t);
    const theta = index * GOLDEN_ANGLE;

    const px = radius * Math.sin(phi) * Math.sin(theta);
    const py = -radius * Math.cos(phi);
    const pz = radius * Math.sin(phi) * Math.cos(theta);

    const cosY = Math.cos(orbitYRad);
    const sinY = Math.sin(orbitYRad);
    const x1 = px * cosY + pz * sinY;
    const y1 = py;
    const z1 = -px * sinY + pz * cosY;

    const cosX = Math.cos(orbitXRad);
    const sinX = Math.sin(orbitXRad);
    const x = x1;
    const y = y1 * cosX + z1 * sinX;
    const z = -y1 * sinX + z1 * cosX;

    const rotY = Math.atan2(x, z) * RAD_TO_DEG;
    const horiz = Math.hypot(x, z);
    const rotX = -Math.atan2(y, horiz) * RAD_TO_DEG * 0.8;

    return {
      x,
      y: y - 24 * s,
      z,
      rotX,
      rotY,
      rotZ: 0,
      scale: 0.83,
    };
  }

  if (formation === "helix") {
    const radius = 210 * s;
    const turns = 1.65;
    const progress = total > 1 ? index / (total - 1) - 0.5 : 0;
    const angle = (index / total) * Math.PI * 2 * turns + orbitYRad;

    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    const y = progress * 250 * s - 28 * s + Math.sin(orbitXRad) * 45 * s;

    const rotY = Math.atan2(x, z) * RAD_TO_DEG;
    const rotX = -orbitXRad * RAD_TO_DEG * 0.35;
    const rotZ = -5 * Math.cos(angle);

    return {
      x,
      y,
      z,
      rotX,
      rotY,
      rotZ,
      scale: 0.88,
    };
  }

  if (formation === "barrel") {
    const radius = 315 * s;
    const angle = (index / total) * Math.PI * 2 + orbitYRad;

    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius - 35 * s;
    const y = Math.sin(orbitXRad) * 35 * s;

    const rotY = Math.atan2(x, z + 35 * s) * RAD_TO_DEG;
    const rotX = -orbitXRad * RAD_TO_DEG * 0.4;

    return {
      x,
      y,
      z,
      rotX,
      rotY,
      rotZ: 0,
      scale: 0.98,
    };
  }

  // "ring" — radial ferris-wheel arc sweeping across the upper center apex
  const radius = 335 * s;
  const centerOffsetY = 248 * s;
  const angle = (index / total) * Math.PI * 2 + orbitYRad;

  const x = Math.sin(angle) * radius;
  const y = centerOffsetY - Math.cos(angle) * radius;
  const z = (Math.cos(angle) - 1) * 95 * s;

  const rotZ = angle * RAD_TO_DEG;
  const rotY = Math.sin(angle) * 10;
  const rotX = -6 - orbitXRad * RAD_TO_DEG * 0.3;

  return {
    x,
    y,
    z,
    rotX,
    rotY,
    rotZ,
    scale: 0.88,
  };
};

export const createInitialSpringState = (pose: CardPose3D): CardSpringState => ({
  x: { value: pose.x, velocity: 0 },
  y: { value: pose.y, velocity: 0 },
  z: { value: pose.z, velocity: 0 },
  rotX: { value: pose.rotX, velocity: 0 },
  rotY: { value: pose.rotY, velocity: 0 },
  rotZ: { value: pose.rotZ, velocity: 0 },
  scale: { value: pose.scale, velocity: 0 },
});

const stepSpringAxis = (
  axis: SpringAxisState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
  isAngle: boolean,
): void => {
  const displacement = isAngle
    ? normalizeAngleDelta(target - axis.value)
    : target - axis.value;
  const springForce = displacement * stiffness;
  const dampingForce = -axis.velocity * damping;
  const accel = springForce + dampingForce;
  axis.velocity += accel * dt;
  axis.value += axis.velocity * dt;
};

export const stepCardSpring = (
  state: CardSpringState,
  target: CardPose3D,
  dt: number,
  stiffness = 76,
  damping = 17.5,
): void => {
  stepSpringAxis(state.x, target.x, stiffness, damping, dt, false);
  stepSpringAxis(state.y, target.y, stiffness, damping, dt, false);
  stepSpringAxis(state.z, target.z, stiffness, damping, dt, false);
  stepSpringAxis(state.rotX, target.rotX, stiffness, damping, dt, true);
  stepSpringAxis(state.rotY, target.rotY, stiffness, damping, dt, true);
  stepSpringAxis(state.rotZ, target.rotZ, stiffness, damping, dt, true);
  stepSpringAxis(state.scale, target.scale, stiffness, damping, dt, false);
};
