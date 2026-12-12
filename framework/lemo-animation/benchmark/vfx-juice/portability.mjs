import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolveRecipes} from '../../runtime/vfx/recipes.mjs';
import {resolveVisualEnergy} from '../../runtime/vfx/energy.mjs';
import {checkVfxPlan} from '../../runtime/qa/vfx-gate.mjs';
import {portabilityCases} from './portability-cases.mjs';

const fps = 24;
const viewport = {width: 1080, height: 1920};
const captions = [{x: 90, y: 1540, width: 900, height: 210}];
const safeArea = {x: 54, y: 96, width: 972, height: 1690};
const gate = {events: [], instances: [], frame: 0, fps, energy: null, viewport, captions,
  protectedRegions: [], motionIssues: [], safeArea};

const stable = value => JSON.stringify(value, (key, item) => {
  if (key === 'at' && Array.isArray(item)) return item.map(number => Number(number.toFixed(6)));
  if (typeof item === 'number') return Number(item.toFixed(6));
  return item;
});

function runCase(definition) {
  const energy = resolveVisualEnergy(definition.energy);
  const unique = new Set();
  const skipped = new Set();
  const frames = [];
  let maxConcurrent = 0;
  let gateIssues = [];
  for (let frame = 0; frame <= definition.frames; frame += 2) {
    const resolved = resolveRecipes(definition.events, {frame, fps, energy});
    maxConcurrent = Math.max(maxConcurrent, resolved.instances.length);
    resolved.instances.forEach(instance => unique.add(instance.effect));
    resolved.skipped.forEach(item => skipped.add(item.effect));
    const report = checkVfxPlan({...gate, events: definition.events,
      instances: resolved.instances, frame, energy});
    if (!report.passed) gateIssues.push(...report.issues.map(issue => ({frame, ...issue})));
    frames.push({frame, instances: resolved.instances.map(instance => ({
      id: instance.id, effect: instance.effect, eventId: instance.eventId,
      at: instance.at, age: instance.sample.age, opacity: instance.sample.opacity,
    }))});
  }
  return {effects: [...unique].sort(), skipped: [...skipped].sort(), maxConcurrent,
    gate: gateIssues.length === 0 ? 'pass' : 'fail', gateIssues: gateIssues.slice(0, 8),
    hash: createHash('sha256').update(stable(frames)).digest('hex')};
}

const started = performance.now();
const cases = [];
for (const definition of portabilityCases) {
  const first = runCase(definition);
  const again = runCase(definition);
  cases.push({
    id: definition.id, character: definition.character, title: definition.title,
    energy: definition.energy, events: definition.events.length,
    effects: first.effects, skipped: first.skipped, maxConcurrent: first.maxConcurrent,
    gate: first.gate, gateIssues: first.gateIssues, deterministic: first.hash === again.hash,
    hash: first.hash,
  });
}
const elapsed = performance.now() - started;
const output = {
  schema: 'lemo-vfx-portability/1',
  method: 'Same semantic recipes and sampler, non-koi characters and new event coordinates.',
  characters: [...new Set(portabilityCases.map(definition => definition.character))],
  frames: 'all frames sampled every 2 frames, 24 fps',
  passed: cases.every(item => item.gate === 'pass' && item.deterministic && item.effects.length > 0),
  cases,
  performance: {
    resolveAndGateMs: Number(elapsed.toFixed(2)),
    environment: 'node ' + process.version,
  },
  limits: [
    'Data-level reuse check only; it does not render the character models.',
    'No taste review; a human still decides whether the effect fits the new species.',
  ],
};
const target = fileURLToPath(new URL('./portability.json', import.meta.url));
await writeFile(target, JSON.stringify(output, null, 2) + '\n');
console.log(JSON.stringify({passed: output.passed,
  cases: cases.map(item => ({id: item.id, character: item.character, effects: item.effects,
    gate: item.gate, deterministic: item.deterministic})),
  performance: output.performance, target}, null, 2));
if (!output.passed) process.exitCode = 1;
