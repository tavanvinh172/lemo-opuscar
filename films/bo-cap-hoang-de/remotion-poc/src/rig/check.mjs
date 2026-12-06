import {readFile} from 'node:fs/promises';
import {Vector3} from 'three';
import {weightsAt} from './anatomy.mjs';
import {framePose,hideProfile,FLOOR,LENGTH,SCALE,TRACK_Z} from './motion.mjs';

const source=await readFile(new URL('../../../../../framework/lemo-animation/runtime/characters/kep/scorpion-light.glb',import.meta.url));
const size=source.readUInt32LE(12);
const gltf=JSON.parse(source.subarray(20,20+size));
const primitive=gltf.meshes[0].primitives[0];
const attr=gltf.accessors[primitive.attributes.POSITION];
const view=gltf.bufferViews[attr.bufferView];
const offset=size+28+(view.byteOffset??0)+(attr.byteOffset??0);
const stride=view.byteStride??12;
const points=[];
for(let i=0;i<attr.count;i+=7){
  const b=offset+i*stride;
  const rest=new Vector3(source.readFloatLE(b+8)*1000,source.readFloatLE(b+4)*1000,-source.readFloatLE(b)*1000);
  points.push({rest,weights:weightsAt(rest)});
}
const left=new Vector3();
const right=new Vector3();
let floorMin=Infinity;
let floorFrame=0;
let floorPoint;
let maxCork=0;
let corkFrame=0;
let corkPoint;
let maxX=-Infinity;
let maxPlantedError=0;
let maxPlantedDrift=0;
let prior;
for(let f=0;f<LENGTH;f++){
  const current=framePose(f);
  const {pose,x,feet}=current;
  for(const {rest,weights:[a,b,mix]} of points){
    left.copy(rest).applyQuaternion(pose[a].rotation).add(pose[a].position);
    if(mix<1){
      right.copy(rest).applyQuaternion(pose[b].rotation).add(pose[b].position);
      left.lerp(right,1-mix);
    }
    const worldX=x+left.x*SCALE;
    const worldY=FLOOR+left.y*SCALE;
    const worldZ=TRACK_Z+left.z*SCALE;
    if(worldY<floorMin){floorMin=worldY;floorFrame=f;floorPoint={rest:rest.toArray(),bones:[a,b],mix};}
    maxX=Math.max(maxX,worldX);
    if(worldX>hideProfile.mouth+.055){
      const u=(worldX-hideProfile.mouth)/hideProfile.length;
      const height=(hideProfile.height+.003)*(1+.065*Math.sin(u*5));
      const relZ=worldZ-hideProfile.z-.033*Math.sin(u*4);
      const normalized=Math.hypot(worldY/height,relZ/(hideProfile.radius+.003));
      if(normalized>maxCork){maxCork=normalized;corkFrame=f;corkPoint={rest:rest.toArray(),world:[worldX,worldY,worldZ],bones:[a,b],mix};}
    }
  }
  for(const [i,foot] of feet.entries()){
    if(!foot.planted) continue;
    maxPlantedError=Math.max(maxPlantedError,foot.solved.distanceTo(foot.point));
    if(prior?.feet[i].planted){
      const p=prior.feet[i].solved;
      const delta=foot.solved.clone().sub(p).multiplyScalar(SCALE);
      delta.x+=x-prior.x;
      maxPlantedDrift=Math.max(maxPlantedDrift,delta.length());
    }
  }
  prior=current;
}
console.log({
  sampledVertices:points.length, frames:LENGTH, floorMin, floorFrame, floorPoint,
  maxCorkNormalizedRadius:maxCork, corkFrame, corkPoint, maxX, backingX:hideProfile.mouth+hideProfile.length,
  maxPlantedErrorModelMillimeters:maxPlantedError, maxPlantedDriftScene:maxPlantedDrift,
});
