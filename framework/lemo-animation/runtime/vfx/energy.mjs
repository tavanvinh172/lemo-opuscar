// Visual energy is a small set of audited dials, not a free-form style system.
// Low-reasoning models pick one profile; the clamps keep effects from becoming noise.
export const visualEnergyProfiles = Object.freeze({
  natural: Object.freeze({
    id: 'natural', label: 'Natural', exaggeration: .38, particleIntensity: .35,
    shake: .12, icon: .3, motionGraphics: .35, density: .55, colorIntensity: .6,
    durationScale: 1.15, maxEvents: 1, maxEffectsPerEvent: 3,
  }),
  educational: Object.freeze({
    id: 'educational', label: 'Educational', exaggeration: .55, particleIntensity: .3,
    shake: .08, icon: 1, motionGraphics: 1, density: .65, colorIntensity: .85,
    durationScale: 1.15, maxEvents: 2, maxEffectsPerEvent: 4,
  }),
  'playful-toon': Object.freeze({
    id: 'playful-toon', label: 'Playful Toon', exaggeration: 1, particleIntensity: .8,
    shake: .55, icon: .9, motionGraphics: .8, density: .8, colorIntensity: 1.1,
    durationScale: 1, maxEvents: 2, maxEffectsPerEvent: 5,
  }),
  comic: Object.freeze({
    id: 'comic', label: 'Comic', exaggeration: 1.25, particleIntensity: 1,
    shake: 1, icon: 1.15, motionGraphics: 1, density: 1, colorIntensity: 1.3,
    durationScale: .9, maxEvents: 2, maxEffectsPerEvent: 5,
  }),
});

const limits = Object.freeze({
  exaggeration: [0, 1.5], particleIntensity: [0, 1.5], shake: [0, 1], icon: [0, 1.5],
  motionGraphics: [0, 1.5], density: [0, 1.5], colorIntensity: [0, 1.5],
  durationScale: [.5, 2], maxEvents: [1, 4], maxEffectsPerEvent: [1, 6],
});

const clamp = (value, [min, max]) => Math.min(max, Math.max(min, value));

export function getVisualEnergy(id) {
  const profile = visualEnergyProfiles[id];
  if (!profile) throw new Error('Unknown visual energy profile: ' + id);
  return profile;
}

export function resolveVisualEnergy(id, overrides = {}) {
  const base = getVisualEnergy(id);
  const resolved = {...base};
  for (const [key, value] of Object.entries(overrides)) {
    if (!(key in limits)) throw new Error('Unknown visual energy control: ' + key);
    if (!Number.isFinite(value)) throw new Error('Visual energy control must be finite: ' + key);
    resolved[key] = clamp(value, limits[key]);
  }
  resolved.id = base.id;
  resolved.label = base.label;
  return Object.freeze(resolved);
}

export function sampleOptions(energy, extra = {}) {
  return {
    energy, density: energy.density, durationScale: energy.durationScale,
    intensity: energy.exaggeration, ...extra,
  };
}

export function limitEffectInstances(instances, energy) {
  if (!Array.isArray(instances)) throw new Error('Effect instances must be a list');
  const groups = new Map();
  for (const instance of instances) {
    const key = instance.eventId ?? instance.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(instance);
  }
  const ordered = [...groups.entries()].sort((a, b) => {
    const aStart = Math.min(...a[1].map(item => item.startFrame ?? 0));
    const bStart = Math.min(...b[1].map(item => item.startFrame ?? 0));
    return bStart - aStart;
  }).slice(0, energy.maxEvents);
  return ordered.flatMap(([, items]) => [...items]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .slice(0, energy.maxEffectsPerEvent));
}
