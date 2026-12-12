import {defineEntityTransition} from '../framework/runtime/interaction/entity-transition.mjs';
import {measureContact} from '../framework/runtime/interaction/contact-event.mjs';
import {defineLandmarks} from '../framework/runtime/interaction/landmarks.mjs';
import {smooth as smoothstep} from '../framework/runtime/mesh.mjs';
import {koiBehaviors} from '../framework/runtime/characters/koi/behaviors.mjs';

export const fps = 24;
export const tanks = {
  source: {id: 'temporary-tank', x: -.98, width: .70, depth: .60, level: 0},
  destination: {id: 'display-tank', x: 1.25, width: .70, depth: .60, level: 0},
};

const {source, destination} = tanks;
const scale = .235;

function inMouth(tank, [x, , z]) {
  return Math.abs(x - tank.x) <= tank.width / 2 && Math.abs(z) <= tank.depth / 2;
}

const koiLandmarks = defineLandmarks({
  // Center of the visible mouth disk on the koi rig.
  mouth: ({scale}) => [.950 * scale, -.028 * scale, 0],
});

export function mouthAt(row) {
  return koiLandmarks(row).mouth;
}

function createTransfer(id, offset, z, pattern) {
  const gold = id === 'gold';
  const phases = {exit: 10 + offset, transit: 22 + offset, enter: 41.5 + offset,
    settle: 54 + offset, active: 66 + offset};
  const entryYaw = gold ? .14 : -.14;
  const entryPitch = -1.04;
  const held = frame => ({
    position: [-.978 + .025 * Math.sin(frame * .16 + offset), -.265 + .018 * Math.sin(frame * .19 + offset), z],
    yaw: gold ? .27 : -.24,
    pitch: .08 + .07 * Math.cos(frame * .16 + offset),
  });
  const active = frame => {
    const t = (frame - phases.active) / fps;
    return gold ? {
      position: [1.222 - .037 * Math.sin(t * 2.7), -.202 + .022 * Math.sin(t * 3), -.111 + .016 * Math.sin(t * 2)],
      yaw: Math.PI + .10 + .21 * Math.sin(t * 2.1),
      pitch: .065 * Math.cos(t * 3),
    } : {
      position: [1.286 + .047 * Math.sin(t * 2.2), -.425 + .029 * Math.sin(t * 3.4), .125 + .018 * Math.sin(t * 2.6)],
      yaw: -.24 + .24 * Math.sin(t * 2.6),
      pitch: -.06 * Math.cos(t * 3.4),
    };
  };
  const withShape = row => ({...row, scale});
  const entryPosition = [1.362, 0, z].map((component, axis) => (
    component - mouthAt(withShape({yaw: entryYaw, pitch: entryPitch}))[axis]
  ));
  const exitPose = held(phases.exit);
  const endPose = active(phases.active);
  const keys = [
    [10, ...exitPose.position, exitPose.yaw, exitPose.pitch],
    [14, -.975, -.268, z, entryYaw, .55],
    [18, -.949, -.069, z, entryYaw, 1.22],
    [22, -.841, .256, z, entryYaw, .91],
    [27, -.439, .567, z, entryYaw, .52],
    [33, .233, .657, z, entryYaw, -.03],
    [37, .734, .523, z, entryYaw, -.48],
    [41.5, ...entryPosition, entryYaw, entryPitch],
    [45, 1.289, -.080, z, entryYaw, -1.39],
    [49, 1.279, -.323, z, entryYaw, -1.31],
    [54, 1.274, gold ? -.380 : -.427, gold ? -.062 : z, gold ? .58 : -.44, gold ? -.70 : -.20],
    [60, 1.257, gold ? -.270 : -.437, gold ? -.055 : z, gold ? 1.89 : -.32, gold ? .20 : .03],
    [66, ...endPose.position, endPose.yaw, endPose.pitch],
  ].map(([frame, ...pose]) => [frame + offset, ...pose]);

  const config = {id, source: source.id, destination: destination.id, fps, phases, keys, held, active};
  const route = defineEntityTransition(config);
  const contact = measureContact({
    id: 'entry-' + id, entity: id, from: phases.transit, to: phases.settle, step: .125,
    samplePoint: frame => mouthAt(withShape(route.at(frame))),
    signedDistance: ([, y]) => y - destination.level,
    contains: point => inMouth(destination, point),
  });
  if (!contact) throw new Error('Missing water entry for ' + id);
  const {frame, at} = contact;
  const event = {id: contact.id, entity: id, frame, at};
  const launch = measureContact({
    id: 'launch-' + id, entity: id, from: phases.exit, to: phases.transit, step: .125,
    samplePoint: frame => mouthAt(withShape(route.at(frame))),
    signedDistance: ([, y]) => source.level - y,
    contains: point => inMouth(source, point),
  });
  if (!launch) throw new Error('Missing water departure for ' + id);

  const transition = defineEntityTransition({
    ...config, enteringContact: {...event, frame: phases.enter},
  });
  return {
    event, launch: {...launch, direction: 'up'}, transfer: {id, boundaries: transition.boundaries},
    at(frame) {
      const row = transition.at(frame);
      const lift = smoothstep(19, 24, frame - offset);
      const splash = smoothstep(41, 49, frame - offset);
      const effort = .38 + .55 * Math.exp(-((frame - offset - 20) ** 2) / 79);
      const swim = koiBehaviors.swim({frame: frame + offset / 3, fps, params: {effort}});
      const bend = swim.bend * (1 - .34 * lift * (1 - splash));
      return {...row, pattern, scale, pose: {...swim, bend, pitch: row.pitch}};
    },
  };
}

const routes = [createTransfer('red', 0, .128, 'kohaku'), createTransfer('gold', 34, -.128, 'ogon')];
export const transfers = routes.map(route => route.transfer);
export const events = routes.map(route => route.event);
export const departures = routes.map(route => route.launch);

export function sample(frame) {
  return routes.map(route => route.at(frame));
}
