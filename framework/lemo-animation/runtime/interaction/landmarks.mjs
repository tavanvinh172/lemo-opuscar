export function rotatePoint(point,angles=[0,0,0],order='YXZ'){
  if(!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite))
    throw new Error('Landmark point must be three finite numbers');
  let [x,y,z]=point;
  for(let i=order.length-1;i>=0;i--){
    const axis=order[i].toUpperCase();
    const angle=angles[{X:0,Y:1,Z:2}[axis]];
    if(angle===undefined)throw new Error('Unknown rotation axis: '+order[i]);
    if(!Number.isFinite(angle))throw new Error('Invalid rotation angle for '+axis);
    const c=Math.cos(angle),s=Math.sin(angle);
    if(axis==='X'){const ny=c*y-s*z,nz=s*y+c*z;y=ny;z=nz;}
    else if(axis==='Y'){const nx=c*x+s*z,nz=-s*x+c*z;x=nx;z=nz;}
    else{const nx=c*x-s*y,ny=s*x+c*y;x=nx;y=ny;}
  }
  return [x,y,z];
}

export function toWorld(point,{position=[0,0,0],rotation=[0,0,0],order='YXZ'}={}){
  const rotated=rotatePoint(point,rotation,order);
  if(!Array.isArray(position)||position.length!==3||!position.every(Number.isFinite))
    throw new Error('Landmark transform needs a finite position');
  return [position[0]+rotated[0],position[1]+rotated[1],position[2]+rotated[2]];
}

export function poseTransform(pose){
  return {position:pose.position??[0,0,0],rotation:[0,pose.yaw??0,pose.pitch??0],order:'YXZ'};
}

export function defineLandmarks(definition,{transform=poseTransform}={}){
  if(typeof definition!=='object'&&typeof definition!=='function')
    throw new Error('Landmarks need an object or a pose function');
  const solver=pose=>{
    if(!pose||typeof pose!=='object')throw new Error('Landmarks need a pose');
    const local=typeof definition==='function'?definition(pose):Object.fromEntries(Object.entries(definition)
      .map(([name,value])=>[name,typeof value==='function'?value(pose):value]));
    if(!local||typeof local!=='object')throw new Error('Landmark definition must return points');
    const frame=transform(pose);
    return Object.fromEntries(Object.entries(local).map(([name,point])=>{
      if(!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite))
        throw new Error('Invalid landmark: '+name);
      return [name,toWorld(point,frame)];
    }));
  };
  if(typeof definition==='object')Object.defineProperty(solver,'names',{value:Object.freeze(Object.keys(definition))});
  return solver;
}
