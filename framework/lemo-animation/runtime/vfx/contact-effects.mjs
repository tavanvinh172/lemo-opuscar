import {seededUnit} from './water.mjs';

export function waterContactEffects(events, frame, {fps, surfaceAt, contains = () => true}) {
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('Water contact effects need positive fps');
  return events.flatMap(event => {
    const age = (frame - event.frame) / fps;
    const level = surfaceAt(frame);
    if (age < 0 || age >= 1.8 || !Number.isFinite(level) || !contains(event.at, event.frame)) return [];
    const at = [event.at[0], level, event.at[2]];
    const entering = event.direction !== 'up';
    const disturbance = entering ? Math.max(0, 1 - age / 1.1) ** 2 : 0;
    const bubbles = entering && age < 1.1 ? Array.from({length: 6}, (_, index) => {
      const lag = .075 * index;
      const time = age - lag;
      if (time < 0) return null;
      const depth = .08 + .13 * seededUnit(13, index);
      const y = level - depth + time * .23;
      if (y >= level - .008) return null;
      const drift = (seededUnit(13, index, 2) - .5) * time * .20;
      return {index, at: [at[0] + drift, y, at[2] - drift], radius: .012 + .007 * seededUnit(13, index, 3)};
    }).filter(Boolean) : [];
    return [{id: event.id, age, at, entering, splash: entering && age < .9, ripple: age < 1.8,
      bubbles, causticStrength: disturbance}];
  });
}
