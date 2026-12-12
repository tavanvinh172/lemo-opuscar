import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';
import {mkdir, writeFile} from 'node:fs/promises';
import {createProductionLock} from '../../framework/lemo-animation/tools/production-lock.mjs';
import {checkMotionContinuity} from '../../framework/lemo-animation/runtime/qa/motion-continuity.mjs';
import {koiFinRotation, koiSwayAt} from '../../framework/lemo-animation/runtime/characters/koi/model.mjs';
import {rotatePoint, toWorld} from '../../framework/lemo-animation/runtime/interaction/landmarks.mjs';
import {cameraAt} from './camera.mjs';
import {WORLD, RELEASE_BUCKET, koiAt, landmarksAt, measurePondEntries, pondFootprint, pondTransfers,
  releaseBucketAt, waterEvents} from './stage.mjs';
import {beats, fps, frames, swap} from './timeline.mjs';

const from = 0;
const to = frames - 1;
const start = beats.releaseShot[0];
const evidence = checkMotionContinuity({
  sample: koiAt, from, to, fps, maxStep: .19,
  transitions: pondTransfers.map(transfer => ({...transfer, from: start})),
  cuts: [
    [beats.crowd[0], 'Sang nhịp chật bể sau đoạn cá lớn dần.'],
    [beats.crowd[1], 'Kết thúc nhịp ngoi thở, chuyển sang tháo bể.'],
    [swap.tub[0], 'Lược thao tác bắt cá, cắt tới chậu tạm đã có cá.'],
    [swap.tub[1], 'Lược thao tác trả cá, cắt tới bể mới đã có cá.'],
    [start, 'Chuyển từ cảnh ao hoàn tất sang xô đã mang ra mép ao.'],
  ].map(([frame, reason]) => ({frame, reason, beforeShot: cameraAt(frame - 1).shot,
    afterShot: cameraAt(frame).shot, entities: pondTransfers.map(route => route.id)})),
  clearance(fish, frame) {
    if (frame < start) return [];
    const {position, rotation} = releaseBucketAt(frame);
    const {nose, tail} = landmarksAt(frame).fish[fish.id];
    const tips = [-.265,.265].map(y => {
      const local = rotatePoint([-1.46,y,0],koiFinRotation('tail',fish.pose));
      local[2] += koiSwayAt(-.90,fish.pose);
      return toWorld(local.map(value => value * fish.scale), {
        position: fish.position, rotation: [0,fish.yaw,fish.pose.pitch],
      });
    });
    const points = [fish.position, nose, tail, ...tips];
    const {height, radius} = RELEASE_BUCKET;
    const gaps = [];
    for (const [index, point] of points.entries()) {
      const [x, y, z] = point.map((value, axis) => value - position[axis]);
      const up = -x * Math.sin(rotation) + y * Math.cos(rotation);
      const radial = Math.hypot(x * Math.cos(rotation) + y * Math.sin(rotation), z);
      const tubeRadius = radius * (.84 + .16 * (up / height + .5));
      if (frame < beats.releaseShot[1] && Math.abs(up) <= height / 2) {
        gaps.push({id: 'bucket-wall-' + index, gap: Math.abs(radial - tubeRadius) - .012});
      }
      if (frame < beats.releaseShot[1] && radial < radius * .84) {
        gaps.push({id: 'bucket-floor-' + index, gap: Math.abs(up + height / 2) - .012});
      }
      if (point[0] < position[0] - .16) {
        const floor = pondFootprint(point) ? WORLD.pond.floor : 0;
        gaps.push({id: 'ground-' + index, gap: point[1] - floor});
      }
    }
    return gaps;
  },
  contacts: measurePondEntries().filter(Boolean), events: waterEvents.releaseSplashes,
});
evidence.scope = {from, to, clearanceFrom: start, geometry: 'mõm, tâm, gốc đuôi và hai chóp vây đuôi so với lòng xô, mặt đất và đáy ao'};
evidence.contacts = measurePondEntries();
evidence.phases = Object.fromEntries(pondTransfers.map(({id, boundaries}) => [id, boundaries]));
const project = dirname(fileURLToPath(import.meta.url));
const {sourceFingerprint} = await createProductionLock(resolve(project, 'production.json'));
evidence.sourceFingerprint = sourceFingerprint;
const directory = resolve(project, 'evidence');
await mkdir(directory, {recursive: true});
await writeFile(resolve(directory, 'motion-r04.json'), JSON.stringify(evidence, null, 2) + '\n');
console.log(JSON.stringify(evidence, null, 2));
if (!evidence.passed) process.exitCode = 1;
