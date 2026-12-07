import {toWorld} from './landmarks.mjs';

// Keep a point on a scaled, rotated prop coincident with a world-space grip.
export function heldAnchor(anchor, localPoint, {scale = 1, rotation, order} = {}) {
  const offset = toWorld(localPoint.map(value => value * scale), {rotation, order});
  return anchor.map((value, axis) => value - offset[axis]);
}

// A repeatable burst at contact followed by smaller residual tail strokes.
export function heldReaction(age, {frequency = 6, decay = 1.7} = {}) {
  const t = Math.max(0, age);
  const envelope = (1 - Math.exp(-t * 28)) * Math.exp(-t * decay);
  const phase = 2 * Math.PI * frequency * t;
  return {envelope, phase, swing: envelope * Math.sin(phase), twist: envelope * Math.cos(phase)};
}
