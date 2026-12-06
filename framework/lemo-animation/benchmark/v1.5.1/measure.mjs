import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {legMeshes,legSpec,wingDeform,wingGeometry} from '../../runtime/characters/kingfisher/model.mjs';
import {artHead,kingfisherLooks} from '../../runtime/characters/kingfisher/art-model.mjs';
import {makeFeatherWing,updateFeatherWing} from '../../runtime/characters/kingfisher/feathers.mjs';
import {createArtFeet} from '../../runtime/characters/kingfisher/art-feet.mjs';
import {artReachLimit,fitKingfisherStance} from '../../runtime/characters/kingfisher/recovery-pose.mjs';
import {rotatePoint} from '../../runtime/interaction/landmarks.mjs';
import {triangleAreas} from '../../runtime/qa/geometry.mjs';
import {resolveActors} from '../../runtime/film/schedule.mjs';

const [historicalPath,previewPath]=process.argv.slice(2);
if(!historicalPath||!previewPath)throw new Error('Pass historical timeline.mjs and recovery motion.mjs');
const [history,preview]=await Promise.all([historicalPath,previewPath].map(path=>import(pathToFileURL(resolve(path)).href)));
const wingsLegacy=[-1,1].map(side=>wingGeometry(side));
const geometryThreshold=1e-10;
const areas=geometry=>triangleAreas(geometry,{minimum:geometryThreshold});
wingsLegacy.forEach(wing=>wingDeform(wing,0));
const degenerateLegacy=wingsLegacy.reduce((sum,wing)=>sum+areas(wing).belowMinimum,0);
let minFeatherArea=Infinity,featherCases=0,degenerateArt=0,invalidArt=0;
for(const look of Object.values(kingfisherLooks))for(const side of [1,-1]){
  const wing=makeFeatherWing(side,look);
  for(const spread of [0,.27,.5,.85,1])for(const follow of [-.9,0,.9]){
    updateFeatherWing(wing,spread,follow);
    const result=areas(wing);
    minFeatherArea=Math.min(minFeatherArea,result.minimumArea);
    degenerateArt+=result.belowMinimum;
    invalidArt+=result.invalid;
    featherCases++;
  }
  wing.dispose();
}
const gap=(pose,side)=>{
  const point=rotatePoint([legSpec.hip[0],legSpec.hip[1],legSpec.hip[2]*side],[0,pose.yaw,pose.pitch],'YXZ');
  const foot=pose.feet[side>0?'left':'right'];
  return Math.hypot(...point.map((n,i)=>n+pose.position[i]-foot[i]));
};
let planted=0,legacyBeyond=0,artBeyond=0,maxLegacyGap=0,maxArtGap=0,anchorDrift=0;
for(let frame=0;frame<history.frames;frame++){
  const interactions=history.choreography({frame});
  const pose=resolveActors(history.scene.actors,{frame,fps:history.fps,interactions})
    .find(actor=>actor.key==='bird').sample.pose;
  if(pose.grip!==1)continue;
  planted++;
  const resolved=fitKingfisherStance(pose);
  for(const side of [1,-1]){
    const a=gap(pose,side),b=gap(resolved,side);
    maxLegacyGap=Math.max(maxLegacyGap,a);
    maxArtGap=Math.max(maxArtGap,b);
    legacyBeyond+=Number(a>artReachLimit);
    artBeyond+=Number(b>artReachLimit);
    const foot=side>0?'left':'right';
    anchorDrift=Math.max(anchorDrift,Math.hypot(...pose.feet[foot].map((n,i)=>n-resolved.feet[foot][i])));
  }
}
const catchBird=preview.birdAt(preview.catchAt);
const prey=preview.preyAt(preview.catchAt,catchBird);
const catchGap=Math.hypot(...prey.center.map((n,i)=>n-catchBird.landmarks.beakTip[i]));
const touchdown=preview.birdAt(6.88);
let plantedPreviewPoses=0,previewBeyond=0;
for(let frame=0;frame<preview.frames;frame++){
  const {pose}=preview.birdAt(frame/preview.fps);
  if(pose.grip===1){
    plantedPreviewPoses++;
    previewBeyond+=Number([1,-1].some(side=>gap(pose,side)>artReachLimit));
  }
}
const step=.00001;
const edgeTimes=[1.985,2.19,2.26,2.46,2.75,3.06,6.60,6.88,7.04,8.50,8.86];
const transitionChecks=edgeTimes.map(time=>{
  const before=preview.birdAt(time-step).pose.position;
  const now=preview.birdAt(time).pose.position;
  const after=preview.birdAt(time+step).pose.position;
  const velocityGap=Math.hypot(...now.map((x,i)=>(after[i]-2*x+before[i])/step));
  return {time,velocityGap};
});
const seekFrames=[207,66,164,23,66,207];
const seekCold=seekFrames.map(frame=>preview.birdAt(frame/preview.fps));
const seekSequential=Array.from({length:preview.frames},(_,frame)=>preview.birdAt(frame/preview.fps));
assert.deepEqual(seekCold,seekFrames.map(frame=>seekSequential[frame]));
if(degenerateArt||invalidArt||artBeyond||previewBeyond||!planted||!legacyBeyond||catchGap>1e-9||anchorDrift||
  transitionChecks.some(({velocityGap})=>velocityGap>.005))process.exitCode=1;

const poseList=Array.from({length:144},(_,i)=>preview.birdAt(3.66+i/48).pose);
const wingsArt=[-1,1].map(side=>makeFeatherWing(side,kingfisherLooks.B));
const legs=createArtFeet();
const sample=(name,work)=>{
  function run(){
    const start=performance.now();
    poseList.forEach(work);
    return (performance.now()-start)/poseList.length;
  }
  run();
  const runs=Array.from({length:5},run).sort((a,b)=>a-b);
  return {name,medianMsPerPose:runs[2],runs};
};
const profile=[
  sample('legacy feet: allocate, generate and dispose',pose=>[1,-1].forEach(side=>legMeshes(side,pose).forEach(g=>g.dispose()))),
  sample('recovery feet: update fixed buffers',pose=>legs.update(pose)),
  sample('legacy wings: update both buffers',pose=>wingsLegacy.forEach(wing=>wingDeform(wing,pose.spread))),
  sample('recovery wings: update both buffers',pose=>wingsArt.forEach(wing=>updateFeatherWing(wing,pose.spread,pose.follow))),
];
const started=performance.now();
const head=artHead(kingfisherLooks.B);
const headBuildMs=performance.now()-started;
const result={geometryThreshold,degenerateLegacy,degenerateArt,invalidArt,featherCases,minFeatherArea,
  reach:{limit:artReachLimit,frames:history.frames,planted,legacyBeyond,artBeyond,maxLegacyGap,maxArtGap,anchorDrift},
  preview:{catchGap,touchdownGrip:touchdown.pose.grip,plantedPreviewPoses,previewBeyond,waterEvents:preview.splashes,
    transitions:{step,unit:'scene units/second',checks:transitionChecks},seekFrames},
  performance:{node:process.version,arch:process.arch,headBuildMs,legacyFootGeometriesPerUpdate:10,
    recoveryFootGeometriesPerUpdate:0,legacyWingTriangles:wingsLegacy[0].index.count/3,
    artWingTriangles:wingsArt[0].index.count/3,samples:poseList.length,profile}};
console.log(JSON.stringify(result,null,2));
head.dispose();
legs.dispose();
[...wingsLegacy,...wingsArt].forEach(wing=>wing.dispose());
