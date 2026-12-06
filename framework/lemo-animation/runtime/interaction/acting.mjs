import {mix,smooth} from '../mesh.mjs';

export const pointBetween=(from,to,amount)=>from.map((value,i)=>mix(value,to[i],amount));
export const distanceBetween=(from,to)=>Math.hypot(...from.map((value,i)=>value-to[i]));
export const aimPitch=(from,to)=>Math.atan2(to[1]-from[1],Math.hypot(to[0]-from[0],to[2]-from[2]));

export function actionPhase(time,{anticipate,action,impact,recover,end}){
  if(!(anticipate<action&&action<impact&&impact<recover&&recover<end))throw new Error('Unordered acting beat');
  return {
    anticipation:smooth(anticipate,action,time)*(1-smooth(action,impact,time)),
    action:smooth(action,impact,time),
    reaction:smooth(impact,recover,time)*(1-smooth(recover,end,time)),
    recovery:smooth(recover,end,time),
  };
}

export function fallAt(from,to,progress,{gravityProgress=true,sway=0}={}){
  const p=Math.max(0,Math.min(1,progress)),arc=Math.sin(Math.PI*p);
  const position=pointBetween(from,to,p);
  if(gravityProgress)position[1]=mix(from[1],to[1],p*p);
  position[2]+=sway*arc;
  return position;
}

export function evaluateContact(origin,target,{tolerance=.025}={}){
  const separation=distanceBetween(origin,target);
  return {separation,touching:separation<=tolerance};
}

export function avoidPoint(position,obstacle,radius){
  if(radius<=0)throw new Error('Avoidance radius must be positive');
  const distance=distanceBetween(position,obstacle);
  if(distance>=radius)return position;
  if(distance<1e-8)return [obstacle[0],obstacle[1],obstacle[2]+radius];
  return pointBetween(obstacle,position,radius/distance);
}
