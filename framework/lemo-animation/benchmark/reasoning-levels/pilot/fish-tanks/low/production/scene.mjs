import {defineEntityTransition} from '../framework/runtime/interaction/entity-transition.mjs';
import {defineLandmarks} from '../framework/runtime/interaction/landmarks.mjs';
import {measureContact} from '../framework/runtime/interaction/contact-event.mjs';

export const fps = 24;
export const fishScale = .205;
export const destination = {left: .9, right: 1.6, halfDepth: .30, level: 0, floor: -.64};
export const source = {left: -1.71, right: -.46, halfDepth: .33, level: 0, floor: -.43};
export const inMouth = ([x, , z]) =>
  x >= destination.left && x <= destination.right && Math.abs(z) <= destination.halfDepth;

// Center of the visible mouth opening on the Lemo koi rig.
const landmarks = defineLandmarks({mouth: [.944, -.028, 0].map(axis => axis * fishScale)});
export const mouthAt = row => landmarks(row).mouth;

function koi({id, delay, lane, start, heldDepth, depth, pattern}) {
  const phases = {exit: 15 + delay, transit: 29 + delay, enter: 49 + delay,
    settle: 60 + delay, active: 75 + delay};
  const yaw = 0;
  const dive = -.83;
  const entryY = -mouthAt({position: [0, 0, 0], yaw, pitch: dive})[1];
  const held = frame => ({
    position: [start + .045 * Math.sin(frame * .093), heldDepth + .019 * Math.sin(frame * .12), lane],
    yaw, pitch: .04 * Math.sin(frame * .12),
  });
  const active = frame => {
    const age = frame - phases.active;
    return {
      position: [1.21 + .078 * Math.sin(age * .052), depth + .027 * Math.sin(age * .15), lane],
      yaw: .12 * Math.sin(age * .115),
      pitch: .075 * Math.cos(age * .15),
    };
  };
  const keys = [
    [15, start, heldDepth, lane, yaw, .12],
    [22, -.65, .23, lane, yaw, .86],
    [29, -.28, .53, lane, yaw, .43],
    [36, .34, .63, lane, yaw, -.07],
    [43, .87, .48, lane, yaw, -.51],
    [49, 1.11, entryY, lane, yaw, dive],
    [55, 1.17, depth + .075, lane, yaw, -.64],
    [60, 1.21, depth - .027, lane, yaw, -.04],
    [75, 1.21, depth, lane, yaw, .075],
  ].map(([frame, ...pose]) => [frame + delay, ...pose]);
  const options = {id, source: 'temporary-tank', destination: 'display-tank', fps,
    phases, keys, held, active};
  const trial = defineEntityTransition(options);
  const contact = measureContact({
    id: 'entry-' + id, entity: id, from: phases.transit, to: phases.settle,
    samplePoint: frame => mouthAt(trial.at(frame)),
    signedDistance: ([, y]) => y - destination.level,
    contains: inMouth,
  });
  if (!contact) throw new Error('The koi mouth must cross the display tank surface');
  const event = {id: contact.id, entity: id, frame: contact.frame, at: contact.at};
  return {pattern, event, transition: defineEntityTransition({
    ...options, enteringContact: {...event, frame: phases.enter},
  })};
}

const actors = [
  koi({id: 'red', delay: 0, lane: -.105, start: -1.02, heldDepth: -.19, depth: -.25, pattern: 'kohaku'}),
  koi({id: 'gold', delay: 26, lane: .115, start: -1.33, heldDepth: -.24, depth: -.42, pattern: 'ogon'}),
];

export const transfers = actors.map(({transition: {id, boundaries}}) => ({id, boundaries}));
export const events = actors.map(({event}) => event);
export function sample(frame) {
  return actors.map(({pattern, transition}, index) => {
    const row = transition.at(frame);
    return {...row, pattern, pose: {
      pitch: row.pitch, phase: frame * .44 + index * 1.8,
      bend: .12 + .072 * Math.min(row.speed / 2, 1),
      effort: .46, finSpread: .74, mouth: .15,
    }};
  });
}
