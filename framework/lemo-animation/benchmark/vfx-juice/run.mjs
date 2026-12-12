import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {juiceCases} from './cases.mjs';
import {resolveRecipes} from '../../runtime/vfx/recipes.mjs';
import {resolveVisualEnergy} from '../../runtime/vfx/energy.mjs';
import {checkVfxPlan} from '../../runtime/qa/vfx-gate.mjs';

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

function runCase(definition, side) {
  const energy = resolveVisualEnergy(definition.energy);
  const frames = [];
  const unique = new Set();
  let maxConcurrent = 0;
  let particleSamples = 0;
  let gateIssues = [];
  for (let frame = 0; frame <= definition.frames; frame += 2) {
    const resolved = side === 'A'
      ? {instances: [], skipped: [], audioCues: [], energy}
      : resolveRecipes(definition.events, {frame, fps, energy});
    const active = resolved.instances;
    maxConcurrent = Math.max(maxConcurrent, active.length);
    particleSamples += active.reduce((total, instance) => total + instance.sample.particles.length, 0);
    for (const instance of active) unique.add(instance.effect);
    frames.push({frame, instances: active.map(instance => ({
      id: instance.id, effect: instance.effect, eventId: instance.eventId,
      at: instance.at, age: instance.sample.age, opacity: instance.sample.opacity,
      particles: instance.sample.particles.length,
    }))});
    if (side === 'B') {
      const report = checkVfxPlan({...gate, events: definition.events, instances: active, frame, energy});
      if (!report.passed) gateIssues.push(...report.issues.map(issue => ({frame, ...issue})));
    }
  }
  return {
    side, frames: frames.length, effects: [...unique].sort(), maxConcurrent, particleSamples,
    gate: side === 'A' ? 'n/a' : gateIssues.length === 0 ? 'pass' : 'fail',
    gateIssues: gateIssues.slice(0, 8),
    hash: createHash('sha256').update(stable(frames)).digest('hex'),
  };
}

const results = [];
const started = performance.now();
for (const definition of juiceCases) {
  const a = runCase(definition, 'A');
  const b = runCase(definition, 'B');
  const bAgain = runCase(definition, 'B');
  results.push({
    id: definition.id, title: definition.title, energy: definition.energy,
    events: definition.events.length, durationFrames: definition.frames,
    a: {effects: a.effects.length, maxConcurrent: a.maxConcurrent, gate: a.gate},
    b: {effects: b.effects, maxConcurrent: b.maxConcurrent, particleSamples: b.particleSamples,
      gate: b.gate, gateIssues: b.gateIssues},
    deterministic: b.hash === bAgain.hash,
    hash: b.hash,
  });
}
const elapsed = performance.now() - started;
const output = {
  schema: 'lemo-vfx-juice-benchmark/1',
  method: 'A = story timing without an effect layer; B = shared recipes on the same typed events, camera and model quality.',
  frames: 'all frames sampled every 2 frames, 24 fps',
  passed: results.every(item => item.b.gate === 'pass' && item.deterministic),
  cases: results,
  totals: {
    cases: results.length,
    effectsA: results.reduce((total, item) => total + item.a.effects, 0),
    effectsB: results.reduce((total, item) => total + item.b.effects.length, 0),
    determinism: results.every(item => item.deterministic) ? 'pass' : 'fail',
    gate: results.every(item => item.b.gate === 'pass') ? 'pass' : 'fail',
  },
  performance: {
    resolveAndGateMs: Number(elapsed.toFixed(2)),
    msPerCase: Number((elapsed / results.length / 2).toFixed(2)),
    environment: 'node ' + process.version,
    note: 'Resolve + gate only; Remotion/Three render cost is measured separately in production QA.',
  },
  limits: [
    'No human audience study; the A/B comparison measures capability coverage and determinism, not taste.',
    'One macOS arm64 environment; GPU/platform variance is not sampled.',
    'Effects are validated on event-linked fixtures, not on a finished film in this report.',
  ],
};
const target = fileURLToPath(new URL('./results.json', import.meta.url));
await writeFile(target, JSON.stringify(output, null, 2) + '\n');
console.log(JSON.stringify({passed: output.passed, totals: output.totals,
  performance: output.performance, target}, null, 2));
if (!output.passed) process.exitCode = 1;
