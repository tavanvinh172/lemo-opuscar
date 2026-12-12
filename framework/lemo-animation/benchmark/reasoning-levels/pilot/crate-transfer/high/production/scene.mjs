import {defineEntityTransition} from '../framework/runtime/interaction/entity-transition.mjs';
import {measureContact} from '../framework/runtime/interaction/contact-event.mjs';
import {motionCurve} from '../framework/runtime/interaction/motion-curve.mjs';

export const cargoSize = [.35, .36, .34];
export const trayFloor = -.333;
export const crateFloor = -.32;
export const opening = {left: .9, right: 1.6, halfDepth: .30, height: 0};
export const rail = {height: 1.57, depth: -.65, guideBottom: 1.43};

const source = 'tray';
const destination = 'crate';
const entity = 'cargo';
const trayX = -1.33;
const crateX = (opening.left + opening.right) / 2;
const halfHeight = cargoSize[1] / 2;
const sourcePosition = [trayX, trayFloor + halfHeight, 0];
const targetPosition = [crateX, crateFloor + halfHeight, 0];
const phases = {exit: 25, transit: 40, enter: 80.5, settle: 88, active: 104};
const frontBottomEdge = [0, -halfHeight, cargoSize[2] / 2];

export function mouthAt(row) {
  return row.position.map((coordinate, axis) => coordinate + frontBottomEdge[axis]);
}

const transition = defineEntityTransition({
  id: entity, source, destination, fps: 24, phases,
  held: () => ({position: sourcePosition}),
  active: () => ({position: targetPosition}),
  keys: [
    [phases.exit, ...sourcePosition],
    [36, trayX, .32, 0],
    [40, -1.27, .44, 0],
    [49, -.66, .55, 0],
    [65, 1.14, .55, 0],
    [70, crateX, .53, 0],
    [76, crateX, .40, 0],
    [phases.enter, crateX, halfHeight + opening.height, 0],
    [phases.settle, ...targetPosition],
    [phases.active, ...targetPosition],
  ],
  enteringContact: {id: 'entry-' + entity, entity, frame: phases.enter, at: [crateX, 0, frontBottomEdge[2]]},
});

export const transfers = [{id: entity, boundaries: transition.boundaries}];

export const events = [measureContact({
  id: 'entry-' + entity, entity, from: phases.transit, to: phases.settle, step: .125,
  samplePoint: frame => mouthAt(transition.at(frame)),
  signedDistance: ([, y]) => y - opening.height,
  contains: ([x, , z]) => x >= opening.left && x <= opening.right && Math.abs(z) <= opening.halfDepth,
})].map(({id, entity, frame, at}) => ({id, entity, frame, at}));

const wristLift = motionCurve([[5, .63], [19, 0], [95, 0], [104, .72]]);
const openGap = .296;
const closedGap = cargoSize[0] / 2 + .034 + .016;
const jawGap = motionCurve([[16, openGap], [24, closedGap], [88, closedGap], [95, openGap]]);

const fixed = (id, position, owner = null) => ({id, position, owner, visible: true, state: 'FIXED'});
const set = [
  fixed('bench', [.015, -.48, 0]),
  fixed('gantry', [0, 0, 0]),
  fixed(source, [trayX, trayFloor, 0]),
  fixed(destination, [crateX, opening.height, 0]),
];

export function sample(frame) {
  const cargo = transition.at(frame);
  const [x, y, z] = cargo.position;
  const wrist = y + .36 + wristLift(frame).value[0];
  const reach = rail.guideBottom - wrist - .035;
  const [gap] = jawGap(frame).value;
  const state = frame < 16 ? 'APPROACH' : frame < 24 ? 'GRIP' :
    frame < phases.settle ? 'HOLD' : frame < 95 ? 'RELEASE' : 'RETRACT';
  const moving = (id, position, owner, extra) => ({id, position, owner, visible: true, state, ...extra});
  return [
    ...set, cargo,
    moving('carriage', [x, rail.height, rail.depth], 'gantry'),
    moving('piston', [x, rail.guideBottom - reach / 2, z], 'carriage', {reach}),
    moving('gripper', [x, wrist, z], 'piston'),
    moving('jaw-left', [x - gap, wrist - .18, z], 'gripper'),
    moving('jaw-right', [x + gap, wrist - .18, z], 'gripper'),
  ];
}
