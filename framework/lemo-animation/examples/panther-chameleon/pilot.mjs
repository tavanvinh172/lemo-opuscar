import {smooth} from '../../runtime/mesh.mjs';
export function poseAt(frame){
  const t=frame/24;
  const stepLength=.43;
  const x=-.31+stepLength*smooth(.91,4.53,t);
  const focal=smooth(.15,.9,t)-smooth(1.28,1.90,t);
  return {t,x,y:.216+.018*Math.sin((t-.91)*11)*smooth(.9,1.22,t)*(1-smooth(4.31,4.61,t)),
    eyes:[-.17+.19*Math.sin(t*2.35),.16-.42*focal+.16*Math.sin(t*3.34)],
    tail:.075*Math.sin(t*2.3)};
}
