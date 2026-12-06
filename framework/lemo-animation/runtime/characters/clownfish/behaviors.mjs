import {smooth} from '../../mesh.mjs';

const efforts={hover:.25,swim:.68,turn:.91,shelter:.41};
function swim({frame,fps,progress,params},mode) {
  const t=frame/fps;
  const effort=params.speed??efforts[mode];
  const turn=mode==='turn'?(params.turnAngle??Math.PI):0;
  const yaw=turn*(progress??smooth(0,1.2,t));
  const [x,y,z]=params.path?.getPointAt(progress??smooth(0,1.2,t)).toArray()??[0,0,0];
  if(params.coordination!=='coupled') {
    // Legacy callers use the baseline animation, including the original fin phase.
    return {x,y:y+.025*effort*Math.sin(t*3),z,yaw,roll:.034*effort*Math.sin(t*6),t,speed:effort};
  }
  const phase=t*(6+5*effort);
  const pulse=Math.sin(phase);
  return {x,y:y+.032*effort*Math.sin(phase*.5),z,yaw:yaw+.06*effort*pulse,
    roll:.043*effort*Math.sin(phase+.4),t,speed:effort,phase};
}
export const fishBehaviors=Object.fromEntries(Object.keys(efforts).map(mode=>[mode,context=>swim(context,mode)]));
