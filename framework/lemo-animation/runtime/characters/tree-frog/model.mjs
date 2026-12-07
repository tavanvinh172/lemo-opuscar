import {Vector3} from 'three';

// Tree-frog morphotype used for tongue-projection studies. Local axes: +x forward, +y up, z
// mirrored between the near and far side. No species is assigned to this body plan.
export const sides = Object.freeze([-1, 1]);
// Dorsal spots as [x, y, z, size]; z is the distance from the spine on the near side.
export const markings = Object.freeze([
  [-.53, .51, .26, .042], [-.37, .59, .30, .037], [-.23, .61, .32, .023],
  [-.58, .42, .33, .026], [-.41, .44, .39, .041], [-.19, .47, .39, .027],
  [-.05, .53, .31, .024], [.04, .48, .39, .025], [.37, .49, .27, .019],
].map(row => Object.freeze(row)));
// Rest limb joints for the near side; the far side mirrors z.
export const rear = Object.freeze({root: [-.65, .18, .40], knee: [-.58, .066, .49], end: [-.35, -.025, .51]});
export const front = Object.freeze({root: [.04, .28, .31], knee: [.057, .155, .39], end: [.23, -.025, .431]});
export const feet = Object.freeze([-.35, .23]);
export const tongueRadius = Object.freeze({base: .061, waist: .032, samples: 23});

export const span = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const mirror = (point, side) => [point[0], point[1], point[2] * side];
export const bones = limb => ({
  upper: span(limb.root, limb.knee), lower: span(limb.knee, limb.end),
  pole: limb.knee.map((value, axis) => value - limb.root[axis]),
});
export const rearBones = Object.freeze(bones(rear));
export const frontBones = Object.freeze(bones(front));

// Tongue centreline in scene coordinates, sagging in proportion to its length so a short tongue
// inside the mouth stays nearly straight.
export function tongueProfile(pose) {
  const start = new Vector3(...pose.root), end = new Vector3(...pose.tongueTip);
  const last = tongueRadius.samples - 1;
  const arc = Array.from({length: tongueRadius.samples}, (_, i) => {
    const u = i / last;
    const point = start.clone().lerp(end, u);
    point.y += Math.sin(Math.PI * u) * Math.min(.14, start.distanceTo(end) * .24);
    return point.toArray();
  });
  const radii = arc.map((_, i) => tongueRadius.base - tongueRadius.waist * Math.sin(i / last * Math.PI * .83));
  return {arc, radii};
}
