import {CatmullRomCurve3,Color,Vector3} from 'three';
import {mix,TAU,tubeSweep} from '../../mesh.mjs';
import {gripDirection,legSolution,toLocal} from './model.mjs';

const limbRadius=u=>mix(.027,.015,u)-.003*Math.sin(Math.PI*u);
const toeRadius=u=>mix(.013,.004,u);
const legColor=new Color('#b9482c'),toeColor=new Color('#dd7750'),nailColor=new Color('#623432');
const legTint=(u,a)=>legColor.clone().lerp(toeColor,.40+.19*Math.cos(a)+.15*Math.cos(u*43));
const toeTint=(u,a)=>legTint(u,a).lerp(nailColor,Math.max(0,(u-.76)/.24));
const vertical=new Vector3(0,0,1),alt=new Vector3(0,1,0);

function dynamicTube(rings,sides,radius,tint,knots){
  const seed=Array.from({length:knots},(_,i)=>[i/knots,0,0]);
  const curve=new CatmullRomCurve3(seed.map(point=>new Vector3(...point)));
  const geometry=tubeSweep(seed,rings,sides,radius,tint);
  const center=new Vector3(),axis=new Vector3(),side=new Vector3(),normal=new Vector3();
  const directions=Array.from({length:sides},(_,i)=>[Math.cos(TAU*i/sides),Math.sin(TAU*i/sides)]);
  return {geometry,update(points){
    points.forEach((point,i)=>curve.points[i].set(...point));
    const p=geometry.attributes.position;
    for(let i=0;i<=rings;i++){
      const u=i/rings,r=radius(u);
      curve.getPoint(u,center);
      curve.getTangent(u,axis);
      normal.copy(Math.abs(axis.z)<.85?vertical:alt).addScaledVector(axis,-axis.dot(Math.abs(axis.z)<.85?vertical:alt)).normalize();
      side.crossVectors(axis,normal);
      directions.forEach(([c,s],j)=>p.setXYZ(i*sides+j,
        center.x+r*(c*normal.x+s*side.x),center.y+r*(c*normal.y+s*side.y),center.z+r*(c*normal.z+s*side.z)));
    }
    p.setXYZ((rings+1)*sides,...points[0]);
    p.setXYZ((rings+1)*sides+1,...points.at(-1));
    p.needsUpdate=true;
    geometry.computeVertexNormals();
  }};
}

export function createArtFeet(){
  const sides=[1,-1].map(side=>({
    side,limb:dynamicTube(13,9,limbRadius,legTint,3),
    toes:Array.from({length:4},()=>dynamicTube(9,7,toeRadius,toeTint,4)),
  }));
  const geometries=sides.flatMap(({limb,toes})=>[limb.geometry,...toes.map(toe=>toe.geometry)]);
  return {
    geometries,
    update(pose){
      const direction=gripDirection(pose.gripAxis??[0,0,1],pose);
      for(const {side,limb,toes} of sides){
        const foot=toLocal(side===1?pose.feet.left:pose.feet.right,pose);
        const solution=legSolution(side,foot,pose.grip??1,direction,pose.legPole);
        limb.update([solution.root,solution.knee,solution.end]);
        toes.forEach((tube,i)=>tube.update(solution.toes[i]));
      }
    },
    dispose(){geometries.forEach(geometry=>geometry.dispose());},
  };
}
