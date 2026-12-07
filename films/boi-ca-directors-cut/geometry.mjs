import {getCharacter} from '../../framework/lemo-animation/runtime/characters/catalog.mjs';
import {kingfisherLooks} from '../../framework/lemo-animation/runtime/characters/kingfisher/art-model.mjs';
import {makeFeatherWing,updateFeatherWing} from '../../framework/lemo-animation/runtime/characters/kingfisher/feathers.mjs';
import {flightFrame,kingfisherBillGrip} from '../../framework/lemo-animation/runtime/characters/kingfisher/flight.mjs';
import {legSolution,legSpec} from '../../framework/lemo-animation/runtime/characters/kingfisher/model.mjs';
import {rotatePoint,toWorld} from '../../framework/lemo-animation/runtime/interaction/landmarks.mjs';
import {contactMetrics,triangleAreas} from '../../framework/lemo-animation/runtime/qa/geometry.mjs';
import {createProductionLock,writeJson} from '../../framework/lemo-animation/tools/production-lock.mjs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {birdAt,catchAt,fps,frames,planted,preyAt,splashes} from './timeline.mjs';

const project = dirname(fileURLToPath(import.meta.url));
const file = name => resolve(project,name);
const lock = await createProductionLock(file('production.json'));
const distance = (a,b) => Math.hypot(...a.map((value,i)=>value-b[i]));
const contact = (id,frame,point,gap,stance=true) => ({
  id,frame,position:[point[0],point[2]],gap,stance,
});
let maximum=0;
const stance=[],held=[];
for(let frame=0;frame<frames;frame++){
  const bird=birdAt(frame/fps);
  const {pose}=bird;
  const transform=flightFrame(pose);
  for(const [i,side] of [1,-1].entries()){
    const target=pose.feet[i===0?'left':'right'];
    const local=rotatePoint(target.map((value,j)=>value-pose.position[j]),
      transform.rotation.map(value=>-value),'XZY');
    const leg=legSolution(side,local);
    maximum=Math.max(maximum,distance(leg.root,local));
    const actual=toWorld(leg.end,transform);
    stance.push(contact('foot'+i,frame,actual,pose.plantedFeet[i]?distance(actual,planted[i]):0,pose.plantedFeet[i]));
  }
  const prey=preyAt(frame/fps,bird);
  if(prey.held&&prey.size>.001){
    const {yaw,pitch}=prey.fish.pose;
    const anchor=toWorld(prey.gripOnFish.map(value=>value*prey.size),
      {position:prey.center,rotation:[0,yaw,pitch]});
    const relative=anchor.map((value,i)=>value-prey.anchor[i]);
    held.push(contact('fishGrip',frame,relative,distance(anchor,prey.anchor)));
  }
}
const water=splashes.map(({time,center},i)=>
  contact('billWater'+i,i,center,distance(kingfisherBillGrip(birdAt(time).pose,.998),center)));
const wingTimes=[0,14.48,14.8,15.31,16.6,17.6,18.33,19.5,20.15,21.08,22.67,23.6,24.01,24.25,24.61,30.5];
const triangleStats=[1,-1].flatMap((side,i)=>{
  const geometry=makeFeatherWing(side,kingfisherLooks.B);
  const results=wingTimes.map(time=>{
    const {spread,follow,feather}=birdAt(time).pose.wings[i];
    updateFeatherWing(geometry,spread,follow,feather);
    return triangleAreas(geometry,{minimum:1e-10});
  });
  geometry.dispose();
  return results;
});
const sum=key=>triangleStats.reduce((total,next)=>total+next[key],0);
const checks=[
  {id:'legReach',kind:'reach',scope:'Hip to IK target, both legs across all output frames',
    metrics:{samples:2*frames,maximum}},
  {id:'twoFootStance',kind:'contact',scope:'Solved ankle versus planted top-of-branch proxy. Toe and mesh collision excluded.',
    metrics:contactMetrics(stance)},
  {id:'heldFish',kind:'contact',scope:'Scaled fish centerline grip proxy reprojected through fish rotation against the bill anchor. Mesh interpenetration excluded.',
    metrics:contactMetrics(held)},
  {id:'waterPlane',kind:'contact',scope:'Bill-tip proxy at entry and exit against water-plane origins.',
    metrics:contactMetrics(water)},
  {id:'featherTriangles',kind:'triangleArea',scope:'Both feather meshes at sixteen folded, lift, wet, banked and braking poses.',
    metrics:{faces:sum('faces'),invalid:sum('invalid'),belowMinimum:sum('belowMinimum'),
      minimumArea:Math.min(...triangleStats.map(stat=>stat.minimumArea)),
      maximumArea:Math.max(...triangleStats.map(stat=>stat.maximumArea)),threshold:1e-10}},
];
const prior=preyAt(catchAt-1e-6,birdAt(catchAt-1e-6));
const attached=preyAt(catchAt,birdAt(catchAt));
const sourceFingerprint=lock.sourceFingerprint;
const modelPreservation={look:'B',modelRevision:getCharacter('boi-art').modelRevision};
const transitions={catchCenterDelta:distance(prior.center,attached.center),
  surfaceCrossings:splashes.map(({time,center,direction})=>({time,center,direction}))};
await writeJson(file('out/geometry-qa.json'),{schema:'lemo-geometry-qa/1',sourceFingerprint,modelPreservation,transitions,checks});
console.log(JSON.stringify({transitions,checks},null,2));
