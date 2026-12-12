// Geometry QA for "Lớn hơn chiếc bể". Every number is measured from the functions the render
// draws with: the posed koi surface, the fish positions and the water volumes of the tanks,
// tub and pond. The authored flights (the jump, the release arc) are measured on their own.
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {contactMetrics, triangleAreas} from
  '../../framework/lemo-animation/runtime/qa/geometry.mjs';
import {koiBody} from '../../framework/lemo-animation/runtime/characters/koi/model.mjs';
import {createProductionLock, writeJson} from
  '../../framework/lemo-animation/tools/production-lock.mjs';
import {WORLD, koiAt, landmarksAt, largeTankWater, pondStateAt, measurePondEntries}
  from './stage.mjs';
import {frames, jump, release} from './timeline.mjs';

const directory = dirname(fileURLToPath(import.meta.url));
const lock = await createProductionLock(resolve(directory, 'production.json'));

// ---------------------------------------------------------------- posed koi surface

const bodyCases = [
  {frame: 40, id: 'kohaku'},
  {frame: 200, id: 'kohaku'},
  {frame: jump.apex, id: jump.fish},
  {frame: release.start + 8, id: release.fish[0]},
];
const bodyReports = bodyCases.map(({frame, id}) => {
  const fish = koiAt(frame).find(item => item.id === id);
  return triangleAreas(koiBody(fish.pose, fish.pattern), {minimum: 1e-12});
});
const total = key => bodyReports.reduce((sum, report) => sum + report[key], 0);
const koiSurface = {
  faces: total('faces'), invalid: total('invalid'), belowMinimum: total('belowMinimum'),
  minimumArea: Math.min(...bodyReports.map(report => report.minimumArea)),
  maximumArea: Math.max(...bodyReports.map(report => report.maximumArea)), threshold: 1e-12,
};

// ---------------------------------------------------------------- water volumes

function boxGap(box, point) {
  const [x, y, z] = point;
  return Math.min(box.hx - Math.abs(x - box.cx), box.hz - Math.abs(z - box.cz),
    y - box.bottom, box.top - y);
}
function pondGap(frame, point) {
  const level = pondStateAt(frame).level ?? WORLD.pond.surface;
  const rx = 1.62, rz = 1.14;
  const r = Math.hypot((point[0] - WORLD.pond.x) / rx, (point[2] - WORLD.pond.z) / rz);
  const lateral = (1 - r) * Math.min(rx, rz);
  const vertical = Math.min(point[1] - (WORLD.pond.floor + 0.05), level - point[1]);
  return Math.min(lateral, vertical);
}
function gapAt(frame, water, point) {
  if (water === 'pond') return pondGap(frame, point);
  if (water === 'small') return boxGap({cx: 1.0, cz: -1.55, hx: 0.34, hz: 0.16,
    bottom: 0.95, top: 1.215}, point);
  if (water === 'tub') return boxGap({cx: 2.18, cz: -1.28, hx: 0.33, hz: 0.20,
    bottom: 0.03, top: 0.195}, point);
  return boxGap({cx: 1.0, cz: -1.55, hx: 0.54, hz: 0.24,
    bottom: 0.95, top: largeTankWater(frame) - 0.005}, point);
}

// ---------------------------------------------------------------- fish in water

const centreSamples = [];
const bodySamples = [];
for (let frame = 0; frame < frames; frame++) {
  const marks = landmarksAt(frame);
  for (const fish of koiAt(frame)) {
    const water = fish.owner;
    if (!water || water === 'buckets' || (fish.state && fish.state !== 'ACTIVE')) continue;
    if (water === 'large' && fish.id === jump.fish && frame >= jump.start && frame < jump.end) continue;
    centreSamples.push({id: fish.id, frame, position: fish.position,
      gap: gapAt(frame, water, fish.position), stance: false});
    if (water === 'large' || water === 'pond' && fish.pose.pitch < .1) {
      for (const key of ['nose', 'tail']) {
        const point = marks.fish[fish.id][key];
        bodySamples.push({id: fish.id + '-' + key, frame, position: point,
          gap: gapAt(frame, water, point), stance: false});
      }
    }
  }
}

// ---------------------------------------------------------------- authored flights

// The jump clears the water on purpose; the only fixed ceiling is the tank light bar.
const BAR_BOTTOM = 1.476;
const jumpSamples = [];
for (let frame = jump.start; frame < jump.end; frame++) {
  const fish = koiAt(frame).find(item => item.id === jump.fish);
  const top = fish.position[1] + 0.236 * fish.scale;
  jumpSamples.push({id: 'top', frame, position: [0, top, 0], gap: BAR_BOTTOM - top, stance: false});
}

// The head must cross inside the finite pond surface, as measured from the posed fish.
const entrySamples = measurePondEntries().map((contact, index) => {
  if (!contact) throw new Error('No measured pond entry for ' + release.fish[index]);
  const {entity: id, frame, at: position} = contact;
  return {id, frame, position, gap: pondGap(frame, position), stance: false};
});

const checks = [
  {id: 'koi-body', kind: 'triangleArea',
    scope: 'Posed koi body surfaces in the small tank, at the surface, mid-jump and at release',
    metrics: koiSurface},
  {id: 'fish-water', kind: 'contact',
    scope: 'Every visible fish centre against the water volume of its current tank, tub or pond, all frames except the authored jump and release flights',
    metrics: contactMetrics(centreSamples)},
  {id: 'fish-clearance', kind: 'contact',
    scope: 'Nose and tail of every fish in the large tank and the pond against the same water volumes, flight frames excluded',
    metrics: contactMetrics(bodySamples)},
  {id: 'jump-below-bar', kind: 'contact',
    scope: 'Top of the jumping koi (body half-height 0.236 model units) against the tank light bar underside at 1.476 m, authored jump frames',
    metrics: contactMetrics(jumpSamples)},
  {id: 'release-entry', kind: 'contact',
    scope: 'The three release entries against the pond surface ellipse (1.62 x 1.14 m, centre 0.1 / 3.3)',
    metrics: contactMetrics(entrySamples)},
];

await writeJson(resolve(directory, 'out/r04/geometry-qa.json'),
  {schema: 'lemo-geometry-qa/1', sourceFingerprint: lock.sourceFingerprint, checks});

console.log(JSON.stringify({checks}, null, 2));
