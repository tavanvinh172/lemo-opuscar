import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {Group,Mesh,MeshBasicMaterial} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {exportStatic} from '../../tools/export-static.mjs';
import {branch,eyeMesh,eyePosition,legs,legMeshes,legPose,poseAt,tailMesh} from './model.mjs';

const out=new URL('out/',import.meta.url);
await mkdir(out,{recursive:true});
const frames=Array.from({length:144},(_,i)=>poseAt(i));
let maxReach=0,maxStanceDrift=0,minStanceGap=Infinity,maxStanceGap=0;
for(const leg of legs){
  let before;
  for(const pose of frames){
    const state=legPose(leg,pose);
    maxReach=Math.max(maxReach,state.reach);
    if(state.stance){
      const gap=Math.hypot(state.toe.y+pose.y-branch.y,state.toe.z)-branch.radius;
      minStanceGap=Math.min(minStanceGap,gap);maxStanceGap=Math.max(maxStanceGap,gap);
    }
    if(before?.stance&&state.stance)maxStanceDrift=Math.max(maxStanceDrift,Math.abs(state.branchX-before.branchX));
    before=state;
  }
}
const bytes=await readFile(new URL('../../runtime/characters/panther-chameleon/la-body.glb',import.meta.url));
const glb=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
const pose=poseAt(13);
const rest=new Group();
rest.add(glb.scene);
let bodyTriangles=0;
glb.scene.traverse(obj=>{
  if(obj.isMesh){
    obj.material=new MeshBasicMaterial({vertexColors:!!obj.geometry.attributes.color});
    bodyTriangles+=(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3;
  }
});
for(const geometry of [tailMesh(pose),...legs.flatMap(leg=>legMeshes(leg,pose))]){
  rest.add(new Mesh(geometry,new MeshBasicMaterial({vertexColors:true})));
}
for(const side of [-1,1]){
  const eye=new Mesh(eyeMesh(side),new MeshBasicMaterial({vertexColors:true}));
  eye.position.set(...eyePosition(side));
  rest.add(eye);
}
const report={frames:frames.length,bodyTriangles,maxReach,maxStanceDrift,minStanceGap,maxStanceGap,
  scope:'Four IK wrist targets over 144 frames, branch cylinder proxy. Toe mesh contact and joint creases reviewed in output; no triangle collision sweep.'};
await writeFile(new URL('geometry.json',out),JSON.stringify(report,null,2)+'\n');
await exportStatic(rest,new URL('la.glb',out));
