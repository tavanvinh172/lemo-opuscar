import {motionCurve} from './motion-curve.mjs';

export const transitionStates = Object.freeze([
  'CONTAINED', 'EXITING', 'IN_TRANSIT', 'ENTERING', 'SETTLING', 'ACTIVE',
]);

const smooth = value => value * value * (3 - 2 * value);
const mix = (a, b, t) => a + (b - a) * t;
const angleMix = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

function blendPose(a, b, weight) {
  return {
    position: a.position.map((value, axis) => mix(value, b.position[axis], weight)),
    yaw: angleMix(a.yaw ?? 0, b.yaw ?? 0, weight),
    pitch: angleMix(a.pitch ?? 0, b.pitch ?? 0, weight),
  };
}

// Keys are [frame, x, y, z, yaw?, pitch?]. Held and active samplers use world coordinates.
export function defineEntityTransition({id, source, destination, fps, phases, keys,
  held, active, enteringContact, visibility = () => ({visible: true})}) {
  const {exit, transit, enter, settle, active: finish} = phases;
  const boundaries = [exit, transit, enter, settle, finish];
  if (!id || !source || !destination || source === destination || !Number.isFinite(fps) || fps <= 0 ||
      boundaries.some((frame, index) => !Number.isFinite(frame) || (index && frame <= boundaries[index - 1])) ||
      (enteringContact && enteringContact.frame !== enter)) {
    throw new Error('Entity transition needs distinct owners, fps, ordered phases and matching entry contact');
  }
  if (keys[0]?.[0] > exit || keys.at(-1)?.[0] < finish) {
    throw new Error('Entity route must cover all transition phases');
  }
  let previousYaw = keys[0]?.[4] ?? 0;
  const curve = motionCurve(keys.map(([frame, x, y, z, yaw = 0, pitch = 0]) => {
    previousYaw = angleMix(previousYaw, yaw, 1);
    return [frame, x, y, z, previousYaw, pitch];
  }));
  const route = frame => {
    const {value: [x, y, z, yaw, pitch]} = curve(frame);
    return {position: [x, y, z], yaw, pitch};
  };
  function poseAt(frame) {
    if (frame < exit) return held(frame);
    if (frame < transit) return blendPose(held(frame), route(frame), smooth((frame - exit) / (transit - exit)));
    if (frame < settle) return route(frame);
    if (frame < finish) return blendPose(route(frame), active(frame), smooth((frame - settle) / (finish - settle)));
    return active(frame);
  }
  return {
    id, source, destination, boundaries,
    at(frame) {
      const next = boundaries.findIndex(boundary => frame < boundary);
      const state = transitionStates[next < 0 ? 5 : next];
      const owner = frame < transit ? source : frame < enter ? null : destination;
      const pose = poseAt(frame);
      const before = poseAt(frame - 0.001).position;
      const after = poseAt(frame + 0.001).position;
      const velocity = after.map((value, axis) => (value - before[axis]) * fps / 0.002);
      const yaw = pose.yaw ?? 0;
      const pitch = pose.pitch ?? 0;
      const direction = [Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.sin(yaw) * Math.cos(pitch)];
      const sight = visibility(frame, {state, owner, pose});
      return {...pose, ...sight, id, state, owner, direction, velocity,
        speed: Math.hypot(...velocity), contact: frame >= enter ? enteringContact ?? null : null};
    },
  };
}
