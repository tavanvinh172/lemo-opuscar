import {mkdir,writeFile} from 'node:fs/promises';
import {parts,poseAt,finRotation,snapshot} from './model.mjs';
import {exportStatic} from '../../tools/export-static.mjs';

const out=new URL('out/',import.meta.url);
await mkdir(out,{recursive:true});
const rest=parts();
let nonFiniteVertices=0,degenerateBodyTriangles=0;
for(const {geometry} of rest)for(const n of geometry.attributes.position.array)if(!Number.isFinite(n))nonFiniteVertices++;
const {index,attributes}=rest[0].geometry;
const edges=new Map();
for(let i=0;i<index.count;i+=3){
  const [a,b,c]=[index.getX(i),index.getX(i+1),index.getX(i+2)];
  for(const [x,y] of [[a,b],[b,c],[c,a]]){
    const key=Math.min(x,y)+':'+Math.max(x,y);
    edges.set(key,(edges.get(key)??0)+1);
  }
  if(a===b||b===c||c===a)degenerateBodyTriangles++;
}
const poses=Array.from({length:144},(_,i)=>poseAt(i));
const tail=poses.map(p=>finRotation('tail',p)[1]);
const report={frames:poses.length,bodyTriangles:index.count/3,bodyVertices:attributes.position.count,
  nonFiniteVertices,degenerateBodyTriangles,boundaryOrNonmanifoldBodyEdges:[...edges.values()].filter(n=>n!==2).length,
  maxTailAngle:Math.max(...tail.map(Math.abs)),turnRadians:poses.at(-1).yaw-poses[0].yaw,
  scope:'Body connectivity, finite coordinates across parts and tail rotation across all poses. No volume or fin collision test.'};
await writeFile(new URL('geometry.json',out),JSON.stringify(report,null,2)+'\n');
await exportStatic(snapshot(),new URL('cam.glb',out));
