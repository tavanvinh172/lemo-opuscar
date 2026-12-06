import {aimPitch,pointBetween} from '../../interaction/acting.mjs';
import {smooth} from '../../mesh.mjs';
import {mouthLandmark} from './model.mjs';

export function archerMouth({position,pitch,yaw=0}){
  const [x,y,z]=mouthLandmark;
  const longitudinal=x*Math.cos(pitch)-y*Math.sin(pitch);
  return [position[0]+longitudinal*Math.cos(yaw)+z*Math.sin(yaw),
    position[1]+x*Math.sin(pitch)+y*Math.cos(pitch),position[2]-longitudinal*Math.sin(yaw)+z*Math.cos(yaw)];
}

function fishPose(mode,{frame,fps,progress,params}){
  const {clock=frame/fps,position,from=[-1,-.95,0],to=from,target,aim=1,effort,jet=0,
    transition=1,pitch,startPitch=0,jaw,yaw=0}=params;
  const t=clock, travel=smooth(0,1,progress);
  const pos=position??pointBetween(from,to,travel);
  const seeking=['watch','brace','shoot'].includes(mode);
  const looking=target?Math.min(.95,Math.max(-.32,aimPitch(pos,target))):.36;
  const nose=pitch??(startPitch+(looking-startPitch)*aim*(seeking?transition:0));
  const power=effort??({glide:.45,watch:.23,brace:.15,shoot:.27,intercept:.85,recover:.29}[mode]);
  return {position:pos,pitch:nose,yaw,effort:power,phase:t*9.4,breath:.53+.29*Math.sin(t*3.3)+.34*jet,
    gaze:seeking?aim*transition:0,jaw:jaw??(mode==='shoot'?.23*jet:0),t};
}
export const archerBehaviors=Object.fromEntries(['glide','watch','brace','shoot','intercept','recover']
  .map(mode=>[mode,context=>fishPose(mode,context)]));
