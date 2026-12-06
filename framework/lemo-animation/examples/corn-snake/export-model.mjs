import {writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {Group,Mesh,MeshBasicMaterial} from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createBody,deformBody,storyState,frameAt,createEye} from './model.mjs';

// The GLTFExporter uses FileReader to combine binary chunks.
globalThis.FileReader=class{
  async readAsArrayBuffer(blob){
    this.result=await blob.arrayBuffer();
    this.onloadend?.();
  }
};
const dir=new URL('out/',import.meta.url);
await mkdir(dir,{recursive:true});
const state=storyState(64);
const head=frameAt(.047,state);
const extras=[-1,1].map(side=>createEye(side).applyQuaternion(head.rotation).translate(...head.center.toArray()));
const body=deformBody(createBody(),state);
const result=mergeGeometries([body,...extras]);
const scene=new Group();
const mesh=new Mesh(result,new MeshBasicMaterial({vertexColors:true}));
mesh.name='Mo-corn-snake-review-pose';
scene.add(mesh);
const glb=await new GLTFExporter().parseAsync(scene,{binary:true});
await writeFile(new URL('mo-ran-ngo.glb',dir),new Uint8Array(glb));
console.log(fileURLToPath(new URL('mo-ran-ngo.glb',dir)),result.index.count/3,'triangles');
