import {Vector3} from 'three';
import {createBranch} from '../../environments/branch.mjs';
import {smooth} from '../../mesh.mjs';

const defaultPerch=createBranch({points:[[-3,-.56,0],[0,-.56,0],[3,-.56,0]]});
const scan=(time)=>[-.14+.25*Math.sin(time*1.36),.12+.28*Math.sin(time*1.83+1.9)];
const mix=(a,b,p)=>a+(b-a)*p;

function sample({frame,fps,progress,params},mode) {
  const {surface=defaultPerch,from=surface.length/2,to=from,speed,lookAt,targets,
    intensity=1,gazeBlend=1,clock=frame/fps}=params;
  const p=speed===undefined?progress:smooth(0,Math.abs(to-from)/speed||1,frame/fps);
  const walking=mode==='step-perch';
  const travel=walking?mix(from,to,smooth(0,1,p)):from;
  const base=surface.at(travel);
  const lift=walking?.018*Math.sin(p*Math.PI*8)*Math.sin(p*Math.PI)**2:0;
  const origin=base.center.clone().addScaledVector(base.normal,surface.radius+.621+lift);
  const inverse=base.orientation.clone().invert();
  const point=(distance,side,angle,raise,radius)=>{
    const ring=surface.at(distance);
    return ring.center.addScaledVector(ring.normal,radius*Math.cos(angle)+raise)
      .addScaledVector(ring.side,side*radius*Math.sin(angle)).sub(origin).applyQuaternion(inverse);
  };
  const fromEyes=scan(clock);
  const list=targets??[lookAt,lookAt];
  const eyes=[-1,1].map((side,index)=>{
    const target=list[index];
    if(!target)return fromEyes[index];
    const ray=new Vector3(...target).sub(origin).applyQuaternion(inverse)
      .sub(new Vector3(.743,.280,side*.167));
    const aim=Math.max(-1.22,Math.min(1.22,Math.atan2(ray.x,Math.abs(ray.z))*side));
    return mix(fromEyes[index],aim,Math.max(0,Math.min(1,gazeBlend*intensity)));
  });
  return {x:origin.x,y:origin.y,z:origin.z,orientation:base.orientation,t:clock,eyes,
    tail:.075*Math.sin(clock*2.3),surface:{radius:surface.radius,point},step:{from,to,progress:walking?p:0}};
}
export const perchBehaviors={
  observe:context=>sample(context,'observe'),
  'step-perch':context=>sample(context,'step-perch'),
  settle:context=>sample(context,'settle'),
  focus:context=>sample(context,'focus'),
};
