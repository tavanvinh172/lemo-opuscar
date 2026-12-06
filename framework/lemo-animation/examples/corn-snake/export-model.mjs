import {writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {Color,Float32BufferAttribute,Group,Mesh,MeshBasicMaterial,SphereGeometry} from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createBody,deformBody,storyState,frameAt,mouthPartSpecs} from './model.mjs';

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
const extras=mouthPartSpecs.map(part=>{
  const g=new SphereGeometry(1,16,12);
  g.deleteAttribute('uv');
  g.scale(...part.size).translate(...part.at);
  g.applyQuaternion(head.rotation).translate(...head.center.toArray());
  const values=new Float32Array(g.attributes.position.count*3);
  const tint=new Color(part.color);
  for(let i=0;i<g.attributes.position.count;i++)tint.toArray(values,i*3);
  g.setAttribute('color',new Float32BufferAttribute(values,3));
  return g;
});
const body=deformBody(createBody(),state);
const result=mergeGeometries([body,...extras]);
const scene=new Group();
const mesh=new Mesh(result,new MeshBasicMaterial({vertexColors:true}));
mesh.name='Mo-corn-snake-review-pose';
scene.add(mesh);
const glb=await new GLTFExporter().parseAsync(scene,{binary:true});
await writeFile(new URL('mo-ran-ngo.glb',dir),new Uint8Array(glb));
console.log(fileURLToPath(new URL('mo-ran-ngo.glb',dir)),result.index.count/3,'triangles');
