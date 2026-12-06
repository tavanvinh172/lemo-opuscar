import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {legs,legPose,legMeshes,tailMesh} from '../../framework/lemo-animation/runtime/characters/panther-chameleon/model.mjs';
import {resolveActors} from '../../framework/lemo-animation/runtime/film/schedule.mjs';
import {triangleAreas,contactMetrics} from '../../framework/lemo-animation/runtime/qa/geometry.mjs';
import {createProductionLock,writeJson} from '../../framework/lemo-animation/tools/production-lock.mjs';
import {perch,scene,forestInteractions,fps} from './timeline.mjs';

const directory=dirname(fileURLToPath(import.meta.url));
const lock=await createProductionLock(resolve(directory,'production.json'));
const sample=frame=>resolveActors(scene.actors,{frame,fps,interactions:forestInteractions({frame})})[0].sample.pose;
const wrist=[];
let maximum=0;
for(let frame=0;frame<scene.end;frame++){
  const pose=sample(frame);
  for(const leg of legs){
    const foot=legPose(leg,pose);
    const point=foot.toe.clone().applyQuaternion(pose.orientation);
    point.x+=pose.x;point.y+=pose.y;point.z+=pose.z;
    const ring=perch.at(foot.distanceOnPerch);
    const gap=point.clone().sub(ring.center).length()-perch.radius;
    maximum=Math.max(maximum,foot.reach);
    wrist.push({id:leg.i,frame,stance:foot.stance,gap,position:point.toArray()});
  }
}
const extremes=[0,552,606,647,702,756,815,816,940,1151];
const metrics={faces:0,invalid:0,belowMinimum:0,minimumArea:Infinity,maximumArea:0,threshold:1e-10};
for(const frame of extremes){
  const pose=sample(frame);
  for(const mesh of [...legs.flatMap(leg=>legMeshes(leg,pose)),tailMesh(pose)]){
    const m=triangleAreas(mesh,{minimum:1e-10});
    for(const key of ['faces','invalid','belowMinimum'])metrics[key]+=m[key];
    metrics.minimumArea=Math.min(metrics.minimumArea,m.minimumArea);
    metrics.maximumArea=Math.max(metrics.maximumArea,m.maximumArea);
    mesh.dispose();
  }
}
const report={schema:'lemo-geometry-qa/1',sourceFingerprint:lock.sourceFingerprint,checks:[
  {id:'la-branch-wrists',kind:'contact',scope:'4 wrist targets and branch centerline in 1,152 frames. Does not measure individual toe penetration.',
    metrics:contactMetrics(wrist)},
  {id:'la-leg-reach',kind:'reach',scope:'Hip-to-wrist distance against the combined reach of the two leg links.',
    metrics:{maximum,samples:wrist.length}},
  {id:'la-extreme-limbs',kind:'triangleArea',scope:'Leg, digit and tail surfaces in ten limit poses.',
    metrics,frames:extremes},
]};
await writeJson(resolve(directory,'out/geometry-qa.json'),report);
console.log(JSON.stringify(report.checks,null,2));
