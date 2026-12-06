import {fallAt,pointBetween} from '../../interaction/acting.mjs';
import {smooth} from '../../mesh.mjs';

function flyPose(mode,{frame,fps,progress,params}){
  const {clock=frame/fps,from=[0,0,0],to=from,position,rotation,grip=1,alert=0,impact=0,transition=1,size=1}=params;
  const phase=clock*44;
  const active=mode==='flutter'||mode==='tumble';
  const point=position??(mode==='tumble'?fallAt(from,to,progress,{sway:.17}):pointBetween(from,to,smooth(0,1,progress)));
  const release=active?smooth(0,.09,progress):0;
  return {size,position:point,rotation:rotation??(mode==='tumble'?[progress*4.89,progress*.73,progress*2.14]:[0,0,.029*alert]),
    amplitude:active?.58*release*transition:.035+.14*alert,
    wing:.15+.38*impact+.09*alert,feet:active?1-release:grip,phase,alert};
}
export const flyBehaviors=Object.fromEntries(['perch','alert','flutter','tumble','float']
  .map(mode=>[mode,context=>flyPose(mode,context)]));
