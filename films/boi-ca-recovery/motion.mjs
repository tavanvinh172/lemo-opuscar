import {getCharacter,sampleCharacter} from '../../framework/lemo-animation/runtime/characters/catalog.mjs';
import {createBranch} from '../../framework/lemo-animation/runtime/environments/branch.mjs';
import {fitKingfisherStance} from '../../framework/lemo-animation/runtime/characters/kingfisher/recovery-pose.mjs';
import {poseTransform,toWorld} from '../../framework/lemo-animation/runtime/interaction/landmarks.mjs';
import {mix,smooth,TAU} from '../../framework/lemo-animation/runtime/mesh.mjs';

export const fps=24, frames=240;
export const branch=createBranch({points:[[-3.22,1.25,-1.24],[-2.53,1.39,-.64],[-1.69,1.34,-.36],
  [-1.22,1.31,-.28],[-.75,1.29,-.31],[-.49,1.23,-.19]],radius:.099});
const perchFrame=branch.at(2.11);
const perch=perchFrame.center.clone().addScaledVector(perchFrame.normal,.099).toArray();
const perchAxis=perchFrame.forward.toArray();
export const rest=[perch[0]-.07,perch[1]+.398,perch[2]];
const path=[
  [0,...rest],[.72,...rest],[1.50,rest[0]+.05,rest[1]-.042,rest[2]],
  [1.93,rest[0]-.052,rest[1]-.105,rest[2]],[2.08,rest[0]+.16,rest[1]+.035,rest[2]+.056],
  [2.26,-.65,1.91,.02],[2.45,-.06,1.12,.13],[2.68,.45,-.49,.19],
  [2.82,.69,-.83,.32],[3.02,.95,-.46,.51],[3.26,1.33,.47,.63],
  [3.72,1.62,1.20,.82],[4.21,1.26,1.76,.91],[4.69,.40,2.04,.94],
  [5.38,-.54,1.97,.64],[6.08,rest[0]-.16,rest[1]+.135,.12],
  [6.60,rest[0]-.15,rest[1]+.035,rest[2]+.15],[6.88,...rest],[7.04,rest[0],rest[1]-.05,rest[2]],[7.26,...rest],
];
const angle=[
  [0,.15,-.03,0],[.58,.09,-.12,0],[1.49,-.13,-.32,0],[1.95,.24,-.05,0],[2.23,-.12,-.26,0],
  [2.48,-1.14,-.10,-.13],[2.70,-1.01,-.07,-.42],[2.90,.07,-.09,-.66],[3.10,1.02,-.19,-.72],
  [3.42,.72,-.09,-1.22],[3.84,.42,-.04,-2.10],[4.34,.41,-.02,-2.95],[5.60,.19,-.13,-3.74],
  [6.12,.30,-.15,-4.35],[6.52,.49,-.11,-5.82],[6.88,.15,-.06,-TAU],[7.22,.16,-.12,-TAU],
  [7.78,.16,-.12,-TAU],[8.12,-.13,-.32,-TAU],[8.30,.30,.55,-TAU],[8.72,.39,.78,-TAU],
  [8.91,.36,.59,-TAU],[9.12,.29,.65,-TAU],[9.69,.15,-.09,-TAU],
];
function tangent(keys,i,axis){
  if(i===0||i===keys.length-1)return 0;
  const a=keys[i-1],b=keys[i],c=keys[i+1];
  const left=(b[axis]-a[axis])/(b[0]-a[0]),right=(c[axis]-b[axis])/(c[0]-b[0]);
  return left*right<=0?0:2*left*right/(left+right);
}
function curve(keys,time){
  let i=0;
  while(i<keys.length-2&&time>=keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1],length=b[0]-a[0],p=Math.max(0,Math.min(1,(time-a[0])/length));
  const p2=p*p,p3=p2*p;
  return a.slice(1).map((n,j)=>{
    const axis=j+1;
    return (2*p3-3*p2+1)*n+(p3-2*p2+p)*length*tangent(keys,i,axis)
      +(-2*p3+3*p2)*b[axis]+(p3-p2)*length*tangent(keys,i+1,axis);
  });
}
const interval=(time,a,b,c,d)=>smooth(a,b,time)*(1-smooth(c,d,time));
export function birdAt(time,{art='B',legacy=false}={}){
  const clock=time;
  const [pitch,headPitch,yaw]=curve(angle,time);
  const settle=sampleCharacter('boi-art',{behavior:'perch',params:{position:rest,perch,perchAxis,art,clock}}).pose;
  const flight=interval(time,1.985,2.19,6.60,6.88);
  const launch=interval(time,1.97,2.20,2.26,2.46);
  const swim=interval(time,2.74,3.02,3.06,3.33);
  const powered=interval(time,3.06,3.38,6.52,6.88);
  const wings=Math.min(1,.8*launch+.3*swim+powered);
  const beat=TAU*(3.25*(time-3.08)+.28*Math.sin((time-3.08)*1.92));
  const approach=smooth(6.13,6.62,time);
  const pose={...settle,position:curve(path,time),yaw,pitch,headPitch,
    headYaw:.16*Math.sin(time*3.2)*interval(time,0,.22,.66,1.38),
    headRoll:.08*Math.sin(time*2.66)*(1-flight),spread:wings,
    flap:.24*launch+.46*powered*Math.sin(beat)*(1-.27*approach)+.33*powered*approach+.17*swim*Math.sin(time*12),
    follow:-.80*powered*Math.cos(beat),tailPitch:-.19*pitch+.085*powered*Math.sin(beat-.88),
    tailSpread:.23*powered+.48*approach*powered,grip:1-flight,
    gape:.13*interval(time,2.66,2.74,2.80,2.925)+.23*interval(time,8.17,8.50,8.86,9.17),
  };
  const aerial=poseTransform(pose);
  pose.feet=Object.fromEntries(['left','right'].map((side,i)=>{
    const T=toWorld([-.09,-.224,i===0?.08:-.08],aerial);
    return [side,settle.feet[side].map((x,j)=>mix(x,T[j],flight))];
  }));
  pose.gripAxis=perchAxis.map((n,i)=>mix(n,[0,0,-1][i],flight));
  const resolved=legacy?pose:fitKingfisherStance(pose);
  const id=legacy?'boi':'boi-art';
  return {id,behavior:'perch',pose:resolved,landmarks:getCharacter(id).landmarks(resolved)};
}

export const catchAt=2.75;
const catchSpot=birdAt(catchAt).landmarks.beakTip;
export function preyAt(time,bird){
  const {beakTip,beakBase}=bird.landmarks;
  const held=time>=catchAt;
  const travelled=smooth(.36,catchAt,time);
  const struggle=interval(time,catchAt,catchAt+.14,3.42,4.18);
  const swallow=smooth(8.50,9.18,time);
  const inset=smooth(catchAt,catchAt+.24,time)*.26;
  const near=beakTip.map((x,i)=>mix(x,beakBase[i],inset+(1-inset)*swallow));
  const center=held?near:[mix(1.88,catchSpot[0],travelled),mix(-.43,catchSpot[1],travelled),
    mix(.39,catchSpot[2],travelled)+.09*Math.sin(time*3.2)*(1-travelled)];
  const billAngle=Math.atan2(beakTip[1]-beakBase[1],Math.hypot(beakTip[0]-beakBase[0],beakTip[2]-beakBase[2]));
  const pitch=held?mix(mix(.14,-Math.PI/2+.18*struggle*Math.sin(time*19),smooth(catchAt,catchAt+.33,time)),
    billAngle,smooth(8.14,8.57,time)):.14;
  return {center,scale:.24*(1-swallow),sample:sampleCharacter('archer',{behavior:'glide',frame:time*fps,
    params:{position:[0,0,0],yaw:Math.PI+(held?bird.pose.yaw*smooth(catchAt,catchAt+.19,time):0),pitch,effort:held?.67*struggle:1,clock:time}})};
}
function crossing(start,end,test){
  let left=start,right=end;
  for(let i=0;i<36;i++){
    const mid=(left+right)/2;
    if(test(birdAt(mid).landmarks.beakTip[1]))right=mid;
    else left=mid;
  }
  const [x,,z]=birdAt(right).landmarks.beakTip;
  return {time:right,center:[x,0,z]};
}
export const splashes=[crossing(2.3,2.68,y=>y<0),crossing(2.82,3.28,y=>y>0)];
