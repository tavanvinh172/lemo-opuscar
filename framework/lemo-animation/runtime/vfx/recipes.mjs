import {getEffect} from './catalog.mjs';
import {resolveVisualEnergy} from './energy.mjs';
import {sampleEffect} from './presets.mjs';
import {cameraDelta} from './camera.mjs';

const triggers = Object.freeze([
  'appear', 'drop', 'land', 'install', 'complete', 'success', 'reveal', 'surprise',
  'confusion', 'failure', 'growth', 'time-passage', 'water-entry', 'impact', 'excavation',
  'material-placement', 'transformation', 'construction-complete', 'explain', 'rewind', 'recap', 'anger', 'frustration',
]);

// An event can carry measured phase frames. Contact effects fire on contact; approach
// effects (trails, drop-ins) start before it; settle effects after it. Without phases,
// every component falls back to the event frame exactly as before.
const phases = Object.freeze(['approach', 'contact', 'settle']);

const component = (effect, options = {}) => Object.freeze({
  effect, phase: 'contact', delay: 0, order: 0, params: {}, ...options,
  params: Object.freeze(options.params ?? {}),
  events: Object.freeze(options.events ?? []),
});

export const recipes = Object.freeze([
  Object.freeze({
    id: 'drop-and-land', name: 'Drop and Land', trigger: Object.freeze(['drop', 'land']),
    audio: Object.freeze(['impact', 'dust']),
    components: Object.freeze([
      component('DropIn', {order: 0, phase: 'approach', events: ['drop']}),
      component('Bounce', {order: 1, events: ['land']}),
      component('SquashStretch', {order: 2, delay: 1, events: ['land']}),
      component('DustPuff', {order: 3, events: ['land']}),
      component('CameraShake', {order: 4, events: ['land'], params: {amplitude: .006}}),
    ]),
  }),
  Object.freeze({
    id: 'water-entry', name: 'Water Entry', trigger: Object.freeze(['water-entry']),
    audio: Object.freeze(['splash', 'bubbles']),
    components: Object.freeze([
      component('MotionTrail', {order: 0, phase: 'approach'}),
      component('WaterSplash', {order: 1}),
      component('WaterRipple', {order: 2}),
      component('BubbleBurst', {order: 3, phase: 'settle', delay: 1}),
      component('CameraShake', {order: 4, params: {amplitude: .008}}),
    ]),
  }),
  Object.freeze({
    id: 'object-installation', name: 'Object Installation', trigger: Object.freeze(['install', 'complete']),
    audio: Object.freeze(['click', 'sparkle']),
    components: Object.freeze([
      component('DropIn', {order: 0, phase: 'approach', events: ['install']}),
      component('DustPuff', {order: 1, events: ['install']}),
      component('Checkmark', {order: 2, delay: 4, events: ['complete']}),
      component('Sparkle', {order: 3, delay: 3, events: ['complete']}),
    ]),
  }),
  Object.freeze({
    id: 'surprise', name: 'Surprise', trigger: Object.freeze(['surprise']),
    audio: Object.freeze(['sting']),
    components: Object.freeze([
      component('Exclamation', {order: 0}),
      component('PunchZoom', {order: 1}),
      component('CameraShake', {order: 2, params: {amplitude: .005}}),
    ]),
  }),
  Object.freeze({
    id: 'confusion', name: 'Confusion', trigger: Object.freeze(['confusion']),
    audio: Object.freeze(['murmur']),
    components: Object.freeze([
      component('QuestionMark', {order: 0}),
      component('PunchZoom', {order: 1, params: {zoom: .025}}),
    ]),
  }),
  Object.freeze({
    id: 'failure', name: 'Failure', trigger: Object.freeze(['failure']),
    audio: Object.freeze(['thud']),
    components: Object.freeze([
      component('CrossMark', {order: 0}),
      component('DustPuff', {order: 1, params: {particles: 5}}),
      component('CameraShake', {order: 2, params: {amplitude: .005}}),
    ]),
  }),
  Object.freeze({
    id: 'success', name: 'Success', trigger: Object.freeze(['success']),
    audio: Object.freeze(['chime']),
    components: Object.freeze([
      component('Checkmark', {order: 0}),
      component('Sparkle', {order: 1}),
      component('PunchZoom', {order: 2, params: {zoom: .04}}),
    ]),
  }),
  Object.freeze({
    id: 'growth', name: 'Growth', trigger: Object.freeze(['growth']),
    audio: Object.freeze(['swell']),
    components: Object.freeze([
      component('TimePassage', {order: 0}),
      component('Sparkle', {order: 1, delay: 6}),
      component('PopIn', {order: 2, delay: 2}),
    ]),
  }),
  Object.freeze({
    id: 'transformation', name: 'Transformation', trigger: Object.freeze(['transformation']),
    audio: Object.freeze(['whoosh', 'sparkle']),
    components: Object.freeze([
      component('SquashStretch', {order: 0}),
      component('Sparkle', {order: 1}),
      component('Shockwave', {order: 2, delay: 2, params: {radius: .35}}),
    ]),
  }),
  Object.freeze({
    id: 'construction', name: 'Construction', trigger: Object.freeze(['excavation', 'material-placement', 'construction-complete']),
    audio: Object.freeze(['dig', 'clack']),
    components: Object.freeze([
      component('DustPuff', {order: 0, events: ['excavation', 'material-placement']}),
      component('ImpactBurst', {order: 1, events: ['excavation', 'material-placement'], params: {rays: 5, length: .16}}),
      component('Checkmark', {order: 2, delay: 5, events: ['construction-complete']}),
    ]),
  }),
  Object.freeze({
    id: 'knowledge-reveal', name: 'Knowledge Reveal', trigger: Object.freeze(['explain', 'reveal']),
    audio: Object.freeze([]),
    components: Object.freeze([
      component('CalloutReveal', {order: 0}),
      component('MeasurePulse', {order: 1, delay: 3}),
      component('Sparkle', {order: 2, delay: 2, params: {stars: 4}}),
    ]),
  }),
  Object.freeze({
    id: 'time-passage', name: 'Time Passage', trigger: Object.freeze(['time-passage', 'recap']),
    audio: Object.freeze(['tick']),
    components: Object.freeze([
      component('TimePassage', {order: 0}),
      component('Sparkle', {order: 1, delay: 8, params: {stars: 5}}),
    ]),
  }),
]);

const byId = new Map(recipes.map(recipe => [recipe.id, recipe]));

export function getRecipe(id) {
  const recipe = byId.get(id);
  if (!recipe) throw new Error('Unknown effect recipe: ' + id);
  return recipe;
}

export function validateRecipes(entries = recipes) {
  if (!Array.isArray(entries) || entries.length < 12) throw new Error('Effect recipe registry needs at least 12 recipes');
  const ids = new Set();
  for (const recipe of entries) {
    if (!recipe.id || ids.has(recipe.id)) throw new Error('Recipe ids must be unique');
    ids.add(recipe.id);
    if (!Array.isArray(recipe.trigger) || recipe.trigger.length === 0) throw new Error('Recipe needs semantic triggers: ' + recipe.id);
    if (!recipe.trigger.every(type => triggers.includes(type))) throw new Error('Recipe has an unknown trigger: ' + recipe.id);
    if (!Array.isArray(recipe.components) || recipe.components.length === 0) throw new Error('Recipe needs components: ' + recipe.id);
    for (const part of recipe.components) {
      getEffect(part.effect);
      if (!Number.isFinite(part.delay) || part.delay < 0) throw new Error('Recipe delay must be non-negative: ' + recipe.id);
      if (!phases.includes(part.phase)) throw new Error('Recipe component has an unknown phase: ' + recipe.id);
      if (part.events.some(type => !recipe.trigger.includes(type))) {
        throw new Error('Component event must be one of the recipe triggers: ' + recipe.id);
      }
    }
    if (!Array.isArray(recipe.audio)) throw new Error('Recipe audio must be a list: ' + recipe.id);
  }
  return true;
}

function stableHash(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function validateEvent(event) {
  if (!event || !event.id) throw new Error('Effects need an event id');
  if (!event.type) throw new Error('Effects need a semantic event type; a timestamp alone cannot trigger them');
  if (!triggers.includes(event.type)) throw new Error('Unknown effect event type: ' + event.type);
  if (!Number.isFinite(event.frame) || event.frame < 0) throw new Error('Effects need a non-negative event frame');
  if (event.at !== undefined && (!Array.isArray(event.at) || event.at.length < 2 || !event.at.every(Number.isFinite))) {
    throw new Error('Event position must be finite coordinates');
  }
  if (event.phases !== undefined) {
    if (!event.phases || typeof event.phases !== 'object' || Array.isArray(event.phases)) {
      throw new Error('Event phases must be an object keyed by phase');
    }
    for (const [phase, value] of Object.entries(event.phases)) {
      if (!phases.includes(phase)) throw new Error('Unknown event phase: ' + phase);
      if (!Number.isFinite(value) || value < 0) throw new Error('Event phase needs a non-negative frame: ' + phase);
    }
    if (event.phases.approach !== undefined && event.phases.approach > event.frame) {
      throw new Error('Approach phase cannot start after the event frame');
    }
    if (event.phases.contact !== undefined && event.phases.contact !== event.frame) {
      throw new Error('Contact phase must equal the event frame');
    }
    if (event.phases.settle !== undefined && event.phases.settle < event.frame) {
      throw new Error('Settle phase cannot start before the event frame');
    }
  }
}

function phaseFrame(event, part) {
  const measured = event.phases?.[part.phase ?? 'contact'];
  return Number.isFinite(measured) ? measured : event.frame;
}

export function resolveRecipes(events, {frame, fps = 24, energy = 'natural', recipeIds,
  disabledEffects = [], audio = true, strictStyle = true} = {}) {
  if (!Array.isArray(events)) throw new Error('Effect events must be a list');
  if (!Number.isFinite(frame) || frame < 0) throw new Error('Effect resolution needs a frame');
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('Effect resolution needs a positive fps');
  if (!Array.isArray(disabledEffects)) throw new Error('Disabled effects must be a list');
  for (const id of disabledEffects) getEffect(id);
  const profile = typeof energy === 'string' ? resolveVisualEnergy(energy) : energy;
  const wanted = recipeIds ? new Set(recipeIds) : null;
  const globallyOff = new Set(disabledEffects);
  const instances = [];
  const skipped = [];
  const audioCues = [];
  for (const event of events) {
    validateEvent(event);
    if (event.disabledEffects !== undefined && !Array.isArray(event.disabledEffects)) {
      throw new Error('Event disabled effects must be a list');
    }
    if (event.onlyEffects !== undefined && !Array.isArray(event.onlyEffects)) {
      throw new Error('Event only-effects must be a list');
    }
    for (const id of [...(event.disabledEffects ?? []), ...(event.onlyEffects ?? [])]) getEffect(id);
    const off = event.disabledEffects === undefined ? globallyOff
      : new Set([...globallyOff, ...event.disabledEffects]);
    const only = event.onlyEffects ? new Set(event.onlyEffects) : null;
    for (const recipe of recipes) {
      if (wanted && !wanted.has(recipe.id)) continue;
      if (!recipe.trigger.includes(event.type)) continue;
      const startFrame = Math.min(event.frame, ...recipe.components.map(part => phaseFrame(event, part)));
      if (frame < startFrame) continue;
      const local = recipe.components.filter(part =>
        (part.events.length === 0 || part.events.includes(event.type)) &&
        !off.has(part.effect) && (!only || only.has(part.effect)));
      if (audio && event.audio !== false) {
        audioCues.push({eventId: event.id, eventType: event.type, startFrame, kinds: [...recipe.audio]});
      }
      local.forEach(part => {
        const effect = getEffect(part.effect);
        const effectStart = phaseFrame(event, part) + part.delay;
        if (frame < effectStart) return;
        if (strictStyle && !effect.styles.includes(profile.id)) {
          skipped.push({eventId: event.id, recipeId: recipe.id, effect: effect.id, reason: 'style-incompatible'});
          return;
        }
        const age = (frame - effectStart) / fps;
        const seed = stableHash(event.id) + recipe.components.indexOf(part) * 7919;
        const sample = sampleEffect(effect.id, {
          age, fps, seed, energy: profile, density: profile.density,
          durationScale: profile.durationScale, params: part.params,
          direction: event.direction ?? [0, -1],
        });
        const cameraEffect = effect.resources.includes('camera');
        const contributesCamera = cameraEffect && (sample.camera.zoom !== 1 ||
          sample.camera.shake.some(value => value !== 0) || sample.camera.rotation !== 0);
        // Camera presets are invisible by design. They are kept in the plan so the
        // production camera can apply their delta; the SVG layer skips them.
        if (!sample.visible && !contributesCamera) return;
        instances.push({
          id: `${event.id}:${recipe.id}:${effect.id}`, eventId: event.id, eventType: event.type,
          recipeId: recipe.id, effect: effect.id, startFrame: effectStart, age,
          phase: part.phase ?? 'contact', visual: Boolean(sample.visible),
          order: part.order, space: effect.space, anchor: effect.anchor,
          at: event.at ?? event.screenAt ?? [0, 0], sample,
        });
      });
    }
  }
  const limited = limitForEnergy(instances, profile);
  return {instances: limited, skipped, audioCues, energy: profile, camera: cameraDelta(limited)};
}

function limitForEnergy(instances, energy) {
  const groups = new Map();
  for (const instance of instances) {
    if (!groups.has(instance.eventId)) groups.set(instance.eventId, []);
    groups.get(instance.eventId).push(instance);
  }
  return [...groups.values()]
    .sort((a, b) => Math.min(...b.map(item => item.startFrame)) - Math.min(...a.map(item => item.startFrame)))
    .slice(0, energy.maxEvents)
    .flatMap(items => {
      const ordered = [...items].sort((a, b) => a.order - b.order);
      // Camera cues do not draw, so they are exempt from the visual per-event budget;
      // otherwise the last-ordered shake silently disappears.
      const visual = ordered.filter(item => item.visual).slice(0, energy.maxEffectsPerEvent);
      const camera = ordered.filter(item => !item.visual);
      return [...visual, ...camera].sort((a, b) => a.order - b.order);
    });
}

export function recipeCatalog() {
  return {
    schema: 'lemo-vfx-recipes/1',
    recipes: recipes.map(recipe => ({
      id: recipe.id, name: recipe.name, trigger: [...recipe.trigger], audio: [...recipe.audio],
      components: recipe.components.map(part => ({
        effect: part.effect, phase: part.phase, delay: part.delay, order: part.order,
        events: [...part.events], params: {...part.params},
      })),
    })),
  };
}

validateRecipes();
