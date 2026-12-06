import {Vector3} from 'three';

/**
 * Closest root in the intersection of two equal-radius reach spheres.
 * Sphere centers are world foot positions minus their rotated hip offsets.
 */
export function constrainTwoContacts(position,centers,radius){
  const points=[position,...(centers??[])];
  if(points.length!==3||points.some(point=>point?.length!==3||!point.every(Number.isFinite))||
      !Number.isFinite(radius)||radius<=0)throw new Error('Invalid two-contact constraint');
  const p=new Vector3(...position);
  const [a,b]=centers.map(point=>new Vector3(...point));
  const length=a.distanceTo(b);
  if(length>2*radius)throw new RangeError('The two planted contacts cannot be reached');
  const epsilon=1e-12;
  const valid=q=>q.distanceTo(a)<=radius+epsilon&&q.distanceTo(b)<=radius+epsilon;
  if(valid(p))return [...position];
  const boundary=center=>{
    const ray=p.clone().sub(center);
    return ray.length()<=radius?p.clone():center.clone().add(ray.setLength(radius));
  };
  const legal=[boundary(a),boundary(b)].filter(valid).sort((x,y)=>p.distanceToSquared(x)-p.distanceToSquared(y));
  if(legal.length)return legal[0].toArray();
  const middle=a.clone().lerp(b,.5),axis=b.clone().sub(a).normalize();
  const radial=p.clone().sub(middle);
  radial.addScaledVector(axis,-radial.dot(axis));
  if(radial.lengthSq()<epsilon){
    radial.crossVectors(axis,Math.abs(axis.y)<.9?new Vector3(0,1,0):new Vector3(1,0,0));
  }
  return middle.add(radial.setLength(Math.sqrt(Math.max(0,radius**2-(length*.5)**2)))).toArray();
}
