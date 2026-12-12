// Camera effects are sampled like any other preset, but they never draw: they only
// contribute a delta. One owner per property keeps two shakes from stomping each other.
import {getEffect} from './catalog.mjs';

const length = vector => Math.hypot(...vector);
const normalize = vector => {
  const size = length(vector);
  return size > 1e-9 ? vector.map(value => value / size) : [0, 0, 0];
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, scale = 1) => a.map((value, index) => value + b[index] * scale);
const rotateAround = (vector, axis, angle) => {
  const [x, y, z] = vector;
  const [ux, uy, uz] = axis;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const dot = x * ux + y * uy + z * uz;
  return [
    x * cos + (uy * z - uz * y) * sin + ux * dot * (1 - cos),
    y * cos + (uz * x - ux * z) * sin + uy * dot * (1 - cos),
    z * cos + (ux * y - uy * x) * sin + uz * dot * (1 - cos),
  ];
};

export function isCameraEffect(instance) {
  return Boolean(instance?.sample?.camera) && getEffect(instance.effect).resources.includes('camera');
}

// Sum every camera cue active on this frame. Zoom composes multiplicatively so two
// punches cannot cancel; shake and roll add and are clamped by the profile upstream.
export function cameraDelta(instances = []) {
  const delta = {zoom: 1, shake: [0, 0], rotation: 0, cues: []};
  for (const instance of instances) {
    if (!isCameraEffect(instance)) continue;
    const camera = instance.sample.camera;
    delta.zoom *= Number.isFinite(camera.zoom) ? camera.zoom : 1;
    delta.shake = [delta.shake[0] + (camera.shake?.[0] ?? 0), delta.shake[1] + (camera.shake?.[1] ?? 0)];
    delta.rotation += camera.rotation ?? 0;
    delta.cues.push(instance.effect);
  }
  return delta;
}

// Map the sampled screen-fraction shake onto the production camera. The offset is
// scaled by the framing half-height at the target so a 1% shake is 1% of the picture
// at any fov. Roll rotates the up vector around the view axis.
export function applyCameraDelta(view, delta) {
  if (!delta) return view;
  const zoom = Number.isFinite(delta.zoom) ? delta.zoom : 1;
  const [shakeX, shakeY] = delta.shake ?? [0, 0];
  const rotation = delta.rotation ?? 0;
  const still = Math.abs(zoom - 1) < 1e-6 && Math.abs(shakeX) + Math.abs(shakeY) < 1e-6 &&
    Math.abs(rotation) < 1e-6;
  if (still) return view;
  const up = view.up ?? [0, 1, 0];
  const forward = normalize(view.target.map((value, index) => value - view.position[index]));
  const right = normalize(cross(forward, up));
  const localUp = normalize(cross(right, forward));
  const distance = length(view.target.map((value, index) => value - view.position[index])) || 1;
  const halfHeight = distance * Math.tan((view.fov * Math.PI / 180) / 2);
  let position = add(add(view.position, right, shakeX * halfHeight), localUp, shakeY * halfHeight);
  let cameraUp = rotation ? normalize(rotateAround(localUp, forward, rotation)) : up;
  const fov = 2 * Math.atan(Math.tan((view.fov * Math.PI / 180) / 2) / Math.max(zoom, 1e-6)) * 180 / Math.PI;
  return {...view, position, up: cameraUp, fov};
}
