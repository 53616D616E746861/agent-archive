export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const snapBeamX = x => clamp(Math.round(x / 55) * 55, -275, 275);

export function torque(weights) {
  return weights.reduce((sum, w) => sum + effectiveTorque(w), 0);
}

export function totalMass(weight) {
  return weight.children ? weight.children.reduce((sum, child) => sum + totalMass(child), 0) : weight.mass;
}

export function effectiveTorque(weight) {
  if (!weight.children) return weight.mass * weight.x;
  return totalMass(weight) * weight.x + torque(weight.children);
}

export function targetAngle(weights) {
  const total = weights.reduce((sum, w) => sum + totalMass(w), 0) || 1;
  return clamp(torque(weights) / (total * 170), -0.48, 0.48);
}

export function stepBeam(state, weights, dt) {
  const target = targetAngle(weights);
  const spring = (target - state.angle) * 10;
  const drag = state.velocity * 6.4;
  const velocity = state.velocity + (spring - drag) * dt;
  return { angle: state.angle + velocity * dt, velocity, target };
}

export function condition(weights) {
  const angle = targetAngle(weights), a = Math.abs(angle);
  if (a < 0.045) return { name: 'poised', line: 'The beam is nearly level.' };
  const side = angle < 0 ? 'left' : 'right';
  if (a < 0.31) return { name: `listing ${side}`, line: `The ${side} side is asking for a counterweight.` };
  return { name: `${side} stop`, line: `The ${side} side has spent all its room to tilt.` };
}

