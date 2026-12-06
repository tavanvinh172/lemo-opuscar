import {writeFileSync} from 'node:fs';
import {choreography,fps,jetPoint} from '../../../../../../films/ca-cung-thu/timeline.mjs';
import {resolveActors} from '../../../../runtime/film/schedule.mjs';
import {defineInteraction} from '../../../../runtime/interaction/sequence.mjs';
import {distanceBetween} from '../../../../runtime/interaction/acting.mjs';

const frames=fps*48,beats={anticipate:20,action:25.15,impact:27.15,recover:32,end:38};
const launch=[-.16,-.018,.058],impact=[.90,1.61,-.012];

const strike=defineInteraction({
  beats,origin:(time,{mouth})=>mouth,target:impact,path:jetPoint,tolerance:.057,
  events:[{name:'splash',at:'impact'}],
});

function marksAt(frame){
  const q=choreography({frame});
  const fish=resolveActors([{key:'fish',id:'archer',cues:[{start:0,end:frames,behavior:'shoot',
    params:{position:q.fishPosition,pitch:q.aim,yaw:q.yaw,target:q.focus,clock:q.t,effort:.5}}]}],
  {frame,fps,interactions:choreography}).find(actor=>actor.key==='fish');
  return fish.sample.landmarks;
}

const marksByFrame=Array.from({length:frames},(_,frame)=>marksAt(frame));
let maxMouth=0,maxTip=0,maxOrigin=0,maxDormant=0,maxSettled=0,firedFrames=0,jetFrames=0,dormantFrames=0;
const laneMax={anticipation:0,action:0,reaction:0,recovery:0};
for(let frame=0;frame<frames;frame++){
  const q=choreography({frame}),marks=marksByFrame[frame];
  maxMouth=Math.max(maxMouth,distanceBetween(marks.mouth,q.fishMouth));
  const resolved=strike.at(q.t,{mouth:marks.mouth});
  if(q.jetVisible){maxTip=Math.max(maxTip,distanceBetween(resolved.tip,q.tip));jetFrames++;}
  else if(q.t<beats.action){maxDormant=Math.max(maxDormant,distanceBetween(resolved.tip,marks.mouth));dormantFrames++;}
  else maxSettled=Math.max(maxSettled,distanceBetween(resolved.tip,q.tip));
  for(const lane of Object.keys(laneMax))laneMax[lane]=Math.max(laneMax[lane],Math.abs(resolved.phase[lane]-q.beat[lane]));
  if(q.t>=beats.action&&q.t<=beats.impact)maxOrigin=Math.max(maxOrigin,distanceBetween(resolved.origin,launch));
  if(resolved.fired.includes('splash'))firedFrames++;
}
const releaseGap=distanceBetween(strike.at(beats.action,{mouth:marksByFrame[604].mouth}).origin,launch);
const atImpact=strike.at(beats.impact,{mouth:marksByFrame[652].mouth});
const sampleTime=26.2;
const repeatIdentical=JSON.stringify(strike.at(sampleTime,{mouth:marksByFrame[Math.round(sampleTime*fps)].mouth}))
  ===JSON.stringify(strike.at(sampleTime,{mouth:marksByFrame[Math.round(sampleTime*fps)].mouth}));
const evidence={
  proof:'v1.5 PoC 01 - public landmarks and InteractionSequence',
  baseline:{film:'ca-cung-thu-1.0',commit:'7eb089654bde99c35829150b1f452f62e312c319',fps,frames},
  api:['runtime/interaction/landmarks.mjs','runtime/interaction/sequence.mjs',
    'runtime/characters/archerfish/landmarks.mjs'],
  checks:{
    mouthParity:{frames,maxDelta:maxMouth,tolerance:1e-12,pass:maxMouth<1e-12},
    jetTipParity:{frames:jetFrames,maxDelta:maxTip,tolerance:1e-12,pass:maxTip<1e-12},
    dormantTipFollowsMouth:{frames:dormantFrames,maxDelta:maxDormant,tolerance:1e-12,pass:maxDormant<1e-12},
    settledTipParity:{maxDelta:maxSettled,tolerance:1e-12,pass:maxSettled<1e-12},
    phaseParity:{lanes:laneMax,tolerance:1e-12,pass:Math.max(...Object.values(laneMax))<1e-12},
    releaseOriginGap:{releaseGap,strikeWindowMax:maxOrigin,tolerance:1e-12,
      pass:Math.max(releaseGap,maxOrigin)<1e-12},
    contactAtImpact:{separation:atImpact.contact.separation,tolerance:.057,
      touching:atImpact.contact.touching,pass:atImpact.contact.touching},
    eventAtImpact:{fired:atImpact.fired,pass:atImpact.fired.length===1&&atImpact.fired[0]==='splash'},
    determinism:{sampleTime,repeatIdentical,pass:repeatIdentical},
    firedFrames:{count:firedFrames,pass:firedFrames>0},
  },
  landmarkVocabulary:Object.keys(marksByFrame[0]),
  beats,launch,impact,
};
const failed=Object.values(evidence.checks).filter(check=>check&&check.pass===false);
writeFileSync(new URL('./evidence.json',import.meta.url),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence,null,2));
if(failed.length)process.exitCode=1;
