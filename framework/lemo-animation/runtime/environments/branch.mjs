import {CatmullRomCurve3, Matrix4, Quaternion, Vector3} from 'three';

export function createBranch({points,radius=.155,up=[0,1,0]}) {
  if(!Array.isArray(points)||points.length<2||!Number.isFinite(radius)||radius<=0||
    [...points,up].some(point=>point?.length!==3||!point.every(Number.isFinite))) {
    throw new Error('Branch requires finite points, a positive radius and an up vector');
  }
  const curve=new CatmullRomCurve3(points.map(point=>new Vector3(...point)));
  curve.arcLengthDivisions=500;
  const length=curve.getLength();
  if(length<=0||new Vector3(...up).lengthSq()===0)throw new Error('Degenerate branch');
  function at(distance) {
    const u=Math.max(0,Math.min(1,distance/length));
    const forward=curve.getTangentAt(u).normalize();
    const side=new Vector3().crossVectors(forward,new Vector3(...up)).normalize();
    if(side.lengthSq()<1e-8)throw new Error('Branch tangent and up vector must differ');
    const normal=new Vector3().crossVectors(side,forward);
    const center=curve.getPointAt(u).addScaledVector(forward,distance-u*length);
    const orientation=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(forward,normal,side));
    return {center,forward,normal,side,orientation};
  }
  return {curve,length,radius,at};
}
