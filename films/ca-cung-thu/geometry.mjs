import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {archerBody,archerDeform,archerFin} from '../../framework/lemo-animation/runtime/characters/archerfish/model.mjs';
import {flyBody,wingGeometry} from '../../framework/lemo-animation/runtime/characters/leaf-fly/model.mjs';
import {leafGeometry} from '../../framework/lemo-animation/runtime/environments/production/surfaces.mjs';
import {distanceBetween} from '../../framework/lemo-animation/runtime/interaction/acting.mjs';
import {triangleAreas,contactMetrics} from '../../framework/lemo-animation/runtime/qa/geometry.mjs';
import {resolveActors} from '../../framework/lemo-animation/runtime/film/schedule.mjs';
import {createProductionLock,writeJson} from '../../framework/lemo-animation/tools/production-lock.mjs';
import {fps,scene,choreography,jetPoint} from './timeline.mjs';

const directory=dirname(fileURLToPath(import.meta.url));
const lock=await createProductionLock(resolve(directory,'production.json'));
const t=(time)=>choreography({frame:time*fps});
const sampleFrames=[0,72,246,411,579,604,652,803,854,1151];
function aggregate(geometries){
  const samples=geometries.map(g=>triangleAreas(g,{minimum:1e-10}));
  const total=key=>samples.reduce((result,next)=>result+next[key],0);
  return {faces:total('faces'),invalid:total('invalid'),belowMinimum:total('belowMinimum'),
    minimumArea:Math.min(...samples.map(m=>m.minimumArea)),maximumArea:Math.max(...samples.map(m=>m.maximumArea)),threshold:1e-10};
}
const bodies=sampleFrames.map(frame=>{
  const state=choreography({frame});
  const [{sample:{pose}}]=resolveActors(scene.actors,{frame,fps,interactions:state});
  const geometry=archerBody();
  archerDeform(geometry,geometry.attributes.position.array.slice(),pose);
  return geometry;
});
const fish=[...bodies,...['dorsal','tail','anal','pectoral'].map(archerFin)];
const fly=[flyBody(),wingGeometry()];
const leaf=leafGeometry({shape:'broad'});
const center=.58*16,low=Math.floor(center),k=center-low;
const p=leaf.attributes.position;
const ridge=p.getZ(low*9+4)*(1-k)+p.getZ((low+1)*9+4)*k;
const contact=[];
const avoid=[];
for(let frame=72;frame<652;frame++){
  const state=choreography({frame});
  const leafY=1.401+(state.focus[1]-1.53)+ridge*.59;
  contact.push({id:'feet-center',frame,stance:true,gap:state.flyPosition[1]-leafY,
    position:[state.flyPosition[0],state.flyPosition[2]]});
}
for(let frame=0;frame<1152;frame++){
  const state=choreography({frame});
  avoid.push({id:'actor-center',frame,stance:false,
    gap:distanceBetween(state.fishPosition,[2.10,-1.83,-.27])-.79,position:state.fishPosition});
}
const launch=t(25.15),hit=t(27.15),landing=t(33.42),caught=t(35.58);
const reach=(id,scope,origin,target)=>({id,kind:'reach',scope,metrics:{samples:1,maximum:distanceBetween(origin,target)}});
const checks=[
  {id:'fish-main-surface',kind:'triangleArea',scope:'Main surface at ten behavior poses and four fin shapes',metrics:aggregate(fish)},
  {id:'fly-membrane-body',kind:'triangleArea',scope:'One reusable wing membrane and body surface',metrics:aggregate(fly)},
  reach('jet-launch','Jet origin against the rig mouth at release',jetPoint(launch.launch,launch.impact,0),launch.fishMouth),
  reach('jet-prey','Jet tip against a dorsal thorax proxy scaled by .75 at the impact instant',
    jetPoint(hit.launch,hit.impact,1),[hit.flyPosition[0],hit.flyPosition[1]+.113,hit.flyPosition[2]]),
  reach('prey-landing','Fly coordinate when fall ends against the water ripple center',
    landing.flyPosition,landing.landing),
  reach('fish-catch','Rig mouth position against the floating prey target at the catch',
    caught.fishMouth,caught.flyPosition),
  {id:'fly-leaf',kind:'contact',scope:'Feet centroid against local leaf midrib, while attached. Individual legs outside proxy.',
    metrics:contactMetrics(contact)},
  {id:'fish-avoidance',kind:'contact',scope:'Center of fish against one rock avoidance sphere across 1,152 poses. Whole body outside proxy.',
    metrics:contactMetrics(avoid)},
];
for(const geometry of [...fish,...fly,leaf])geometry.dispose();
await writeJson(resolve(directory,'out/geometry-qa.json'),{schema:'lemo-geometry-qa/1',sourceFingerprint:lock.sourceFingerprint,checks});
console.log(JSON.stringify(checks,null,2));
