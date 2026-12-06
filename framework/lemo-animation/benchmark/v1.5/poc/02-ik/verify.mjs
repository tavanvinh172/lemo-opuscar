import {writeFileSync} from 'node:fs';
import {twoBoneIK,curlChain} from '../../../../runtime/interaction/ik.mjs';
import {distanceBetween} from '../../../../runtime/interaction/acting.mjs';

const seed=20261206,frames=240,speeds=[.5,1],directions=[1,-1];
let state=seed;
const random=()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296;};

const surfaces={
  'tilted-branch':({p,root})=>[Math.sin(p*5.2)*.5,.34+.09*Math.cos(p*3.1),.12*Math.sin(p*2.3)],
  'rough-ground':({p,root,jitter})=>[-.42+.84*p,.14+.05*Math.sin(p*6.1)+jitter*.012,.09*Math.sin(p*4.7)],
  'water-edge':({p,root,jitter})=>[-.48+.96*p,.19+.018*Math.sin(p*7.3),-.24+.48*p+.05*Math.sin(p*5.9)+jitter*.008],
};

const toeLengths=[.055,.05,.045];

function run(){
  const samples=[];
  let maxEndError=0,maxKneeStep=0,maxToeError=0,maxReach=0,clamped=0,minPole=Infinity,nonFinite=0;
  for(const [surface,targetAt] of Object.entries(surfaces))for(const direction of directions)for(const speed of speeds){
    let previousKnee=null;
    for(let frame=0;frame<frames;frame++){
      const p=Math.min(1,direction*speed*(frame/(frames-1))+(direction<0?1:0));
      const jitter=random()-.5,root=[.02,.98,.01],target=targetAt({p,root,jitter});
      const solved=twoBoneIK({root,target,upper:.62,lower:.58,pole:[0,0,1]});
      const endError=distanceBetween(solved.end,target);
      if(![...solved.knee,...solved.end].every(Number.isFinite))nonFinite++;
      if(solved.clamped)clamped++;
      maxEndError=Math.max(maxEndError,endError);
      maxReach=Math.max(maxReach,solved.reach);
      const pole=root.map((value,i)=>target[i]-value),reach=Math.hypot(...pole);
      const directionUnit=pole.map(value=>value/reach),kneeVector=solved.knee.map((value,i)=>value-root[i]);
      const along=kneeVector[0]*directionUnit[0]+kneeVector[1]*directionUnit[1]+kneeVector[2]*directionUnit[2];
      const perpendicular=kneeVector.map((value,i)=>value-directionUnit[i]*along);
      minPole=Math.min(minPole,Math.hypot(...perpendicular));
      if(previousKnee)maxKneeStep=Math.max(maxKneeStep,distanceBetween(previousKnee,solved.knee));
      previousKnee=solved.knee;
      const ahead=Math.min(1,p+.002),behind=Math.max(0,p-.002);
      const tangent=(ahead>p?targetAt({p:ahead,root,jitter}).map((value,i)=>value-target[i])
        :target.map((value,i)=>value-targetAt({p:behind,root,jitter})[i]));
      const toes=curlChain({root:solved.end,direction:tangent,lengths:toeLengths,curl:.55,axis:[0,1,0]});
      for(let i=1;i<toes.points.length;i++)
        maxToeError=Math.max(maxToeError,Math.abs(distanceBetween(toes.points[i-1],toes.points[i])-toeLengths[i-1]));
      samples.push({surface,direction,speed,frame,end:solved.end,knee:solved.knee,tip:toes.tip});
    }
  }
  return {samples,maxEndError,maxKneeStep,maxToeError,maxReach,clamped,minPole,nonFinite};
}

const started=process.hrtime.bigint();
const first=run();
const elapsed=Number(process.hrtime.bigint()-started)/1e6;
state=seed;
const second=run();
const repeatIdentical=JSON.stringify(first.samples)===JSON.stringify(second.samples);
const evidence={
  proof:'v1.5 PoC 02 - two-bone IK and toe curl',
  baseline:{commit:'7eb089654bde99c35829150b1f452f62e312c319',reference:['A05','A06']},
  method:{seed,frames,speeds,directions,surfaces:Object.keys(surfaces),toeLengths,curl:.55},
  metrics:{solves:first.samples.length,maxEndError:first.maxEndError,maxKneeStep:first.maxKneeStep,
    maxToeLengthError:first.maxToeError,maxReach:first.maxReach,clamped:first.clamped,
    minPolePerpendicular:first.minPole,nonFinite:first.nonFinite},
  timing:{ms:elapsed,perSolveUs:elapsed*1000/first.samples.length},
  checks:{
    reachableTargets:{clamped:first.clamped,maxError:first.maxEndError,tolerance:1e-12,
      pass:first.clamped===0&&first.maxEndError<1e-12},
    finite:{nonFinite:first.nonFinite,pass:first.nonFinite===0},
    continuity:{maxKneeStep:first.maxKneeStep,tolerance:.08,pass:first.maxKneeStep<.08},
    poleSide:{minPerpendicular:first.minPole,tolerance:1e-9,pass:first.minPole>1e-9},
    toeLengths:{maxError:first.maxToeError,tolerance:1e-12,pass:first.maxToeError<1e-12},
    determinism:{repeatIdentical,pass:repeatIdentical},
  },
};
const failed=Object.values(evidence.checks).filter(check=>check.pass===false);
writeFileSync(new URL('./evidence.json',import.meta.url),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence,null,2));
if(failed.length)process.exitCode=1;
