import {readFile,writeFile} from 'node:fs/promises';
import {Vector3} from 'three';
import {legs, claws, tail, weightsAt} from '../src/rig/anatomy.mjs';
import {behaviors,sampleBehavior} from '../src/rig/behaviors.mjs';
import {FRAMES,FLOOR,SCALE,TRACK_Z,stateAt} from '../src/education/timeline.mjs';

async function readMesh(name) {
  const bin=await readFile(new URL(`../../../../framework/lemo-animation/runtime/characters/kep/${name}`,import.meta.url));
  const size=bin.readUInt32LE(12);
  const gltf=JSON.parse(bin.subarray(20,20+size));
  const primitive=gltf.meshes[0].primitives[0];
  function accessor(id) {
    const ac=gltf.accessors[id];
    const view=gltf.bufferViews[ac.bufferView];
    const offset=size+28+(view.byteOffset??0)+(ac.byteOffset??0);
    return {ac,offset,stride:view.byteStride};
  }
  const {ac,offset,stride}=accessor(primitive.attributes.POSITION);
  const points=[];
  for(let i=0;i<ac.count;i++){
    const b=offset+i*(stride??12);
    points.push(new Vector3(bin.readFloatLE(b+8)*1000,bin.readFloatLE(b+4)*1000,-bin.readFloatLE(b)*1000));
  }
  const ix=accessor(primitive.indices);
  const width=ix.ac.componentType===5125?4:2;
  const triangles=[];
  for(let i=0;i<ix.ac.count;i+=3) {
    triangles.push([0,1,2].map(k=>width===4?bin.readUInt32LE(ix.offset+(i+k)*4):bin.readUInt16LE(ix.offset+(i+k)*2)));
  }
  return {points,triangles};
}

const full=await readMesh('scorpion-light.glb');
const samples=full.points.filter((_,i)=>i%9===0).map(point=>({point,weights:weightsAt(point)}));
const q=new Vector3(), r=new Vector3();
let floorMin=Infinity, maxCork=0, maxEnd=0, stanceDrift=0, targetError=0, corkSample, prior;
for(let f=0;f<FRAMES;f++){
  const current=stateAt(f);
  for(const {point,weights:[a,b,mix]} of samples){
    q.copy(point).applyQuaternion(current.pose[a].rotation).add(current.pose[a].position);
    if(mix<1){r.copy(point).applyQuaternion(current.pose[b].rotation).add(current.pose[b].position);q.lerp(r,1-mix);}
    const x=current.x-q.x*SCALE,y=FLOOR+q.y*SCALE,z=TRACK_Z-q.z*SCALE;
    floorMin=Math.min(floorMin,y);
    maxEnd=Math.max(maxEnd,x);
    if(x>.52){
      const u=(x-.46)/1.76;
      const ratio=Math.hypot(y/(.673*(1+.065*Math.sin(u*5))),(z-TRACK_Z-.033*Math.sin(u*4))/.773);
      if(ratio>maxCork){maxCork=ratio;corkSample={frame:f, point:point.toArray(),x,y,z};}
    }
  }
  current.feet.forEach((foot,i)=>{
    if(!foot.planted)return;
    targetError=Math.max(targetError,foot.solved.distanceTo(foot.point));
    if(prior?.mode===current.mode&&prior.feet[i].planted){
      stanceDrift=Math.max(stanceDrift,Math.abs(current.x-prior.x-(foot.solved.x-prior.feet[i].solved.x)*SCALE));
    }
  });
  prior=current;
}

const low=await readMesh('kep-48k.glb');
const influences=low.points.map(point=>{
  const [a,b,mix]=weightsAt(point);
  return {a,b,mix,dominant:mix>=.96?a:mix<=.04?b:-1};
});
const regions={};
for(const face of low.triangles){
  const id=influences[face[0]].dominant;
  if(id<0||face.some(i=>influences[i].dominant!==id))continue;
  (regions[id]??=[]).push(face);
}
const labels={0:{chain:'body',index:0,role:'body'}};
for(const chain of [...legs,...claws,tail]){
  const role=chain===tail?'tail':chain.label.startsWith('claw')?'claw':'leg';
  chain.bones.forEach((bone,i)=>{labels[bone]={chain:chain.label,index:i,role};});
}
const distance={Explore:.48,Walk:.65,Retreat:-.48,Hide:.27};
const toFlat=(sample)=>sample.pose.map(p=>[...p.position.toArray(),...p.rotation.toArray()]);
const poses={base:toFlat(sampleBehavior({mode:'Idle',start:0,end:60},0))};
for(const mode of Object.keys(behaviors)) {
  for(const f of [12,24,36,48])poses[`${mode}:${f}`]=
    toFlat(sampleBehavior({mode,start:0,end:60,distance:distance[mode]??0},f));
}
for(const f of [35,146,183,218,250,269,462])poses[`film:${f}`]=toFlat(stateAt(f));
const stats={frames:FRAMES,sampleVertices:samples.length,floorMin,maxCork,maxEnd,stanceDrift,targetError,corkSample};
console.log(JSON.stringify(stats,null,2));
if(process.argv[2]) await writeFile(process.argv[2],JSON.stringify({
  stats,points:low.points.map(p=>p.toArray()),regions,influences,labels,poses,
}));
