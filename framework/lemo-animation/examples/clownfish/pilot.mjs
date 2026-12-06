import {smooth} from '../../runtime/mesh.mjs';
export function poseAt(frame){
  const t=frame/24;
  const leave=smooth(0,1.4,t),back=smooth(2.9,5.88,t);
  const turn=smooth(1.32,2.95,t);
  return {x:-1.13+2.05*leave-2.27*back,y:.28+.13*Math.sin(t*1.7)-.52*smooth(4.11,5.85,t),z:.11+.48*Math.sin(Math.PI*turn)-.24*smooth(4.37,5.9,t),
    yaw:Math.PI*turn-.14,roll:.05*Math.sin(t*6),t,speed:.65+.35*Math.sin(t*2)**2};
}
