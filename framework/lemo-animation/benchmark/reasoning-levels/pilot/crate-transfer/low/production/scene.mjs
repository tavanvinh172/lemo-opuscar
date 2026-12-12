import {defineEntityTransition} from '../framework/runtime/interaction/entity-transition.mjs';
import {measureContact} from '../framework/runtime/interaction/contact-event.mjs';
import {motionCurve} from '../framework/runtime/interaction/motion-curve.mjs';

export const cargoSize = [.29, .28, .29];
export const opening = {left: .9, right: 1.6, front: .30, rim: 0};
export const railY = 1.62;

const phases = {exit: 19, transit: 31, enter: 76.5, settle: 88, active: 102};
const initial = {position: [-1.25, -.10, 0]};
const resting = {position: [1.25, -.19, 0]};
const halfHeight = cargoSize[1] / 2;
const cargo = defineEntityTransition({
  id: 'cargo', source: 'tray', destination: 'crate', fps: 24, phases,
  held: () => initial,
  active: () => resting,
  keys: [
    [19, ...initial.position],
    [31, -1.25, .33, 0],
    [39, -1.25, .57, 0],
    [65, 1.25, .57, 0],
    [76.5, 1.25, halfHeight, 0],
    [88, ...resting.position],
    [102, ...resting.position],
  ],
});

export function mouthAt(row) {
  const [x, y, z] = row.position;
  return [x, y - halfHeight, z];
}

export const transfers = [{id: cargo.id, boundaries: cargo.boundaries}];
const entry = measureContact({
  id: 'entry-cargo', entity: cargo.id,
  from: phases.transit, to: phases.settle,
  samplePoint: frame => mouthAt(cargo.at(frame)),
  signedDistance: ([, y]) => y - opening.rim,
  contains: ([x, , z]) => x >= opening.left && x <= opening.right && Math.abs(z) <= opening.front,
});
export const events = [{id: entry.id, entity: entry.entity, frame: entry.frame, at: entry.at}];

const approach = motionCurve([[0, .53], [6, .53], [16, 0], [19, 0]]);
const withdraw = motionCurve([[88, 0], [96, 0], [113, .72], [119, .72]]);
const jawMotion = motionCurve([[0, .245], [15, .245], [19, .17], [88, .17], [96, .245]]);
const fixed = [
  {id: 'floor', position: [0, -.99, 0]},
  {id: 'bench', position: [0, -.54, 0]},
  {id: 'gantry', position: [0, railY, 0]},
  {id: 'tray', position: [-1.25, -.24, 0]},
  {id: 'crate', position: [1.25, opening.rim, 0]},
].map(row => ({...row, visible: true, owner: null, state: 'FIXED'}));

export function sample(frame) {
  const load = cargo.at(frame);
  const [x, y, z] = load.position;
  const offset = approach(frame).value[0] + withdraw(frame).value[0];
  const gripper = {
    id: 'gripper', position: [x, y + .22 + offset, z],
    jaw: jawMotion(frame).value[0], visible: true, owner: null,
    state: frame < phases.exit ? 'APPROACH' : frame < phases.settle ? 'CARRY' : 'RELEASE',
  };
  return [...fixed, load, gripper];
}
