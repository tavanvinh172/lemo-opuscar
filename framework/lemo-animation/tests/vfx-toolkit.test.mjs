import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {renderToStaticMarkup} from 'react-dom/server';
import {effectCatalog, effectCategories, effects, requiredEffectIds, searchEffects, validateEffectCatalog, getEffect}
  from '../runtime/vfx/catalog.mjs';
import {sampleEffect} from '../runtime/vfx/presets.mjs';
import {resolveVisualEnergy, visualEnergyProfiles, limitEffectInstances} from '../runtime/vfx/energy.mjs';
import {recipes, resolveRecipes, recipeCatalog} from '../runtime/vfx/recipes.mjs';
import {cameraDelta, applyCameraDelta} from '../runtime/vfx/camera.mjs';
import {tintColor} from '../runtime/vfx/tint.mjs';
import {checkVfxPlan} from '../runtime/qa/vfx-gate.mjs';
import {portabilityCases} from '../benchmark/vfx-juice/portability-cases.mjs';

const finite = value => typeof value === 'number' && Number.isFinite(value);
const assertFiniteSample = (sample, label) => {
  assert.ok(finite(sample.age) && finite(sample.duration) && finite(sample.t), label + ' timing');
  assert.ok(sample.offset.every(finite) && sample.scale.every(finite), label + ' transform');
  assert.ok(finite(sample.opacity) && finite(sample.camera.zoom), label + ' opacity/camera');
  for (const stroke of sample.strokes) {
    for (const key of ['from', 'to', 'at']) if (stroke[key]) assert.ok(stroke[key].every(finite), label + ' stroke');
    if (Array.isArray(stroke.radius)) assert.ok(stroke.radius.every(finite), label + ' radius');
    else if (stroke.radius !== undefined) assert.ok(finite(stroke.radius), label + ' radius');
  }
  for (const particle of sample.particles) {
    assert.ok(particle.at.every(finite) && finite(particle.radius), label + ' particle');
  }
  for (const icon of sample.icons) {
    assert.ok(icon.at.every(finite) && finite(icon.size), label + ' icon');
  }
};

test('effect catalog covers the required presets, categories and search contract', () => {
  assert.equal(validateEffectCatalog(), true);
  assert.ok(effects.length >= 24);
  for (const id of requiredEffectIds) getEffect(id);
  for (const category of effectCategories) assert.ok(effects.some(entry => entry.category === category));
  assert.equal(searchEffects({category: 'environmental'}).length, 3);
  assert.ok(searchEffects({query: 'nước'}).some(entry => entry.id === 'WaterSplash'));
  assert.ok(searchEffects({event: 'water-entry'}).every(entry => entry.events.includes('water-entry')));
  assert.ok(searchEffects({style: 'natural'}).every(entry => entry.styles.includes('natural')));
  assert.throws(() => searchEffects({category: 'unknown'}), /Unknown category/);
  assert.throws(() => getEffect('NotAnEffect'), /Unknown effect/);
  const json = effectCatalog();
  assert.equal(json.schema, 'lemo-vfx-catalog/1');
  assert.equal(json.effects.length, effects.length);
  for (const entry of json.effects) {
    assert.equal(entry.seed, 1, entry.id + ' seed metadata');
    assert.ok(finite(entry.intensity) && entry.intensity > 0, entry.id + ' intensity metadata');
  }
});

test('the generated JSON catalog matches the runtime registry', async () => {
  const file = JSON.parse(await readFile(new URL('../runtime/vfx/catalog.json', import.meta.url), 'utf8'));
  assert.deepEqual(file.effects, effectCatalog().effects);
  assert.deepEqual(file.recipes, recipeCatalog().recipes);
  assert.equal(file.profiles.length, 4);
  assert.equal(file.schema, 'lemo-vfx-catalog/1');
});

test('every preset samples deterministically and stays finite across its lifetime', () => {
  for (const effect of effects) {
    const sample = sampleEffect(effect.id, {age: effect.defaultDuration * .3, seed: 7,
      energy: resolveVisualEnergy('playful-toon')});
    assertFiniteSample(sample, effect.id);
    const again = sampleEffect(effect.id, {age: effect.defaultDuration * .3, seed: 7,
      energy: resolveVisualEnergy('playful-toon')});
    assert.equal(JSON.stringify(sample), JSON.stringify(again), effect.id + ' determinism');
    assert.equal(sampleEffect(effect.id, {age: -1}).visible, false, effect.id + ' pre-life');
    assert.equal(sampleEffect(effect.id, {age: effect.defaultDuration + 1}).done, true, effect.id + ' post-life');
  }
  const fromFrame = sampleEffect('DropIn', {frame: 12, startFrame: 0, fps: 24});
  assert.equal(fromFrame.age, .5);
  assert.throws(() => sampleEffect('DropIn', {fps: 0}), /positive fps/);
});

test('particles react to the seed, profile and duration scale without non-determinism', () => {
  const a = sampleEffect('DustPuff', {age: .2, seed: 1, energy: resolveVisualEnergy('playful-toon')});
  const b = sampleEffect('DustPuff', {age: .2, seed: 2, energy: resolveVisualEnergy('playful-toon')});
  assert.notEqual(JSON.stringify(a.particles), JSON.stringify(b.particles));
  const loud = sampleEffect('DustPuff', {age: .2, seed: 1, energy: resolveVisualEnergy('comic')});
  assert.ok(loud.particles.length >= a.particles.length);
  const scaled = sampleEffect('DustPuff', {age: .2, seed: 1, durationScale: 2});
  assert.equal(scaled.duration, a.duration * 2);
});

test('visual energy profiles clamp, scale and limit effect instances', () => {
  assert.deepEqual(Object.keys(visualEnergyProfiles).sort(),
    ['comic', 'educational', 'natural', 'playful-toon']);
  const clamped = resolveVisualEnergy('natural', {exaggeration: 99, shake: -2});
  assert.equal(clamped.exaggeration, 1.5);
  assert.equal(clamped.shake, 0);
  assert.throws(() => resolveVisualEnergy('unknown'), /Unknown visual energy/);
  assert.throws(() => resolveVisualEnergy('natural', {nope: 1}), /Unknown visual energy control/);
  const instances = Array.from({length: 3}, (_, event) => Array.from({length: 2}, (_, index) => ({
    id: `e${event}:${index}`, eventId: `e${event}`, startFrame: event * 10, order: index,
  }))).flat();
  const limited = limitEffectInstances(instances, resolveVisualEnergy('natural'));
  assert.ok(limited.length <= 3);
  assert.ok(new Set(limited.map(item => item.eventId)).size <= 1);
});

test('recipes resolve only from typed events, honour delays and style compatibility', () => {
  assert.equal(recipes.length, 12);
  const ids = recipes.map(recipe => recipe.id);
  for (const id of ['drop-and-land', 'water-entry', 'object-installation', 'surprise', 'confusion',
    'failure', 'success', 'growth', 'transformation', 'construction', 'knowledge-reveal', 'time-passage']) {
    assert.ok(ids.includes(id), id);
  }
  const event = {id: 'splash-1', type: 'water-entry', frame: 10, at: [1, 2, 3]};
  const natural = resolveRecipes([event], {frame: 12, fps: 24, energy: 'natural'});
  const naturalVisual = natural.instances.filter(item => item.visual);
  assert.ok(naturalVisual.length > 0 && naturalVisual.length <= natural.energy.maxEffectsPerEvent);
  // Camera cues are invisible but must survive the resolver and the visual budget.
  assert.ok(natural.instances.some(item => item.effect === 'CameraShake' && item.visual === false));
  assert.ok(natural.camera.cues.includes('CameraShake'));
  assert.ok(natural.instances.every(item => item.eventId === 'splash-1' && item.startFrame >= 10));
  assert.ok(natural.audioCues[0].kinds.includes('splash'));
  assert.throws(() => resolveRecipes([{id: 'x', frame: 3}], {frame: 4}), /semantic event type/);
  assert.throws(() => resolveRecipes([{id: 'x', type: 'nope', frame: 3}], {frame: 4}), /Unknown effect event/);
  const surprise = {id: 's1', type: 'surprise', frame: 0, at: [0, 0]};
  const quiet = resolveRecipes([surprise], {frame: 3, fps: 24, energy: 'natural'});
  assert.ok(quiet.instances.every(item => item.effect !== 'Exclamation'));
  assert.ok(quiet.skipped.some(item => item.reason === 'style-incompatible'));
  const loud = resolveRecipes([surprise], {frame: 3, fps: 24, energy: 'playful-toon'});
  assert.ok(loud.instances.some(item => item.effect === 'Exclamation'));
  const onlySuccess = resolveRecipes([{id: 'ok', type: 'success', frame: 0, at: [0, 0]}],
    {frame: 4, fps: 24, energy: 'playful-toon', recipeIds: ['success']});
  assert.ok(onlySuccess.instances.every(item => item.recipeId === 'success'));
  const growth = resolveRecipes([{id: 'grow', type: 'growth', frame: 0, at: [0, 0]}],
    {frame: 18, fps: 24, energy: 'playful-toon'});
  assert.ok(growth.instances.every(item => item.recipeId === 'growth'));
  assert.equal(new Set(growth.instances.map(item => `${item.eventId}:${item.effect}`)).size,
    growth.instances.length);
  const catalog = recipeCatalog();
  assert.equal(catalog.recipes.length, 12);
});

test('the VFX gate catches unlinked, misplaced, occluding, lingering and masking effects', () => {
  const event = {id: 'splash-1', type: 'water-entry', frame: 10, at: [.5, .5]};
  const energy = resolveVisualEnergy('playful-toon');
  const resolved = resolveRecipes([event], {frame: 12, fps: 24, energy});
  const base = {events: [event], instances: resolved.instances, frame: 12, fps: 24, energy,
    viewport: {width: 1080, height: 1920}, captions: []};
  assert.equal(checkVfxPlan(base).passed, true);
  const missing = checkVfxPlan({...base, instances: [{...resolved.instances[0], eventId: 'absent'}]});
  assert.ok(missing.issues.some(issue => issue.code === 'missing-event'));
  const moved = checkVfxPlan({...base, instances: [{...resolved.instances[0], at: [9, 9]}]});
  assert.ok(moved.issues.some(issue => issue.code === 'wrong-position'));
  const hidden = checkVfxPlan({...base, captions: [{x: 0, y: 0, width: 1080, height: 1920}]});
  assert.ok(hidden.issues.some(issue => issue.code === 'caption-occlusion'));
  const lingering = checkVfxPlan({...base, instances: [{...resolved.instances[0], sample: {...resolved.instances[0].sample, done: true}}]});
  assert.ok(lingering.issues.some(issue => issue.code === 'lingering-effect'));
  const natural = resolveRecipes([{id: 's1', type: 'surprise', frame: 0, at: [540, 960]}],
    {frame: 4, fps: 24, energy: 'natural', strictStyle: false}).instances
    .find(item => item.effect === 'Exclamation');
  const incompatible = checkVfxPlan({events: [{id: 's1', type: 'surprise', frame: 0, at: [540, 960]}],
    instances: [natural], frame: 4, energy: resolveVisualEnergy('natural'),
    viewport: {width: 1080, height: 1920}, captions: []});
  assert.ok(incompatible.issues.some(issue => issue.code === 'style-incompatible'));
  const masked = checkVfxPlan({...base, motionIssues: [{frame: 12, code: 'unexpected-teleportation'}]});
  assert.ok(masked.issues.some(issue => issue.code === 'vfx-masks-geometry'));
  const offSafe = checkVfxPlan({...base, safeArea: {x: 100, y: 100, width: 100, height: 100}});
  assert.ok(offSafe.issues.some(issue => issue.code === 'safe-area'));
  const covered = checkVfxPlan({...base,
    protectedRegions: [{x: 0, y: 0, width: 1080, height: 1920}]});
  assert.ok(covered.issues.some(issue => issue.code === 'content-occlusion'));
  const doubled = checkVfxPlan({...base, instances: [resolved.instances[0], {...resolved.instances[0]}]});
  assert.ok(doubled.issues.some(issue => issue.code === 'duplicate-effect'));
  const blinking = checkVfxPlan({...base, instances: [{...resolved.instances[0],
    sample: {...resolved.instances[0].sample, opacity: .2}}],
  previousInstances: [{...resolved.instances[0], frame: 11,
    sample: {...resolved.instances[0].sample, opacity: .95}}]});
  assert.ok(blinking.issues.some(issue => issue.code === 'flicker'));
});

test('the effect layer renders SVG without NaN and honours seek-stable samples', async () => {
  const directory = fileURLToPath(new URL('../runtime/vfx/', import.meta.url));
  const compiled = await build({
    stdin: {resolveDir: directory, contents: 'export {EffectStage} from "./effects.jsx";'},
    bundle: true, packages: 'external', platform: 'node', format: 'cjs', write: false,
  });
  const module = {exports: {}};
  const require = createRequire(import.meta.url);
  new Function('require', 'module', 'exports', compiled.outputFiles[0].text)(
    require, module, module.exports);
  const {createElement} = require('react');
  const event = {id: 'splash', type: 'water-entry', frame: 0, at: [300, 600]};
  const energy = resolveVisualEnergy('playful-toon');
  const instances = resolveRecipes([event], {frame: 8, fps: 24, energy}).instances;
  const picture = renderToStaticMarkup(createElement(module.exports.EffectStage, {
    instances, width: 600, height: 900, background: '#111', color: '#eee',
  }));
  assert.match(picture, /^<svg/);
  assert.match(picture, /<(line|circle|ellipse|path)/);
  assert.doesNotMatch(picture, /NaN|Infinity/);
  const again = renderToStaticMarkup(createElement(module.exports.EffectStage, {
    instances, width: 600, height: 900, background: '#111', color: '#eee',
  }));
  assert.equal(picture, again);
});

test('recipe components toggle without changing the remaining seeded samples, and audio is optional', () => {
  const event = {id: 'entry', type: 'water-entry', frame: 0, at: [540, 900], direction: [0, 1]};
  const full = resolveRecipes([event], {frame: 6, fps: 24, energy: 'playful-toon'});
  const quiet = resolveRecipes([event], {frame: 6, fps: 24, energy: 'playful-toon',
    disabledEffects: ['CameraShake', 'BubbleBurst'], audio: false});
  assert.equal(full.audioCues.length, 1);
  assert.equal(quiet.audioCues.length, 0);
  assert.ok(quiet.instances.every(item => item.effect !== 'CameraShake' && item.effect !== 'BubbleBurst'));
  const kept = full.instances.find(item => item.effect === 'WaterSplash');
  const keptQuiet = quiet.instances.find(item => item.effect === 'WaterSplash');
  assert.deepEqual(keptQuiet.sample, kept.sample);
  const only = resolveRecipes([{...event, onlyEffects: ['WaterRipple']}],
    {frame: 6, fps: 24, energy: 'playful-toon'});
  assert.deepEqual(only.instances.map(item => item.effect), ['WaterRipple']);
  assert.throws(() => resolveRecipes([event], {frame: 6, disabledEffects: ['Nope']}), /Unknown effect/);
});

test('camera cues survive the recipe budget and drive the production camera', () => {
  const surprise = resolveRecipes([{id: 's', type: 'surprise', frame: 0, at: [540, 900]}],
    {frame: 2, fps: 24, energy: 'playful-toon'});
  assert.ok(surprise.camera.cues.includes('PunchZoom'));
  assert.ok(surprise.camera.cues.includes('CameraShake'));
  assert.ok(surprise.instances.some(item => item.effect === 'PunchZoom' && item.visual === false));
  const view = {position: [0, 2, 5], target: [0, 1, 0], up: [0, 1, 0], fov: 40};
  const moved = applyCameraDelta(view, surprise.camera);
  assert.ok(moved.fov < view.fov);
  assert.notDeepEqual(moved.position, view.position);
  assert.equal(applyCameraDelta(view, {zoom: 1, shake: [0, 0], rotation: 0}), view);
});

test('recipe phases fire approach, contact and settle at measured frames', () => {
  const event = {id: 'jump', type: 'water-entry', frame: 30, at: [540, 1200],
    phases: {approach: 28, contact: 30, settle: 36}};
  const early = resolveRecipes([event], {frame: 31, fps: 24, energy: 'playful-toon'});
  const trail = early.instances.find(item => item.effect === 'MotionTrail');
  assert.equal(trail.startFrame, 28);
  assert.equal(early.instances.find(item => item.effect === 'WaterSplash').startFrame, 30);
  const approachOnly = resolveRecipes([event], {frame: 28, fps: 24, energy: 'playful-toon'});
  assert.deepEqual(approachOnly.instances.map(item => item.effect), ['MotionTrail']);
  assert.deepEqual(resolveRecipes([event], {frame: 27, fps: 24, energy: 'playful-toon'}).instances, []);
  const late = resolveRecipes([event], {frame: 40, fps: 24, energy: 'playful-toon'});
  assert.equal(late.instances.find(item => item.effect === 'BubbleBurst').startFrame, 37);
  assert.throws(() => resolveRecipes([{...event, phases: {contact: 29}}], {frame: 31}),
    /Contact phase/);
  assert.throws(() => resolveRecipes([{...event, phases: {approach: 32}}], {frame: 31}),
    /Approach phase/);
});

test('drop and land scope each component to its own event', () => {
  const drop = resolveRecipes([{id: 'd', type: 'drop', frame: 0, at: [0, 0]}],
    {frame: 2, fps: 24, energy: 'playful-toon'});
  assert.ok(drop.instances.some(item => item.effect === 'DropIn'));
  assert.ok(drop.instances.every(item => !['Bounce', 'DustPuff', 'CameraShake'].includes(item.effect)));
  const land = resolveRecipes([{id: 'l', type: 'land', frame: 10, at: [0, 0]}],
    {frame: 12, fps: 24, energy: 'playful-toon'});
  assert.ok(land.instances.some(item => item.effect === 'Bounce'));
  assert.ok(land.instances.some(item => item.effect === 'DustPuff'));
  assert.ok(land.instances.some(item => item.effect === 'CameraShake'));
  assert.ok(land.instances.every(item => item.effect !== 'DropIn'));
});

test('the gate measures world presets with the renderer unit and catches caption overlap', () => {
  const event = {id: 'entry', type: 'water-entry', frame: 0, at: [540, 1300], direction: [0, 1]};
  const energy = resolveVisualEnergy('playful-toon');
  const instances = resolveRecipes([event], {frame: 24, fps: 24, energy}).instances;
  const base = {events: [event], instances, frame: 24, fps: 24, energy,
    viewport: {width: 1080, height: 1920}, worldUnit: 240};
  const hidden = checkVfxPlan({...base, captions: [{x: 0, y: 1400, width: 1080, height: 520}]});
  assert.ok(hidden.issues.some(issue => issue.code === 'caption-occlusion'));
  assert.equal(checkVfxPlan({...base, captions: []}).passed, true);
});

test('icon, motion-graphics and colour profile dials change the sample', () => {
  const calm = sampleEffect('Exclamation', {age: .2, energy: resolveVisualEnergy('natural')});
  const loud = sampleEffect('Exclamation', {age: .2, energy: resolveVisualEnergy('comic')});
  assert.ok(calm.icons[0].size < loud.icons[0].size);
  const soft = sampleEffect('SpeedLines', {age: .1, energy: resolveVisualEnergy('playful-toon')});
  const hard = sampleEffect('SpeedLines', {age: .1, energy: resolveVisualEnergy('comic')});
  assert.ok(hard.strokes[0].width > soft.strokes[0].width);
  assert.notEqual(tintColor('#ff0000', .6), '#ff0000');
  assert.equal(tintColor('#ffffff', 1), '#ffffff');
});

const seekEvents = Object.freeze([
  {id: 'seek-drop', type: 'drop', frame: 3, at: [250, 1100]},
  {id: 'seek-entry', type: 'water-entry', frame: 17, at: [540, 1180], direction: [0, 1]},
  {id: 'seek-success', type: 'success', frame: 43, at: [540, 1000]},
]);
const seekFrames = Object.freeze([0, 4, 11, 23, 38, 51, 77]);

const resolveSeekFrame = frame => {
  const result = resolveRecipes(seekEvents, {frame, fps: 24, energy: 'playful-toon'});
  return JSON.stringify(result.instances);
};

test('random access and reversed seek return the exact same instances', () => {
  const forward = Object.fromEntries(seekFrames.map(frame => [frame, resolveSeekFrame(frame)]));
  const reversed = Object.fromEntries([...seekFrames].reverse().map(frame => [frame, resolveSeekFrame(frame)]));
  assert.deepEqual(reversed, forward);
  assert.equal(resolveSeekFrame(23), resolveSeekFrame(23));
  assert.notEqual(resolveSeekFrame(23), resolveSeekFrame(24));
});

test('the same recipes and gate reuse on corn-snake and chameleon events', () => {
  for (const definition of portabilityCases) {
    assert.ok(!definition.character.startsWith('koi'));
    const energy = resolveVisualEnergy(definition.energy);
    const frame = Math.min(definition.frames, definition.events.at(-1).frame + 4);
    const resolved = resolveRecipes(definition.events, {frame, fps: 24, energy});
    assert.ok(resolved.instances.length > 0, definition.character + ' resolved effects');
    const report = checkVfxPlan({events: definition.events, instances: resolved.instances,
      frame, fps: 24, energy, viewport: {width: 1080, height: 1920},
      captions: [{x: 90, y: 1540, width: 900, height: 210}], motionIssues: [],
      safeArea: {x: 54, y: 96, width: 972, height: 1690}});
    assert.equal(report.passed, true, definition.character + ': ' + JSON.stringify(report.issues));
  }
});

test('resolving and sampling never reads the wall clock or Math.random', async () => {
  const random = Math.random;
  const now = Date.now;
  Math.random = () => { throw new Error('VFX must use seeded randomness'); };
  Date.now = () => { throw new Error('VFX must use the supplied frame'); };
  try {
    const sequential = seekFrames.map(resolveSeekFrame);
    const parallel = await Promise.all(seekFrames.map(frame => Promise.resolve()
      .then(() => resolveSeekFrame(frame))));
    assert.deepEqual(parallel, sequential);
  } finally {
    Math.random = random;
    Date.now = now;
  }
});
