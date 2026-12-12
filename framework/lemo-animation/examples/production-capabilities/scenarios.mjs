import {defineEntityTransition} from '../../runtime/interaction/entity-transition.mjs';
import {measureContact} from '../../runtime/interaction/contact-event.mjs';
import {motionCurve} from '../../runtime/interaction/motion-curve.mjs';
import {defineConstruction, constructionKinds} from '../../runtime/environments/production/construction.mjs';
import {checkMotionContinuity} from '../../runtime/qa/motion-continuity.mjs';

const fps = 24;
const pose = position => ({position});
const tank = {source: 'transport tank', destination: 'display tank',
  points: [[0,-.3,0],[0,.25,0],[.55,.42,0],[1,.03,0],[1.12,-.25,0],[1.40,-.32,0]],
  signedDistance: ([, y]) => y, contains: ([x]) => x > .85 && x < 1.5};
const burrow = {source: 'shelter', destination: 'burrow',
  points: [[0,0,0],[.35,0,0],[.7,0,0],[1.05,0,0],[1.25,-.19,0],[1.7,-.36,0]],
  signedDistance: ([x]) => 1-x, contains: ([, y, z]) => Math.hypot(y,z) < .21};
const crate = {source: 'tray', destination: 'crate',
  points: [[0,.1,0],[0,.58,0],[.6,.64,0],[1.2,.57,0],[1.33,.16,0],[1.36,.14,0]],
  signedDistance: ([,y]) => y-.20, contains: ([x,,z]) => x > 1 && Math.abs(z) < .2};

export const transferCases = [
  {id: 'fish-a', configuration: tank, offset: 0},
  {id: 'fish-b', configuration: tank, offset: 4},
  {id: 'snake', configuration: burrow, offset: 0},
  {id: 'cargo', configuration: crate, offset: 0},
].map(({id, configuration, offset}) => {
  const {points, source, destination, contains, signedDistance} = configuration;
  const stamps = [0,8,14,23,32,42].map(frame => frame + offset);
  const keys = points.map((point, index) => [stamps[index], ...point]);
  const route = motionCurve(keys);
  const sample = frame => route(frame).value;
  const landmark = frame => sample(frame).map((value, axis) =>
    value + (id === 'snake' && axis === 0 ? .10 : id === 'cargo' && axis === 1 ? -.06 : 0));
  const contact = measureContact({id: 'entry-' + id, entity: id, samplePoint: landmark, signedDistance,
    contains, from: stamps[1], to: stamps[4]});
  if (!contact) throw new Error('Expected entry for ' + id);
  const transition = defineEntityTransition({id, source, destination, fps,
    phases: {exit: stamps[0], transit: stamps[1], enter: contact.frame, settle: stamps[4], active: stamps[5]},
    held: () => pose(points[0]), active: () => pose(points.at(-1)), keys, enteringContact: contact});
  return {transition, contact, signedDistance, contains,
    pointAt: frame => transition.at(frame).position.map((value, axis) =>
      value + (id === 'snake' && axis === 0 ? .10 : id === 'cargo' && axis === 1 ? -.06 : 0))};
});

const tools = ['stake', 'spade', 'barrow', 'gravel chute', 'roller', 'hose', 'hoist', 'switch'];
export const construction = defineConstruction(constructionKinds.map((kind, index) => {
  const start = index*12, end = start+12;
  const tool = tools[index];
  return {id: kind, kind, start, end, requires: index ? [constructionKinds[index-1]] : [],
    tool: tool ? {id: tool, keys: [[start,index,.5,0],[start+4,index,-.05,0],[end,index,-.05,0]],
      signedDistance: point => point[1], contains: ([x,,z]) => Math.abs(x-index) < .05 && Math.abs(z) < .05} : null};
}));

export function transitionBenchmark() {
  const transitions = transferCases.map(item => item.transition);
  const measured = transferCases.map(({transition, pointAt, signedDistance, contains, contact}) =>
    measureContact({id: contact.id, entity: transition.id, from: transition.boundaries[1], to: transition.boundaries[3],
      samplePoint: pointAt, signedDistance, contains}));
  const qa = checkMotionContinuity({from: -4, to: 49, fps, maxStep: .18,
    sample: frame => transitions.map(transition => transition.at(frame)), transitions,
    contacts: measured, events: transferCases.map(item => item.contact)});
  return {...qa, contacts: measured.map(({entity, frame, at}) => ({entity, frame, at})),
    construction: construction.contacts.map(({id, frame, at}) => ({id, frame, at}))};
}
