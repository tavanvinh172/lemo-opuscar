// Film geometry for "Lớn hơn chiếc bể".
// Everything here is a pure function of the film frame: the tanks, the pond, the koi routes and
// the construction state. The render and the QA scripts call the same functions.
import {defineEntityTransition} from '../../framework/lemo-animation/runtime/interaction/entity-transition.mjs';
import {defineConstruction} from '../../framework/lemo-animation/runtime/environments/production/construction.mjs';
import {measureContact} from '../../framework/lemo-animation/runtime/interaction/contact-event.mjs';
import {sampleCharacter} from '../../framework/lemo-animation/runtime/characters/catalog.mjs';
import {fps, koiScaleAt, smooth, mix, pondStageAt,
  filterAt, airAt, jump, release, surfaceBeat, swap, build, beats} from './timeline.mjs';

const TAU = Math.PI * 2;
const clamp01 = value => Math.min(1, Math.max(0, value));

// ---------------------------------------------------------------- world

export const WORLD = {
  wall: {z: 0, thickness: 0.18, height: 2.8},
  window: {x0: 0.28, x1: 1.72, y0: 0.78, y1: 2.02},
  room: {backZ: -4.2, halfX: 4.2},
  cabinet: {x: 1.0, z: -1.55, w: 1.02, d: 0.55, h: 0.92},
  smallTank: {w: 0.72, d: 0.34, h: 0.36, y: 0.92, water: 1.22},
  largeTank: {w: 1.12, d: 0.50, h: 0.46, y: 0.92, water: 1.32},
  tub: {x: 2.18, z: -1.28, w: 0.72, d: 0.42, h: 0.24},
  pond: {x: 0.1, z: 3.3, w: 3.2, d: 2.2, floor: -1.14, surface: 0.06},
};

export const tankTopAt = frame => 0.92;
// The small tank is lifted out, the large tank is lowered into the same footprint.
export function smallTankTransform(frame) {
  const lift = smooth(swap.lift[0], swap.lift[1], frame);
  return {x: -1.85 * lift, y: 0.55 * lift, z: 0.15 * lift, tilt: 0.30 * lift, visible: frame < swap.lift[1]};
}
export function largeTankTransform(frame) {
  const drop = smooth(swap.drop[0], swap.drop[1], frame);
  return {x: 0, y: 1.25 * (1 - drop), z: 0, visible: frame >= swap.drop[0]};
}
export function largeTankWater(frame) {
  return mix(0.98, WORLD.largeTank.water, smooth(swap.refill[0], swap.refill[1], frame));
}

const ground = point => point[1];
const basin = ([x, , z]) => Math.hypot((x - WORLD.pond.x) / 1.62, (z - WORLD.pond.z) / 1.14) < 1;
export const POND_HOSE = {outlet: [1.20, .34, 2.92], landing: [1.10, 3.05]};
export const pondConstruction = defineConstruction([
  {id: 'dig', kind: 'excavation', start: build.dig[0], end: build.dig[1], tool: {
    id: 'shovel', signedDistance: ground, contains: basin, keys: [
      [build.dig[0], 1.14, .10, 2.75], [build.dig[0]+3, 1.07, -.03, 2.76],
      [build.dig[0]+13, .93, -.26, 2.72], [build.dig[0]+20, 1.30, .22, 2.61],
      [build.dig[0]+29, 1.08, -.43, 2.96], [build.dig[1], 1.22, .18, 2.70],
    ],
  }},
  {id: 'liner', kind: 'layer-installation', start: build.liner[0], end: build.liner[1], requires: ['dig'], tool: {
    id: 'liner-roll', signedDistance: point => point[1]-WORLD.pond.floor, contains: basin, keys: [
      [build.liner[0], -.91, -.94, 2.84], [build.liner[0]+3, -.83, WORLD.pond.floor-.01, 2.84],
      [build.liner[1], .88, WORLD.pond.floor-.01, 2.84],
    ],
  }},
  {id: 'fill', kind: 'filling', start: build.fill[0], end: build.fill[1], requires: ['liner'], tool: {
    id: 'hose-stream', signedDistance: point => point[1]-WORLD.pond.floor-.05, contains: basin, keys: [
      [build.fill[0], ...POND_HOSE.outlet], [build.fill[0]+4, POND_HOSE.landing[0], WORLD.pond.floor+.045, POND_HOSE.landing[1]],
      [build.fill[1], POND_HOSE.landing[0], WORLD.pond.floor+.045, POND_HOSE.landing[1]],
    ],
  }},
]);

export function pondStateAt(frame) {
  const stage = pondStageAt(frame);
  const construction = pondConstruction.at(frame);
  const sink = mix(-0.02, WORLD.pond.floor, construction.dig.progress);
  const hasWater = construction.fill.contact !== null;
  const level = hasWater ? mix(sink + 0.05, WORLD.pond.surface, construction.fill.progress) : null;
  return {stage, holeFloor: stage === 'lawn' || stage === 'outline' ? 0 : sink,
    liner: construction.liner.progress, fill: construction.fill.progress, level, construction,
    filter: filterAt(frame), air: airAt(frame)};
}

export const FISH = [
  {id: 'kohaku', pattern: 'kohaku', phase: 0.0, speed: 0.92, y: 0.004, scale: 1.0},
  {id: 'showa', pattern: 'showa', phase: 2.15, speed: 0.84, y: -0.014, scale: 1.03},
  {id: 'ogon', pattern: 'ogon', phase: 4.30, speed: 1.0, y: 0.012, scale: 0.97},
];

const waters = {
  small: {cx: 1.0, cz: -1.55, rx: 0.165, rz: 0.092, y: 1.16},
  tub: {cx: 2.18, cz: -1.28, rx: 0.20, rz: 0.105, y: 0.155},
  large: {cx: 1.0, cz: -1.55, rx: 0.32, rz: 0.145, y: 1.17},
  pond: {cx: 0.1, cz: 3.3, rx: 1.18, rz: 0.80, y: -0.30},
};

function loopAt(water, u) {
  const x = water.cx + water.rx * Math.cos(u), z = water.cz + water.rz * Math.sin(u);
  const dx = -water.rx * Math.sin(u), dz = water.rz * Math.cos(u);
  return {x, z, yaw: Math.atan2(-dz, dx)};
}

// The gasping kohaku is parked at the front-left corner, facing the room so the macro can find
// the eye and the mouth breaking the surface.
export const GASP = {x: 0.94, z: -1.47, y: 1.20, yaw: Math.PI - 0.15};

export function fishWaterAt(frame) {
  if (frame < swap.tub[0]) return 'small';
  if (frame < swap.tub[1]) return 'tub';
  if (frame < beats.releaseShot[0]) return 'large';
  return 'buckets';
}

function surfacePoint(index, frame) {
  const drift = smooth(surfaceBeat.start, surfaceBeat.end, frame);
  const x = [0.52, 0.94, 1.30][index] + 0.03 * Math.sin(frame * 0.021 + index * 2.1) + 0.05 * drift;
  const z = [3.02, 3.22, 2.94][index] + 0.02 * Math.sin(frame * 0.017 + index);
  return {x, y: 0.035 + 0.008 * Math.sin(frame * 0.06 + index * 1.7), z,
    yaw: -Math.PI / 2 + [0.26, -0.12, 0.08][index]};
}

export const RELEASE_BUCKET = {x: 2.04, z: 3.48, radius: .415, height: .48};

export function releaseBucketAt(frame) {
  const pour = smooth(release.start - 12, release.start + 10, frame) *
    (1 - smooth(release.start + 39, release.start + 63, frame));
  return {position: [RELEASE_BUCKET.x - .10 * pour, .25 + .26 * pour, RELEASE_BUCKET.z],
    rotation: 1.30 * pour};
}

function bucketPoint(frame, [x, y, z]) {
  const {position, rotation} = releaseBucketAt(frame);
  return [position[0] + x * Math.cos(rotation) - y * Math.sin(rotation),
    position[1] + x * Math.sin(rotation) + y * Math.cos(rotation), position[2] + z];
}

export function pondFootprint([x, , z]) {
  return Math.hypot((x - WORLD.pond.x) / 1.62, (z - WORLD.pond.z) / 1.14) <= 1;
}

function swimPond(fish, index, frame) {
  const u = frame / fps * fish.speed * .62 + fish.phase;
  const point = loopAt(waters.pond, u);
  const surface = surfacePoint(index, frame);
  const rise = smooth(surfaceBeat.start, surfaceBeat.surface, frame);
  const yawDelta = Math.atan2(Math.sin(surface.yaw - point.yaw), Math.cos(surface.yaw - point.yaw));
  return {position: [mix(point.x, surface.x, rise),
    mix(waters.pond.y + 0.10 * Math.sin(u * 2 + index * 1.4) + fish.y, surface.y, rise),
    mix(point.z, surface.z, rise)], yaw: point.yaw + rise * yawDelta, pitch: 0.40 * rise};
}

function landmark(pose, scale, offset) {
  const {position, yaw, pitch = 0} = pose;
  const [x, y, z] = position;
  return [x + Math.cos(yaw) * Math.cos(pitch) * scale * offset,
    y + Math.sin(pitch) * scale * offset, z - Math.sin(yaw) * Math.cos(pitch) * scale * offset];
}

function releaseContact(id, sample, from, to) {
  return measureContact({id: 'pond-entry-' + id, entity: id, from, to,
    samplePoint: frame => landmark(sample(frame), koiScaleAt(frame) * FISH.find(fish => fish.id === id).scale, 0.94),
    signedDistance: (point, frame) => point[1] - pondStateAt(frame).level, contains: pondFootprint});
}

export const pondTransfers = release.fish.map((id, index) => {
  const fish = FISH.find(item => item.id === id);
  const start = release.start + index * release.stagger;
  const slot = [-.12, 0, .12][index];
  const finish = start + 46;
  const yaw = Math.PI - (index - 1) * .16;
  const held = frame => ({position: bucketPoint(frame, [-.065, -.06, slot]),
    yaw: Math.PI, pitch: -releaseBucketAt(frame).rotation});
  const active = frame => swimPond(fish, FISH.indexOf(fish), frame);
  const phases = {exit: start, transit: start + 12, enter: start + 19, settle: start + 27, active: finish};
  const lip = bucketPoint(phases.transit, [-.03, .49, slot]);
  const keys = [
    [start, ...held(start).position, yaw, held(start).pitch],
    [start + 7, ...bucketPoint(start + 7, [-.065, .12, slot]), yaw, -releaseBucketAt(start + 7).rotation],
    [phases.transit, ...lip, yaw, -1.14],
    [start + 17, 1.42, .30, RELEASE_BUCKET.z + slot, yaw, -.67],
    [start + 22, 1.26, .045, RELEASE_BUCKET.z + slot, yaw, -.62],
    [phases.settle, 1.15, -.17, RELEASE_BUCKET.z + slot, yaw, -.43],
    [start + 35, 1.04, -.27, RELEASE_BUCKET.z + slot + .12, yaw - .32, -.15],
    [finish, ...active(finish).position, active(finish).yaw, 0],
  ];
  const options = {id, source: 'buckets', destination: 'pond', fps, phases, keys, held, active};
  const route = defineEntityTransition(options);
  const contact = releaseContact(id, route.at, phases.transit, phases.settle);
  if (!contact) throw new Error('Koi did not reach the pond: ' + id);
  return defineEntityTransition({...options, phases: {...phases, enter: contact.frame}, enteringContact: contact});
});

export function koiAt(frame) {
  const waterId = fishWaterAt(frame);
  const scaleBase = koiScaleAt(waterId === 'large' ? Math.min(frame, beats.windowOut[1] - 1) : frame);
  const fishes = FISH.map((fish, index) => {
    const base = {id: fish.id, pattern: fish.pattern, scale: scaleBase * fish.scale,
      visible: true, owner: waterId, behavior: 'swim', pose: null, position: null, yaw: 0};
    if (waterId === 'small') {
      const u = frame / fps * fish.speed * 0.85 + fish.phase;
      const point = loopAt(waters.small, u);
      base.position = [point.x, waters.small.y + fish.y, point.z];
      base.yaw = point.yaw;
      base.behavior = 'swim';
    } else if (waterId === 'tub') {
      const u = frame / fps * (0.55 + index * 0.05) + fish.phase;
      const point = loopAt(waters.tub, u);
      base.position = [point.x, waters.tub.y + fish.y * 0.5, point.z];
      base.yaw = point.yaw;
      base.behavior = 'hover';
    } else if (waterId === 'large') {
      const u = frame / fps * fish.speed * 0.62 + fish.phase;
      const point = loopAt(waters.large, u);
      base.position = [point.x, waters.large.y + fish.y, point.z];
      base.yaw = point.yaw;
      base.behavior = 'swim';
    } else if (waterId === 'buckets') {
      const transfer = pondTransfers.find(route => route.id === fish.id).at(frame);
      Object.assign(base, transfer);
      base.behavior = frame >= surfaceBeat.surface ? 'surface' :
        transfer.state === 'CONTAINED' ? 'hover' : 'swim';
    }
    // S03 acting overrides: one gasps at the corner, one feeds low, one paces.
    if (base.id === 'kohaku' && frame >= beats.crowd[0] && frame < beats.crowd[1]) {
      base.position = [GASP.x + 0.012 * Math.sin(frame * 0.03), GASP.y, GASP.z];
      base.yaw = GASP.yaw;
      base.behavior = 'surface';
    }
    if (base.id === 'showa' && frame >= beats.crowd[0] && frame < beats.crowd[1]) {
      base.position = [1.22 + 0.02 * Math.sin(frame * 0.04), 1.045, -1.60];
      base.yaw = -0.1 + 0.2 * Math.sin(frame * 0.012);
      base.behavior = 'feed';
    }
    if (base.id === 'ogon' && frame >= beats.crowd[0] && frame < beats.crowd[1]) {
      const u = frame / fps * 0.7 + fish.phase;
      const point = loopAt(waters.small, u);
      base.position = [point.x, waters.small.y - 0.02, point.z];
      base.yaw = point.yaw;
      base.behavior = 'swim';
    }
    // The jump: a single arc above the rim, then back into the water.
    if (base.id === jump.fish && frame >= jump.start && frame < jump.end) {
      const u = clamp01((frame - jump.start) / (jump.end - jump.start));
      const blend = smooth(0, .22, u) * (1 - smooth(.78, 1, u));
      const height = Math.sin(Math.PI * u);
      const arc = [1.22 - 0.05 * u, 1.26 + 0.14 * height, -1.58 + 0.02 * height];
      base.position = base.position.map((value, axis) => mix(value, arc[axis], blend));
      base.yaw += Math.atan2(Math.sin(-Math.PI / 2 - base.yaw), Math.cos(-Math.PI / 2 - base.yaw)) * blend;
      base.behavior = 'jump';
      base.pitch = blend * 0.55 * (1 - 2 * u);
    }
    const params = {heading: base.yaw, speed: 0.9, effort: base.behavior === 'hover' ? 0.3 : undefined};
    if (base.id === jump.fish && frame >= jump.start && frame < jump.end) {
      params.pitch = base.pitch;
      params.effort = 1.0;
    }
    if (base.behavior === 'surface') params.pitch = 0.40;
    const sample = sampleCharacter('koi', {behavior: base.behavior, frame, fps, params});
    const pose = {...sample.pose, yaw: base.yaw};
    if (base.pitch !== undefined) pose.pitch = base.pitch;
    return {...base, pose};
  });
  return fishes;
}

// ---------------------------------------------------------------- landmarks and events

export function landmarksAt(frame) {
  const fish = Object.fromEntries(koiAt(frame).map(item => {
    const pose = {...item, pitch: item.pose.pitch};
    return [item.id, {position: item.position, nose: landmark(pose, item.scale, .94),
      tail: landmark(pose, item.scale, -1.10), scale: item.scale}];
  }));
  return {fish, pondSurface: WORLD.pond.surface};
}

const renderedNose = (id, frame) => {
  const fish = koiAt(frame).find(item => item.id === id);
  return landmark({...fish, pitch: fish.pose.pitch}, fish.scale, .94);
};

export function measurePondEntries() {
  return pondTransfers.map(route => releaseContact(route.id,
    frame => koiAt(frame).find(item => item.id === route.id), route.boundaries[1], route.boundaries[3]));
}

const jumpSplash = measureContact({id: 'tank-reentry', entity: jump.fish,
  from: jump.apex, to: jump.end, samplePoint: frame => renderedNose(jump.fish, frame),
  signedDistance: (point, frame) => point[1] - largeTankWater(frame),
  contains: ([x, , z]) => Math.abs(x - WORLD.cabinet.x) < .54 && Math.abs(z - WORLD.cabinet.z) < .24});
const surfacePlips = FISH.map(({id}) => measureContact({id: 'pond-surface-' + id, entity: id,
  from: surfaceBeat.start, to: surfaceBeat.end - 1, samplePoint: frame => renderedNose(id, frame),
  signedDistance: (point, frame) => pondStateAt(frame).level - point[1], contains: pondFootprint})).filter(Boolean);

export const waterEvents = {jumpSplash, releaseSplashes: pondTransfers.map(route => route.at(route.boundaries[2]).contact),
  surfacePlips};

// ---------------------------------------------------------------- construction props

export const pondProps = frame => {
  const stage = pondStageAt(frame);
  return {
    stage,
    rope: stage === 'outline',
    shovel: stage === 'dig',
    wheelbarrow: stage === 'dig' || stage === 'liner',
    linerRoll: stage === 'dig' || stage === 'liner',
    hose: stage === 'fill',
    buckets: frame >= build.fill[0] && frame < beats.releaseShot[0],
    releaseBucket: frame >= beats.releaseShot[0] && frame < beats.releaseShot[1],
    depthStick: stage === 'fill' || stage === 'full',
    filter: filterAt(frame) > 0,
    air: airAt(frame) > 0,
  };
};
