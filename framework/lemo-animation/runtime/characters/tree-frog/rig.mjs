import {twoBoneIK} from '../../interaction/ik.mjs';
import {front, frontBones, mirror, rear, rearBones} from './model.mjs';

// Rest position of the body origin on the branch, and the hinge points the pose rotates about.
export const rest = Object.freeze([-.94, -.36]);
export const torsoPivot = Object.freeze([-.34, .24, 0]);
export const neckPivot = Object.freeze([-.02, .30, 0]);
export const jawHinge = Object.freeze([.02, .24, 0]);
export const jawLength = .51;
export const eyeCenter = Object.freeze([.133, .51, 0]);

export function rotateAbout(point, pivot, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const dx = point[0] - pivot[0], dy = point[1] - pivot[1];
  return [pivot[0] + dx * c - dy * s, pivot[1] + dx * s + dy * c, point[2] ?? 0];
}

// Frog-local point to outer body space, following torso pitch and head pitch.
export const torsoPoint = (point, pose) => rotateAbout(point, torsoPivot, pose.pitch ?? 0);
export const headPoint = (point, pose) => torsoPoint(rotateAbout(point, neckPivot, pose.head ?? 0), pose);
export const jawPoint = (point, pose) => headPoint(rotateAbout(point, jawHinge, pose.angle ?? 0), pose);

// Feet stay on the branch while the body moves, so every limb is solved from the torso to the
// planted contact for the current pose.
export function limbChain(pose, side) {
  const {footX = 0, footY = 0} = pose;
  const hip = torsoPoint(mirror(rear.root, side), pose);
  const foot = [rear.end[0] + footX, rear.end[1] + footY, rear.end[2] * side];
  const leg = twoBoneIK({root: hip, target: foot, ...rearBones, pole: mirror(rearBones.pole, side)});
  const shoulder = torsoPoint(mirror(front.root, side), pose);
  const hand = [front.end[0] + footX, front.end[1] + footY, front.end[2] * side];
  const arm = twoBoneIK({root: shoulder, target: hand, ...frontBones, pole: mirror(frontBones.pole, side)});
  return {hip, knee: leg.knee, foot, shoulder, elbow: arm.knee, hand};
}
