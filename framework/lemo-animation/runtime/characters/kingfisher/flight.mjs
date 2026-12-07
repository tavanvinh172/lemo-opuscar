import {rotatePoint, toWorld} from '../../interaction/landmarks.mjs';
import {constrainTwoContacts} from '../../interaction/stance.mjs';
import {mix, smooth, TAU} from '../../mesh.mjs';
import {headPoint, legSpec} from './model.mjs';
import {artReachLimit} from './recovery-pose.mjs';

export const kingfisherFlightRevision = 'boi-director-flight-1.0';
const feet = ['left', 'right'];
const hips = feet.map((_, i) => [legSpec.hip[0], legSpec.hip[1], legSpec.hip[2] * (i === 0 ? 1 : -1)]);
const window = (t, start, ready, release, end) => smooth(start, ready, t) * (1 - smooth(release, end, t));
const blend = (a, b, amount) => a.map((n, i) => mix(n, b[i], amount));
const clamp = (value, amount) => Math.max(-amount, Math.min(amount, value));

export function flightFrame({position, yaw = 0, pitch = 0, bank = 0}) {
  return {position, rotation: [bank, yaw, pitch], order: 'YZX'};
}

export function kingfisherBillGrip(pose, travel = 0.79) {
  return toWorld(headPoint([mix(.10, .68, travel), -.057, 0], pose), flightFrame(pose));
}

export function flightHeading(path, time, fallback) {
  const heading = instant => {
    const {velocity: [x, , z]} = path(instant);
    const raw = Math.atan2(-z, x);
    return {yaw: fallback + Math.atan2(Math.sin(raw - fallback), Math.cos(raw - fallback)), speed: Math.hypot(x, z)};
  };
  const {yaw, speed} = heading(time);
  const authority = smooth(.12, .64, speed);
  const before = heading(time - .12).yaw;
  const after = heading(time + .12).yaw;
  const delta = Math.atan2(Math.sin(after - before), Math.cos(after - before));
  return {yaw: mix(fallback, yaw, authority * .88), bank: clamp(-delta * 1.60, .53) * authority};
}

export function flightWings(time, {phase, frequency, power, fold, brake, bank = 0, kick = 0, wet = 0}) {
  const stroke = offset => Math.sin(phase - TAU * frequency * offset);
  const beat = stroke(0);
  return feet.map((_, i) => {
    const side = i === 0 ? 1 : -1;
    const load = side * bank;
    const spread = Math.min(1, Math.max(0, fold + .065 * power * beat - .13 * load));
    return {
      spread,
      flap: kick + power * (.52 * beat * (1 - .58 * brake) + .40 * brake + .11 * load),
      follow: power * (stroke(.043) - beat) * .85,
      feather: {
        secondary: power * (stroke(.022) - beat) * .70,
        primary: power * (stroke(.065) - beat) * .86,
        ripple: power * .18 * Math.sin(phase - 1.2 + side * .45) +
          wet * .16 * Math.sin(TAU * 8.2 * time + side * .9),
      },
    };
  });
}

export function flightStance(pose, {time, planted, axis, release, land}) {
  const weights = release.map(([start, end], i) =>
    1 - smooth(start, end, time) + smooth(land[i][0], land[i][1], time));
  const frame = flightFrame(pose);
  const centers = hips.map((hip, i) => {
    const offset = rotatePoint(hip, frame.rotation, frame.order);
    return planted[i].map((value, j) => value - offset[j]);
  });
  const limit = artReachLimit - 1e-9;
  const required = centers.filter((_, i) => weights[i] === 1);
  let position = pose.position;
  if (required.length === 2) position = constrainTwoContacts(position, required, limit);
  if (required.length === 1) {
    const offset = position.map((value, i) => value - required[0][i]);
    position = blend(required[0], position, Math.min(1, limit / Math.hypot(...offset)));
  }
  const finalFrame = {...frame, position};
  const targets = feet.map((_, i) => {
    const tucked = toWorld([-.13, -.303, hips[i][2] * .70], finalFrame);
    const target = blend(tucked, planted[i], weights[i]);
    const hip = toWorld(hips[i], finalFrame);
    return blend(hip, target, Math.min(1, limit / Math.hypot(...target.map((value, j) => value - hip[j]))));
  });
  const toeGrip = release.map(([start, end], i) =>
    1 - smooth(start, end, time) + smooth(land[i][1], land[i][1] + .16, time));
  const gripAxes = weights.map(weight => blend(toWorld([0, 0, -1], {...frame, position: [0, 0, 0]}), axis, weight));
  return {...pose, position, feet: Object.fromEntries(feet.map((side, i) => [side, targets[i]])),
    toeGrip, gripAxes, plantedFeet: weights.map(weight => weight === 1)};
}

export const flightWindow = window;
