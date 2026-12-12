import {CatmullRomCurve3, Vector3} from 'three';
import {snakeBehaviors} from '../framework/runtime/characters/corn-snake/behaviors.mjs';
import {BODY_LENGTH, ease, frameAt} from '../framework/runtime/characters/corn-snake/model.mjs';
import {measureContact} from '../framework/runtime/interaction/contact-event.mjs';
import {defineEntityTransition} from '../framework/runtime/interaction/entity-transition.mjs';

export const fps = 24;
export const frames = 120;
export const floorY = -.30;
export const entranceRadius = .30;
export const tunnelLength = .48;

const source = {id: 'shelter', position: [-2.55, floorY, .025], visible: true, owner: null, state: 'STATIC'};
const destination = {id: 'burrow', position: [1, 0, 0], visible: true, owner: null, state: 'STATIC'};
const terrain = {id: 'terrain', position: [0, floorY, 0], visible: true, owner: null, state: 'STATIC'};
const scale = .66;

const track = new CatmullRomCurve3([
  [-4.06, .01], [-3.53, -.18], [-2.78, .13], [-2.19, -.12], [-1.57, .05],
  [-1.06, .21], [-.56, -.12], [-.18, -.22], [.36, .17], [.76, .045],
  [1.06, 0], [1.49, 0], [1.78, -.056], [2.14, -.26], [2.54, -.29],
  [2.92, -.055], [3.20, .17], [3.39, .15], [3.75, .03],
].map(([x, z]) => new Vector3(x / scale, 0, z / scale)));
track.arcLengthDivisions = 1600;
const routeLength = track.getLength();
const routeXs = Array.from({length: 1201}, (_, i) => track.getPointAt(i / 1200).x * scale);

function distanceAtX(x) {
  let lo = 0;
  let hi = routeXs.length - 1;
  while (hi - lo > 1) {
    const middle = (lo + hi) >> 1;
    if (routeXs[middle] <= x) lo = middle;
    else hi = middle;
  }
  const progress = (x - routeXs[lo]) / (routeXs[hi] - routeXs[lo]);
  return (lo + progress) / (routeXs.length - 1) * routeLength;
}

const phases = {exit: 9, transit: 43, enter: 56.4, settle: 90, active: 103};
const support = () => floorY / scale;

function rigAt(x, frame) {
  const distance = distanceAtX(x);
  const pose = snakeBehaviors.crawl({frame, fps, progress: 0, params: {
    path: track, from: distance, to: distance, heightAt: support,
  }});
  const curiosity = ease((frame + 2) / 8) * (1 - ease((frame - 8) / 13));
  pose.headLift = .058 * curiosity;
  pose.flick = Math.sin(Math.PI * ease((frame - 2) / 7)) ** 4;
  return pose;
}

function worldNose(pose) {
  return frameAt(0, pose).center.multiplyScalar(scale).toArray();
}

function guideAt(x, frame) {
  const pose = rigAt(x, frame);
  const {forward} = frameAt(0, pose);
  return {
    position: worldNose(pose), yaw: Math.atan2(-forward.z, forward.x),
    pitch: Math.asin(forward.y),
  };
}

const startX = -1.465;
const finalX = 3.36;
const travel = [
  [0, startX], [9, startX], [15, -1.34], [27, -.77], [41, .035],
  [49, .53], [phases.enter, destination.position[0]], [65, 1.57],
  [78, 2.41], [88, 2.96], [96, 3.28], [phases.active, finalX],
];

const transitionOptions = {
  id: 'snake', source: source.id, destination: destination.id, fps,
  keys: travel.map(([frame, x]) => {
    const {position: [, y, z], yaw, pitch} = guideAt(x, frame);
    return [frame, x, y, z, yaw, pitch];
  }),
  held: frame => guideAt(startX, frame),
  active: frame => guideAt(finalX, frame),
};

function snakeAt(transition, frame) {
  const row = transition.at(frame);
  const pose = rigAt(row.position[0], frame);
  return {...row, position: worldNose(pose), pose, scale};
}

export function mouthAt(row) {
  return frameAt(0, row.pose).center.multiplyScalar(row.scale).toArray();
}

const draft = defineEntityTransition({...transitionOptions, phases});
const entry = measureContact({
  id: 'entry-snake', entity: 'snake', from: phases.transit, to: phases.settle,
  samplePoint: frame => mouthAt(snakeAt(draft, frame)),
  signedDistance: ([x]) => destination.position[0] - x,
  contains: ([, y, z]) => Math.hypot(y, z) <= entranceRadius,
});
if (!entry) throw new Error('The corn snake must cross the burrow mouth.');

const crossing = defineEntityTransition({
  ...transitionOptions, phases: {...phases, enter: entry.frame}, enteringContact: entry,
});

export const transfers = [{id: crossing.id, boundaries: crossing.boundaries}];
export const events = [{id: entry.id, entity: entry.entity, frame: entry.frame, at: entry.at}];

export function sample(frame) {
  return [terrain, source, destination, snakeAt(crossing, frame)];
}
