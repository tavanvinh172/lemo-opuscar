import {transitionStates} from '../interaction/entity-transition.mjs';

const delta = (a, b) => a.map((value, axis) => value - b[axis]);
const distance = (a, b) => Math.hypot(...delta(a, b));

// sample(frame) describes the actual rendered instances, including hidden instances.
export function checkMotionContinuity({sample, from, to, fps, maxStep, positionTolerance = .001,
  velocityTolerance = .2, penetrationTolerance = .001, transitions = [], cuts = [],
  clearance = () => [], visibilityEvidence = () => false,
  contacts = [], events = [], contactTolerance = .001, eventWindow = 1}) {
  if (![from, to, fps, maxStep].every(Number.isFinite) || to <= from || fps <= 0 || maxStep <= 0) {
    throw new Error('Motion QA needs a frame range, fps and maximum per-frame movement');
  }
  const issues = [];
  const report = (code, id, frame, detail) => issues.push({code, id, frame, detail});
  const permitsCut = (id, frame) => cuts.some(cut => cut.frame === frame &&
    cut.entities.includes(id) && cut.beforeShot && cut.afterShot &&
    cut.beforeShot !== cut.afterShot && cut.reason?.trim());
  const read = (frame, inspect) => {
    const rows = new Map();
    for (const instance of sample(frame)) {
      if (inspect && rows.has(instance.id)) report('entity-duplication', instance.id, frame);
      rows.set(instance.id, instance);
      if (!inspect) continue;
      for (const {id, gap} of clearance(instance, frame)) {
        if (!Number.isFinite(gap) || gap < -penetrationTolerance) {
          report('object-penetration', instance.id, frame, {obstacle: id, gap});
        }
      }
    }
    return rows;
  };
  const scheduled = transitions.flatMap(transition => transition.boundaries);
  const moments = [...new Set([...Array.from({length: Math.floor(to - from) + 1}, (_, index) => from + index),
    ...scheduled.filter(frame => frame >= from && frame <= to), to])].sort((a, b) => a - b);
  let previous = new Map();
  let previousFrame;
  let maxObservedStep = 0;
  for (const frame of moments) {
    const rows = read(frame, true);
    for (const transition of transitions) {
      const row = rows.get(transition.id);
      if (transition.from !== undefined && frame < transition.from ||
          transition.to !== undefined && frame > transition.to) continue;
      const [exit, transit, enter, settle, active] = transition.boundaries;
      const phase = [exit, transit, enter, settle, active].filter(boundary => frame >= boundary).length;
      if (row?.state !== transitionStates[phase]) {
        report('transition-timing', transition.id, frame, {expected: transitionStates[phase], actual: row?.state});
      }
      const owner = frame < transit ? transition.source : frame < enter ? null : transition.destination;
      if (row?.owner !== owner) report('environment-ownership', transition.id, frame, {expected: owner, actual: row?.owner});
    }
    if (previousFrame !== undefined) {
      for (const id of new Set([...previous.keys(), ...rows.keys()])) {
        const before = previous.get(id), after = rows.get(id);
        if (permitsCut(id, frame)) continue;
        if (Boolean(before?.visible) !== Boolean(after?.visible) &&
            !visibilityEvidence({id, frame, before, after})) {
          report('visibility-discontinuity', id, frame);
        }
        if (!before || !after) continue;
        const step = distance(after.position, before.position);
        maxObservedStep = Math.max(maxObservedStep, step);
        if (step > maxStep * (frame - previousFrame)) report('unexpected-teleportation', id, frame, {step});
      }
    }
    previous = rows;
    previousFrame = frame;
  }
  // One-sided limits from the rendered path. Check declared boundaries and every
  // integer frame so a jump below the broad per-frame movement limit can still fail.
  const epsilon = .001;
  for (const frame of moments.filter(frame => frame > from && frame < to)) {
    const left = read(frame - epsilon, false);
    const right = read(frame + epsilon, false);
    const before = read(frame - 2 * epsilon, false);
    const after = read(frame + 2 * epsilon, false);
    for (const [id, row] of left) {
      if (!right.has(id) || !before.has(id) || !after.has(id) || permitsCut(id, frame)) continue;
      const leftStep = delta(row.position, before.get(id).position);
      const rightStep = delta(after.get(id).position, right.get(id).position);
      const a = row.position.map((value, axis) => value + leftStep[axis]);
      const b = right.get(id).position.map((value, axis) => value - rightStep[axis]);
      const position = distance(a, b);
      const velocity = distance(leftStep, rightStep) * fps / epsilon;
      if (position > positionTolerance) report('position-discontinuity', id, frame, {position});
      if (velocity > velocityTolerance) report('velocity-discontinuity', id, frame, {velocity});
    }
  }
  const ids = new Set([...contacts, ...events].map(item => item.id));
  for (const id of ids) {
    const measured = contacts.filter(item => item.id === id);
    const emitted = events.filter(item => item.id === id);
    const [contact] = measured, [event] = emitted;
    if (measured.length !== 1 || emitted.length !== 1 || contact.entity !== event.entity ||
        !Number.isFinite(contact.gap) || Math.abs(contact.gap) > contactTolerance ||
        !(contact.clearance?.[0] > 0 && contact.clearance?.[1] <= 0) ||
        !(Math.abs(contact.frame - event.frame) <= eventWindow) ||
        !(distance(contact.at, event.at) <= contactTolerance)) {
      report('contact-driven-event', contact?.entity ?? event?.entity, event?.frame ?? contact?.frame, {id});
    }
  }
  return {passed: issues.length === 0, frames: moments.length, maxObservedStep, issues};
}
