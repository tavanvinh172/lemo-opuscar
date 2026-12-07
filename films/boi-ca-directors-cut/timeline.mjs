import {sampleCharacter} from '../../framework/lemo-animation/runtime/characters/catalog.mjs';
import {flightHeading, flightStance, flightWings, flightWindow, kingfisherBillGrip} from '../../framework/lemo-animation/runtime/characters/kingfisher/flight.mjs';
import {createBranch} from '../../framework/lemo-animation/runtime/environments/branch.mjs';
import {motionCurve} from '../../framework/lemo-animation/runtime/interaction/motion-curve.mjs';
import {heldAnchor, heldReaction} from '../../framework/lemo-animation/runtime/interaction/held-anchor.mjs';
import {waterCrossing} from '../../framework/lemo-animation/runtime/interaction/water-contact.mjs';
import {mix, smooth, TAU} from '../../framework/lemo-animation/runtime/mesh.mjs';

export const fps = 24;
export const frames = 36 * fps;
export const branch = createBranch({points: [
  [-3.22,1.25,-1.24], [-2.53,1.39,-.64], [-1.69,1.34,-.36],
  [-1.22,1.31,-.28], [-.75,1.29,-.31], [-.49,1.23,-.19],
], radius: .099});
const branchAt = distance => {
  const {center, normal} = branch.at(distance);
  return center.clone().addScaledVector(normal, branch.radius).toArray();
};
export const perch = branchAt(2.11);
export const planted = [branchAt(2.23), branchAt(1.99)];
export const perchAxis = branch.at(2.11).forward.toArray();
export const rest = [perch[0] - .02, perch[1] + .425, perch[2]];
export const catchAt = 16.62;
export const land = [[23.72, 24.01], [23.84, 24.16]];
const release = [[14.41, 14.57], [14.34, 14.53]];
const atRest = (time, x = 0, y = 0, z = 0) => [time, rest[0] + x, rest[1] + y, rest[2] + z];

export const path = motionCurve([
  atRest(0), atRest(4), atRest(6.1,.023,-.025), atRest(8,.046,-.053),
  atRest(12.5,.046,-.053), atRest(13.9,-.045,-.112), atRest(14.30,-.093,-.13),
  atRest(14.60,.17,.025,.045), [14.98,-.64,1.91,.01], [15.34,-.31,1.62,.095],
  [15.76,.06,.89,.18], [16.15,.39,-.23,.27], [16.53,.62,-.78,.34],
  [16.96,.88,-.81,.43], [17.40,1.11,-.54,.59], [17.83,1.41,.34,.71],
  [18.47,1.78,1.13,.86], [19.1,1.89,1.63,1.12], [19.78,1.54,2.02,1.41],
  [20.54,.71,2.17,1.55], [21.25,-.31,2.18,1.38], [22.18,-1.40,2.14,.97],
  [22.93,-1.83,2.07,.39], [23.45,-1.63,2.04,-.18], atRest(24.13,0,-.02),
  atRest(24.38,.012,-.082), atRest(24.72), atRest(26.2), atRest(27.6,.045,-.045),
  atRest(28.65,.012,-.006), atRest(30.15,-.04,.026), atRest(32.4), atRest(36),
]);
const acting = motionCurve([
  // time, body pitch, head pitch, head yaw, heading guide
  [0,.14,-.07,.18,0], [3,.13,-.09,.05,0], [4.65,.13,-.11,-.06,0],
  [6.15,.04,-.32,-.13,0], [8,-.10,-.37,-.13,0], [12.5,-.10,-.37,-.13,0],
  [13.95,-.04,-.27,-.11,0], [14.43,.26,-.09,-.06,-.10], [14.92,.11,-.14,0,-.14],
  [15.33,-.46,-.17,0,-.22], [15.82,-.94,-.09,0,-.27], [16.26,-1.04,-.05,0,-.26],
  [16.62,-.13,-.09,0,-.31], [17.10,.25,-.01,0,-.50], [17.68,.75,-.03,0,-.53],
  [18.37,.44,-.05,0,-.65], [19.16,.30,-.05,0,-1.57], [20.04,.21,-.06,0,-2.85],
  [21.22,.12,-.08,-.02,-3.59], [22.31,.06,-.14,-.04,-4.12], [23.18,.23,-.17,-.05,-5.31],
  [23.70,.43,-.19,-.02,-6.16], [24.12,.35,-.16,0,-TAU],
  [24.42,.12,-.10,-.03,-TAU], [25.2,.15,-.11,-.05,-TAU],
  [26.74,.03,-.24,-.10,-TAU], [27.66,-.05,-.33,-.06,-TAU],
  [28.05,.17,.08,.12,-TAU], [28.46,.08,-.08,-.06,-TAU], [29.22,.25,.19,-.02,-TAU],
  [30.12,.33,.58,0,-TAU], [30.84,.33,.63,0,-TAU],
  [31.25,.27,.39,.02,-TAU], [32.2,.16,-.10,.02,-TAU], [36,.14,-.10,-.07,-TAU],
]);

export function birdAt(time) {
  const [pitch, headPitch, headYaw, guide] = acting(time).value;
  const lift = flightWindow(time,14.32,14.72,15.00,15.67);
  const rise = flightWindow(time,16.98,17.74,23.8,24.62);
  const glide = flightWindow(time,19.02,19.46,20.45,21.25);
  const brake = flightWindow(time,22.63,23.60,24.15,24.68);
  const steered = flightWindow(time,14.53,15.05,23.45,23.99);
  const {yaw, bank} = flightHeading(path,time,guide);
  const lean = bank * steered * flightWindow(time,17.7,18.15,23.05,23.88);
  const beatTime = time - 17.36;
  const surge = .18 * Math.sin(beatTime * 2.55);
  const phase = TAU * (3.42 * beatTime + surge);
  const frequency = 3.42 + .18 * 2.55 * Math.cos(beatTime * 2.55);
  const power = rise * (1 - .87 * glide) + .24 * lift;
  const wings = flightWings(time, {phase, frequency, power, fold: Math.min(1, .80 * lift + rise * (.90 + .17 * glide)),
    brake, bank: lean, kick: .42 * lift, wet: flightWindow(time,17.32,17.75,18.2,19.3)});
  const breath = Math.sin(time * 2.6);
  const pose = flightStance({
    art: 'B', position: path(time).value, yaw: mix(guide, yaw, steered), pitch,
    bank: lean, headYaw, headPitch: headPitch + .017 * breath * (1 - steered),
    headRoll: -.38 * lean + .027 * Math.sin(time * 1.85) * (1 - steered),
    breath, wings, flap: 0, follow: 0, spread: 0,
    gape: .18 * flightWindow(time,16.28,16.57,16.66,16.93)
      + .055 * flightWindow(time,16.68,16.99,30.8,31.16)
      + .18 * flightWindow(time,29.50,30.08,30.8,31.16),
    tailPitch: -.16 * pitch + .095 * rise * Math.sin(phase - 1.15) + .08 * brake,
    tailSpread: .22 * rise + .49 * brake + .24 * glide,
  }, {time, planted, axis: perchAxis, release, land});
  return {id:'boi-art', behavior:'perch', pose};
}

const gripOnFish = [.24,.16,0];
const scale = .285;
const catchPosition = kingfisherBillGrip(birdAt(catchAt).pose);
const fishYaw = 2.91;
const catchCenter = heldAnchor(catchPosition, gripOnFish, {scale, rotation: [0,fishYaw,.06]});
const swims = motionCurve([
  [0,2.45,-.57,.31], [8,1.97,-.55,.32], [9.65,1.51,-.65,.37],
  [11.10,1.32,-.56,.46], [12.60,1.20,-.54,.45], [14.95,1.25,-.62,.44],
  [15.83,catchCenter[0]+.35,catchCenter[1]-.04,catchCenter[2]+.12],
  [16.29,catchCenter[0]+.13,catchCenter[1]-.01,catchCenter[2]+.04],
  [catchAt,...catchCenter],
]);

export function preyAt(time, {pose}) {
  const held = time >= catchAt;
  const reaction = heldReaction(time - catchAt, {frequency: 5.3, decay: .99});
  const twitch = heldReaction(time - 27.95, {frequency: 4.6, decay: 4.2});
  const hang = smooth(catchAt,catchAt+.57,time);
  const align = smooth(28.1,30.15,time);
  const swallow = smooth(30.26,30.95,time);
  const turn = smooth(catchAt,catchAt+.45,time);
  // An unwrapped bird yaw keeps the carry orientation continuous across the return arc.
  const carried = fishYaw + (pose.yaw - acting(catchAt).value[3]) * turn + .29 * reaction.swing + .11 * twitch.swing;
  const yaw = held ? mix(carried,pose.yaw+Math.PI,align) : fishYaw;
  const pitch = held ? mix(mix(.06,1.03,hang) + .38 * reaction.twist + .16 * twitch.twist,
    -.8*(pose.pitch + pose.headPitch), align) : .06 + .08 * Math.sin(time * 1.6) * (1 - smooth(15.6,catchAt,time));
  const size = scale * (1 - swallow);
  const anchor = kingfisherBillGrip(pose,mix(.79,.06,swallow));
  const center = held ? heldAnchor(anchor,gripOnFish,{scale:size,rotation:[0,yaw,pitch]}) : swims(time).value;
  const effort = held ? Math.min(1,.43 * (1-hang) + .93 * reaction.envelope + .64 * twitch.envelope) * (1 - swallow)
    : .43 + .20 * flightWindow(time,15.45,15.95,16.12,catchAt);
  const fish = sampleCharacter('archer',{behavior:'glide',frame:time*fps,
    params:{position:[0,0,0],yaw,pitch,effort,clock:time}});
  const phase = time < 27.95 ? reaction.phase : heldReaction(27.95-catchAt,{frequency:5.3}).phase+twitch.phase;
  fish.pose.phase = held ? catchAt*9.4+phase : time*9.4;
  fish.pose.finEffort = held ? Math.min(1,1-turn+reaction.envelope+twitch.envelope) : 1;
  return {size, center, fish, held, anchor, gripOnFish};
}

const bill = time => kingfisherBillGrip(birdAt(time).pose,.998);
export const splashes = [
  {...waterCrossing(bill,15.7,16.3),strength:1},
  {...waterCrossing(bill,17.0,17.85,{direction:'up'}),strength:.66},
];
