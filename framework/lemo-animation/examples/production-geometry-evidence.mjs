import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {Euler,IcosahedronGeometry,Matrix4,Quaternion,Vector3} from 'three';
import {body as camBody} from '../examples/clownfish/model.mjs';
import {branch,legPose,legs,poseAt} from '../examples/panther-chameleon/model.mjs';
import {createBody,deformBody,frameAt,storyState} from '../examples/corn-snake/model.mjs';
import {sampleCharacter} from '../runtime/characters/catalog.mjs';
import {getEnvironment} from '../runtime/environments/catalog.mjs';
import {reefStoneRadius,tentacleGeometry,tentacleLine} from '../runtime/environments/reef.mjs';
import {triangleAreas,meshIntersections,contactMetrics,deformationMetrics,clearance} from '../runtime/qa/geometry.mjs';
import {filmState} from '../../../films/cam-hai-quy/timeline.mjs';

const output=resolve(process.argv[2]??'../../films/cam-hai-quy/out');
await mkdir(output,{recursive:true});
const cam=camBody();
const mo=deformBody(createBody(),storyState(0));
const env=getEnvironment('reef-shallows');
const stone=new IcosahedronGeometry(1,2).scale(...reefStoneRadius).translate(...env.anchors.reefStone);

function transform(frame){
  const state=filmState(frame);
  const {pose}=sampleCharacter('cam',{frame,fps:24,behavior:state.behavior,progress:state.progress});
  const position=new Vector3(...state.position).add(new Vector3(pose.x,pose.y,pose.z).applyAxisAngle(new Vector3(0,1,0),state.wrapperYaw));
  const q=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),state.wrapperYaw)
    .multiply(new Quaternion().setFromEuler(new Euler(0,pose.yaw,pose.roll)));
  return {state,matrix:new Matrix4().compose(position,q,new Vector3(1,1,1))};
}
const hardFrames=[0,48,199,310,417,498,630,831,1007];
const hard=hardFrames.map(frame=>({frame,...meshIntersections(cam,stone,{matrixA:transform(frame).matrix,maxHits:20})}));
const intentional=[];
for(const frame of [417,452,490]){
  const {state,matrix}=transform(frame);
  for(const i of Array.from({length:39},(_,i)=>i)){
    const phase=i*2.39996323,t=state.t,reactivity=state.reactivity;
    const midpoint=tentacleLine(i,0).getPoint(0);
    const amount=.034*Math.sin(phase+t*2.6)+.021*Math.cos(i+t*1.4);
    const rotation=new Euler(amount+reactivity*.12*Math.sin(phase),0,amount-reactivity*.12*Math.cos(phase));
    const run=new Matrix4().makeRotationFromEuler(rotation).multiply(new Matrix4().makeTranslation(...midpoint.clone().negate().toArray()));
    const position=new Vector3(...env.anchors.shelter).add(midpoint);
    const matrixB=new Matrix4().makeTranslation(...position.toArray()).multiply(run);
    const part=tentacleGeometry(i,0);
    const result=meshIntersections(cam,part,{matrixA:matrix,matrixB,maxHits:4});
    if(result.hits)intentional.push({frame,i,...result});
    part.dispose();
  }
}
const sampleSet=[];
for(let frame=0;frame<144;frame++){
  const pose=poseAt(frame);
  for(const leg of legs){
    const point=legPose(leg,pose);
    const y=point.toe.y+pose.y-branch.y, z=point.toe.z;
    sampleSet.push({id:leg.i,frame,stance:point.stance,
      position:[point.branchX,branch.radius*Math.atan2(z,y)],gap:Math.hypot(y,z)-branch.radius});
  }
}
const floor=Array.from({length:1008},(_,frame)=>{
  const {state,matrix}=transform(frame);
  return {id:'cam-body',frame,stance:false,position:[state.position[0],state.position[2]],
    gap:clearance(cam,env.heightAt,matrix)};
});
const snakePoints=Array.from({length:216},(_,frame)=>Array.from({length:33},(_,i)=>frameAt(i/32,storyState(frame)).center.toArray()));
const report={
  schema:'lemo-geometry-qa/1',
  checks:[
    {id:'cam-triangle-area',kind:'triangleArea',metrics:triangleAreas(cam,{minimum:1e-8}),
      scope:'All main body triangles, excluding fins and eyes. Scene units squared.'},
    {id:'mo-triangle-area',kind:'triangleArea',metrics:triangleAreas(mo,{minimum:1e-9}),
      scope:'All main body triangles in pose zero, excluding eyes and tongue. Scene units squared.'},
    {id:'cam-vs-reef-rock',kind:'collision',scope:'Full Cam body surface against the registered hard reef stone. Nine shot/behavior poses. This test concerns intersection, not containment.',
      metrics:{hits:hard.reduce((n,result)=>n+result.hits,0),candidates:hard.reduce((n,result)=>n+result.candidates,0),
        truncated:hard.some(result=>result.truncated)},samples:hard},
    {id:'cam-vs-sand',kind:'contact',scope:'Cam main body vertices vs the elevation function at all 1,008 frames. Fish has no stance interval.',
      metrics:contactMetrics(floor),minimumGap:Math.min(...floor.map(sample=>sample.gap))},
    {id:'la-wrist-stance',kind:'contact',scope:'Four wrist targets on the perch cylinder over all 144 frames. Position measures axial and angular drift. Toe mesh penetration is outside this proxy.',
      metrics:contactMetrics(sampleSet)},
    {id:'mo-spine-strain',kind:'deformation',scope:'32 consecutive centerline edges on the spline over all 216 poses. The modeled surface and eyes are outside this exact strain calculation.',
      metrics:deformationMetrics(snakePoints[0],snakePoints,Array.from({length:32},(_,i)=>[i,i+1]))},
  ],
  allowedContacts:{camWithAnemone:{scope:'Cam main body against flexible tentacle surfaces at three frames in the retreat. Hits capped at four per tested pair. Visual adjustment and allowed collision are separate from solid prop clearance.',
    samples:intentional}},
};
await writeFile(resolve(output,'geometry-qa.json'),JSON.stringify(report,null,2)+'\n');
for(const {id,metrics} of report.checks)console.log(id,metrics);
console.log('Anemone contact pairs',intentional.length);
