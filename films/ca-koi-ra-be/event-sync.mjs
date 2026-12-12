// Event sync for "Lớn hơn chiếc bể". Onsets are measured from the same data the render draws or
// plays: camera cuts from the view objects, props from the staging state, the jump and release
// from the posed fish, captions from the active cue, Foley from the synthesized WAV.
import {readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkEventSync} from
  '../../framework/lemo-animation/runtime/interaction/frame-cache.mjs';
import {activeCue} from '../../framework/lemo-animation/runtime/film/schedule.mjs';
import {createProductionLock, writeJson} from
  '../../framework/lemo-animation/tools/production-lock.mjs';
import {cameraAt} from './camera.mjs';
import {koiAt, largeTankTransform, pondStateAt, smallTankTransform, waterEvents} from './stage.mjs';
import {build, captions, events, fps, frames, jump, release, shots, surfaceBeat, swap} from './timeline.mjs';

const directory = dirname(fileURLToPath(import.meta.url));
const lock = await createProductionLock(resolve(directory, 'production.json'));
const problems = [];
const fail = message => problems.push(message);

// ---------------------------------------------------------------- camera: every cut the render makes
// Views move inside a shot (dolly, drift), so a cut is a change of view id; between cuts the
// position must stay continuous frame to frame.
const cuts = [];
let maxStep = 0;
for (let frame = 1; frame < frames; frame++) {
  const before = cameraAt(frame - 1), after = cameraAt(frame);
  if (before.id !== after.id) { cuts.push(frame); continue; }
  maxStep = Math.max(maxStep, Math.hypot(...after.position.map((value, index) => value - before.position[index])));
}
if (JSON.stringify(cuts) !== JSON.stringify(shots.slice(1).map(shot => shot.start))) {
  fail('Camera cuts do not match the shot boundaries: ' + cuts.join(','));
}
if (maxStep > 0.2) fail('Camera jumps inside a shot by ' + maxStep.toFixed(3) + ' units per frame');

// ---------------------------------------------------------------- props: the staging state
const firstFrame = (from, to, predicate) => {
  for (let frame = from; frame <= to; frame++) if (predicate(frame)) return frame;
  return null;
};
const propOnsets = {
  swapLift: firstFrame(swap.lift[0] - 10, swap.lift[1] + 10, frame => smallTankTransform(frame).x < -0.001),
  installDone: firstFrame(swap.drop[0] - 10, swap.drop[1] + 20, frame => largeTankTransform(frame).y < 0.001),
  digStart: firstFrame(build.outline[0] - 10, build.dig[0] + 30, frame => pondStateAt(frame).construction.dig.contact !== null),
  liner: firstFrame(build.liner[0] - 10, build.liner[1] + 20, frame => pondStateAt(frame).liner > 0.001),
  fillDone: firstFrame(build.fill[0] - 10, build.fill[1] + 20, frame => pondStateAt(frame).stage === 'full'),
};

// ---------------------------------------------------------------- character: posed fish
const jumpOnset = (() => {
  let best = null, bestY = -Infinity;
  for (let frame = jump.start; frame < jump.end; frame++) {
    const fish = koiAt(frame).find(item => item.id === jump.fish);
    if (fish.position[1] > bestY) { bestY = fish.position[1]; best = frame; }
  }
  return best;
})();
const releaseOnset = firstFrame(release.start, release.start + 30, frame => {
  const fish = koiAt(frame).find(item => item.id === release.fish[0]);
  return fish.state === 'EXITING';
});
const surfaceOnset = firstFrame(surfaceBeat.start, surfaceBeat.end, frame =>
  koiAt(frame).every(fish => fish.behavior === 'surface'));

// ---------------------------------------------------------------- caption banners
const captionOnset = id => {
  const cue = captions.find(item => item.id === id);
  for (let frame = 0; frame < frames; frame++) if (activeCue(captions, frame) === cue) return frame;
  return null;
};
const captionOnsets = {
  release: captionOnset('release'),
  surfaceLoop: captionOnset('loop'),
};

// ---------------------------------------------------------------- Foley: tonal onset in the WAV
const wav = readFileSync(resolve(directory, 'out/r04/score.wav'));
let cursor = 12, data = null, rate = null;
while (cursor + 8 <= wav.length) {
  const id = wav.toString('ascii', cursor, cursor + 4);
  const size = wav.readUInt32LE(cursor + 4);
  if (id === 'fmt ') rate = wav.readUInt32LE(cursor + 12);
  if (id === 'data') { data = wav.subarray(cursor + 8, cursor + 8 + size); break; }
  cursor += 8 + size + (size % 2);
}
if (!data || !rate) fail('score.wav has no fmt/data chunk');
const channels = wav.readUInt16LE(22);
const samplesPerFrame = rate / fps;
const sample = position => {
  let value = 0;
  for (let channel = 0; channel < channels; channel++)
    value += data.readInt16LE((position * channels + channel) * 2) / 32768;
  return value / channels;
};
const bandEnergy = (frame, hertz) => {
  let total = 0;
  for (let step = -0.2; step <= 0.201; step += 0.05) {
    const omega = 2 * Math.PI * hertz * (1 + step) / rate;
    let real = 0, imaginary = 0;
    for (let n = 0; n < samplesPerFrame; n++) {
      const position = Math.round(frame * samplesPerFrame) + n;
      if (position >= data.length / (2 * channels)) break;
      const value = sample(position);
      real += value * Math.cos(omega * n);
      imaginary += value * Math.sin(omega * n);
    }
    total += (real * real + imaginary * imaginary) / samplesPerFrame / samplesPerFrame;
  }
  return total;
};
const median = values => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const wavOnset = (frame, hertz) => {
  const energy = [], span = 26;
  for (let index = Math.max(0, frame - span); index <= Math.min(frames - 1, frame + span); index++)
    energy.push({frame: index, value: bandEnergy(index, hertz)});
  const bed = median(energy.map(row => row.value));
  const peak = energy.find(row => Math.abs(row.frame - frame) <= 8 && row.value > bed * 3);
  return peak?.frame ?? null;
};
const foleyOnsets = {
  swapLift: wavOnset(swap.lift[0], 95),
  installDone: wavOnset(swap.drop[1], 62),
  jump: wavOnset(jump.apex, 700),
  digStart: wavOnset(build.dig[0], 120),
  liner: wavOnset(build.liner[0], 240),
  release: wavOnset(release.start, 480),
  surfaceLoop: wavOnset(surfaceBeat.surface, 860),
};

const waterFoley = waterEvents.releaseSplashes.map(contact => {
  const expected = Math.ceil(contact.frame);
  const candidates = [expected-1,expected,expected+1,expected+2];
  const observed = candidates.reduce((best,frame) =>
    bandEnergy(frame,1220) > bandEnergy(best,1220) ? frame : best);
  const baseline = median(Array.from({length:12},(_,index) => bandEnergy(expected-24-index,1220)));
  const ratio = bandEnergy(observed,1220) / Math.max(baseline,1e-12);
  if (ratio < 3 || Math.abs(observed-contact.frame)>2) fail('Missing Foley at ' + contact.id);
  return {id:contact.id,contact:contact.frame,observed,ratio};
});

// ---------------------------------------------------------------- the measured tracks
const measured = {
  prop: propOnsets,
  character: {jump: jumpOnset, release: releaseOnset, surfaceLoop: surfaceOnset},
  caption: captionOnsets,
  foley: foleyOnsets,
};
const tolerance = {prop: 8, character: 10, caption: 6, foley: 8};
const rows = [];
const reports = {};
for (const track of Object.keys(measured)) {
  const covered = events.filter(event => event.tracks.includes(track));
  const tracks = covered.map(event => ({event: event.id, track, frame: measured[track][event.id] ?? -1}));
  const check = checkEventSync(covered, tracks, {fps, required: [track], tolerance: tolerance[track]});
  reports[track] = {tolerance: tolerance[track], passed: check.passed, rows: check.rows};
  rows.push(...check.rows);
  if (!check.passed) fail('Event sync failed on the ' + track + ' track');
}
for (const event of events) {
  for (const track of event.tracks) {
    if (measured[track]?.[event.id] === undefined || measured[track][event.id] === null)
      fail('Event ' + event.id + ' declares ' + track + ' without a measured onset');
  }
}

const evidence = {
  schema: 'lemo-event-sync/1',
  sourceFingerprint: lock.sourceFingerprint,
  fps,
  events: events.map(({id, time, scene, tracks}) => ({id, time, scene, tracks})),
  cuts,
  measured: Object.fromEntries(Object.entries(measured).map(([track, value]) =>
    [track, Object.fromEntries(Object.entries(value).map(([id, onset]) => [id, onset ?? null]))])),
  tracks: reports,
  waterFoley,
  rows,
  passed: problems.length === 0,
  problems,
};
await writeJson(resolve(directory, 'out/r04/event-sync.json'), evidence);
for (const row of rows) {
  console.log(row.event, row.track, 'expected', row.expected, 'observed', row.observed ?? '-',
    'delta', row.delta ?? '-', row.issue ?? '');
}
console.log('cuts', cuts.join(','), '| passed', evidence.passed);
if (!evidence.passed) {
  for (const problem of problems) console.error(problem);
  process.exitCode = 1;
}
