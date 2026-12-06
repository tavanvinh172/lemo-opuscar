import {CatmullRomCurve3,Color,CurvePath,LineCurve3,QuadraticBezierCurve3,SphereGeometry,Vector3} from 'three';
import {closedSweep,mix,smooth} from '../../mesh.mjs';

const color=(value)=>new Color(value);
const eyeTint=color('#68a959'),eyeRim=color('#c4bc65'),iris=color('#b17b3c'),pupil=color('#23242c');
const skin=color('#79b455'), shadow=color('#357f68'), claw=color('#b1b874');
export const branch={y:-.56,radius:.155};
const starts=[1.05,1.91,2.76,3.61];
const stepLength=.43;
export const legs=[
  {front:true,side:1,hip:[.34,.045,.138],anchor:.09,i:0},
  {front:false,side:-1,hip:[-.49,-.008,-.131],anchor:-.85,i:1},
  {front:true,side:-1,hip:[.34,.045,-.138],anchor:.10,i:2},
  {front:false,side:1,hip:[-.49,-.008,.131],anchor:-.86,i:3},
];
const upperLength=.38,lowerLength=.455;
const footAngle=.61;
export function legPose(leg,pose){
  const step=pose.step;
  const progress=step?smooth(leg.i*.20,leg.i*.20+.38,step.progress):smooth(starts[leg.i],starts[leg.i]+.68,pose.t);
  const stance=progress===0||progress===1;
  const lift=.187*Math.sin(Math.PI*progress);
  const z=leg.side*(branch.radius+.017)*Math.sin(footAngle);
  const toe=new Vector3(leg.anchor+stepLength*progress-pose.x,
    branch.y+(branch.radius+.018)*Math.cos(footAngle)+lift-pose.y,z+leg.side*.058*lift/.187);
  const distanceOnPerch=step?mix(step.from,step.to,progress)+leg.hip[0]+(leg.front?.05:-.09):undefined;
  const grip=pose.surface?.point;
  if(grip)toe.copy(grip(distanceOnPerch,leg.side,footAngle,lift,pose.surface.radius+.017));
  const hip=new Vector3(...leg.hip);
  const ray=toe.clone().sub(hip), distance=ray.length();
  const axis=ray.normalize();
  const d=Math.min(distance,upperLength+lowerLength-.0001);
  const along=(upperLength**2-lowerLength**2+d*d)/(2*d);
  const pole=new Vector3(leg.front?-.69:.76,.26,leg.side*.86);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const knee=hip.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(upperLength**2-along**2));
  return {stance,hip,knee,toe,lift,reach:distance,branchX:distanceOnPerch??toe.x+pose.x,distanceOnPerch};
}

function tube(points,rings,sides,widthAt,tintAt){
  const curve=Array.isArray(points)?new CatmullRomCurve3(points):points;
  const at=(u)=>Array.isArray(points)?curve.getPointAt(u):curve.getPoint(u);
  // Parallel transport keeps ring normals continuous through vertical bends.
  const centers=Array.from({length:rings+1},(_,i)=>at(i/rings));
  const edges=[];
  let previousTangent,normal;
  for(let i=0;i<=rings;i++){
    const tangent=centers[Math.min(rings,i+1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
    if(!normal){
      const axis=Math.abs(tangent.z)<.85?new Vector3(0,0,1):new Vector3(0,1,0);
      normal=axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
    }else{
      const binormal=new Vector3().crossVectors(previousTangent,tangent);
      const rotation=binormal.length();
      if(rotation>1e-7)normal.applyAxisAngle(binormal.divideScalar(rotation),Math.atan2(rotation,previousTangent.dot(tangent)));
    }
    previousTangent=tangent;
    edges.push({normal:normal.clone(),side:new Vector3().crossVectors(tangent,normal)});
  }
  return closedSweep(rings,sides,(u,a)=>{
    const i=Math.round(u*rings),{normal,side}=edges[i],radius=widthAt(u);
    return [centers[i].clone().addScaledVector(normal,radius*Math.cos(a))
      .addScaledVector(side,radius*Math.sin(a)).toArray(),tintAt(u,a)];
  },end=>[centers[end*rings].toArray(),tintAt(end,0)]);
}
const limbTint=(u,a)=>skin.clone().lerp(shadow,.24+.24*Math.sin(a+u*26));

export function legMeshes(leg,pose){
  const {hip,knee,toe,lift,distanceOnPerch}=legPose(leg,pose);
  const elbowIn=knee.clone().lerp(hip,.35),elbowOut=knee.clone().lerp(toe,.34);
  const bend=new CurvePath();
  bend.add(new LineCurve3(hip,elbowIn));
  bend.add(new QuadraticBezierCurve3(elbowIn,knee,elbowOut));
  bend.add(new LineCurve3(elbowOut,toe));
  const limb=tube(bend,44,24,u=>mix(.068,.025,u)-.012*Math.exp(-((u-.44)**2)/.010),limbTint);
  const fingers=[];
  const grab=1-.66*lift/.187;
  for(const group of [-1,1]){
    const count=(group===-leg.side)===leg.front?3:2;
    for(let n=0;n<count;n++){
      const offset=(n-(count-1)/2)*.020;
      const base=toe.clone().add(new Vector3(.041+offset,-.003,-group*.006));
      const points=[base];
      for(let j=1;j<=4;j++){
        const u=j/4, a=leg.side*footAngle+group*u*1.08*grab;
        if(pose.surface){
          points.push(pose.surface.point(distanceOnPerch+.041+offset+.012*Math.sin(Math.PI*u),
            1,a,lift,pose.surface.radius+.011+.018*Math.sin(Math.PI*u)));
          continue;
        }
        points.push(new Vector3(base.x+.012*Math.sin(Math.PI*u),branch.y+
          (.166+.018*Math.sin(Math.PI*u))*Math.cos(a)-pose.y+lift,
          (.166+.016*Math.sin(Math.PI*u))*Math.sin(a)+toe.z-leg.side*.172*Math.sin(footAngle)));
      }
      fingers.push(tube(points,11,9,u=>.015*(1-.84*u),
        (u,a)=>limbTint(u,a).lerp(claw,smooth(.60,1,u)*.85)));
    }
  }
  return [limb,...fingers];
}

export function tailMesh(pose){
  const points=[new Vector3(-.70,.005,0),new Vector3(-.89,-.061,-.01),new Vector3(-1.05,-.105,-.015)];
  const center=new Vector3(-1.32,-.40,pose.tail);
  for(let i=0;i<=34;i++){
    const u=i/34,a=1.37+u*5.58,r=.284-.204*u;
    points.push(center.clone().add(new Vector3(r*Math.cos(a),r*Math.sin(a),.035*Math.sin(u*3.9))));
  }
  return tube(points,104,24,u=>.069*(1-u)**1.16+.004,
    (u,a)=>skin.clone().lerp(shadow,.25+.28*Math.sin(u*38)**2+.16*Math.sin(a)));
}

export function eyeMesh(side){
  const geometry=new SphereGeometry(1,58,38);
  const p=geometry.attributes.position;
  const colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)*side;
    const r=Math.hypot(x-.045,y-.06);
    const shade=eyeTint.clone().lerp(shadow,.12+.10*Math.sin(x*48+y*63));
    if(z>0){
      shade.lerp(eyeRim,1-smooth(.26,.47,r));
      shade.lerp(iris,1-smooth(.20,.29,r));
      shade.lerp(pupil,1-smooth(.139,.165,r));
      shade.lerp(color('#f7eac4'),1-smooth(.035,.06,Math.hypot(x-.09,y-.13)));
    }
    shade.toArray(colors,i*3);
  }
  geometry.setAttribute('color',new p.constructor(colors,3));
  return geometry.scale(.139,.140,.105);
}

export const eyePosition=side=>[.743,.280,side*.167];
export const eyeRotation=(side,pose)=>[side*(side>0?-.04:.16),pose.eyes[side>0?1:0],.025];
