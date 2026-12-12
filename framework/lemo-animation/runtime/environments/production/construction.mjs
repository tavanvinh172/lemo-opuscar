import {measureContact} from '../../interaction/contact-event.mjs';
import {motionCurve} from '../../interaction/motion-curve.mjs';

export const constructionKinds = Object.freeze([
  'marking', 'excavation', 'material-removal', 'material-placement', 'layer-installation',
  'filling', 'equipment-installation', 'activation', 'reveal',
]);

// Stages accumulate. Tool keys are [frame, x, y, z] for the visible tip or nozzle.
export function defineConstruction(steps) {
  const index = new Map();
  for (const step of steps) {
    const {id, kind, start, end, tool, requires = []} = step;
    if (!id || index.has(id) || !constructionKinds.includes(kind) ||
        ![start, end].every(Number.isFinite) || end <= start ||
        !requires.every(dependency => index.get(dependency)?.end <= start) ||
        (!tool && kind !== 'reveal')) {
      throw new Error('Invalid construction step: ' + id);
    }
    const toolAt = tool && motionCurve(tool.keys);
    const contact = tool && measureContact({id, entity: tool.id, from: start, to: end,
      samplePoint: frame => toolAt(frame).value, signedDistance: tool.signedDistance, contains: tool.contains});
    if (tool && (!tool.id || !contact || contact.frame >= end - 1e-5)) {
      throw new Error('Construction tool misses its work surface: ' + id);
    }
    index.set(id, {...step, toolAt, contact, onset: contact?.frame ?? start});
  }
  const sequence = [...index.values()];
  return {
    contacts: sequence.flatMap(step => step.contact ? [step.contact] : []),
    at(frame) {
      return Object.fromEntries(sequence.map(({id, kind, start, end, onset, toolAt, tool, contact}) => {
        const t = Math.min(1, Math.max(0, (frame - onset) / (end - onset)));
        const progress = t * t * (3 - 2 * t);
        return [id, {kind, progress, active: frame >= start && frame < end, done: frame >= end,
          tool: toolAt && frame >= start && frame < end ? {id: tool.id, tip: toolAt(frame).value} : null,
          contact: frame >= onset ? contact : null}];
      }));
    },
  };
}
