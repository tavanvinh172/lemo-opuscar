import {PerspectiveCamera,Raycaster,Vector3} from 'three';

// Callers pass opaque occluders and the actual landmarks that explain the action.
export function shotVisibility(view,{width,height,landmarks,occluders=[],margin=0}) {
  const camera=new PerspectiveCamera(view.fov,width/height,.04,80);
  camera.position.set(...view.position);
  camera.up.set(...(view.up??[0,1,0]));
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();
  const ray=new Raycaster();
  for(const object of occluders) object.updateWorldMatrix(true,true);
  return Object.fromEntries(Object.entries(landmarks).map(([id,value])=>{
    const point=new Vector3(...value);
    const projected=point.clone().project(camera);
    const pixel=[(projected.x+1)*width/2,(1-projected.y)*height/2];
    const framed=pixel.every((coordinate,axis)=>coordinate>=margin&&
      coordinate<=[width,height][axis]-margin)&&Math.abs(projected.z)<=1;
    const direction=point.clone().sub(camera.position);
    const distance=direction.length();
    ray.set(camera.position,direction.normalize());
    ray.far=Math.max(0,distance-1e-5);
    const blocked=framed&&ray.intersectObjects(occluders,true).length>0;
    return [id,{pixel,framed,blocked,visible:framed&&!blocked}];
  }));
}
