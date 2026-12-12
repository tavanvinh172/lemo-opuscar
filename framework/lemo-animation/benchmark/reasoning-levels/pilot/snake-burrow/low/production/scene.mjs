import {Curve, Vector3} from 'three';
import {frameAt} from '../framework/runtime/characters/corn-snake/model.mjs';
import {defineEntityTransition} from '../framework/runtime/interaction/entity-transition.mjs';
import {motionCurve} from '../framework/runtime/interaction/motion-curve.mjs';
import {measureContact} from '../framework/runtime/interaction/contact-event.mjs';

export const floorY = -.183;
export const aperture = {x: 1, radius: .30};
export const snakeScale = .62;

const startX = -4.3;
const endX = 3.5;
class Trail extends Curve {
  getPoint(t, target = new Vector3()) {
    const x = startX + (endX - startX) * t;
    const fade = Math.min(1, Math.max(0, (.82 - x) / .75));
    const z = .17 * fade ** 2 * (3 - 2 * fade) * Math.sin(4.25 * (x - .2));
    return target.set(x / snakeScale, 0, z / snakeScale);
  }
}
const route = new Trail();
route.arcLengthDivisions = 2048;
const arc = route.getLengths();
const length = arc.at(-1);
const staticPose = x => () => ({position: [x, 0, 0]});
const floorHeight = () => floorY / snakeScale;
const phases = {exit: 9, transit: 51, enter: 64, settle: 92, active: 103};
const id = 'snake';
const keys = [[9, -1.89, 0, 0], [25, -1.38, 0, 0], [38, -.55, 0, 0],
    [54, .40, 0, 0], [64, aperture.x, 0, 0], [81, 2.07, 0, 0],
    [92, 2.63, 0, 0], [103, 2.95, 0, 0]];
const departure = motionCurve(keys.slice(0, 4));
const transfer = defineEntityTransition({
  id, source: 'shelter', destination: 'burrow', fps: 24, phases, keys,
  held: frame => ({position: departure(frame).value}),
  active: staticPose(2.95),
});

export const transfers = [{id, boundaries: transfer.boundaries}];

export function mouthAt(row) {
  return frameAt(0, row.pose).center.multiplyScalar(snakeScale).toArray();
}

export function sample(frame) {
  const row = transfer.at(frame);
  const x = row.position[0];
  const index = (x - startX) / (endX - startX) * route.arcLengthDivisions;
  const i = Math.floor(index);
  const distance = arc[i] + (arc[i + 1] - arc[i]) * (index - i);
  const pose = {route, length, distance, frame, heightAt: floorHeight, headLift: 0, flick: 0};
  return [{...row, pose, position: mouthAt({pose})}];
}

const entry = measureContact({
  id: 'entry-snake', entity: id, from: phases.transit, to: phases.settle,
  samplePoint: frame => mouthAt(sample(frame)[0]),
  signedDistance: ([x]) => aperture.x - x,
  contains: ([, y, z]) => Math.hypot(y, z) <= aperture.radius,
});

export const events = [{id: entry.id, entity: entry.entity, frame: entry.frame, at: entry.at}];
