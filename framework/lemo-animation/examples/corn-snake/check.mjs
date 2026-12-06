import {mkdir,writeFile} from 'node:fs/promises';
import {anatomyMetrics,createBody,deformBody,frameAt,storyState} from './model.mjs';

const frames=Array.from({length:216},(_,frame)=>storyState(frame));
const part=anatomyMetrics(frames);
const mesh=deformBody(createBody(),storyState(0));
const incidence=new Map();
const values=mesh.index.array;
for(let i=0;i<values.length;i+=3){
  for(let j=0;j<3;j++){
    const a=values[i+j],b=values[i+(j+1)%3];
    const key=Math.min(a,b)+','+Math.max(a,b);
    incidence.set(key,(incidence.get(key)??0)+1);
  }
}
const visit=[0,72,94,120,144,215].map(frame=>{
  const state=storyState(frame);
  const p=frameAt(0,state).center;
  return {frame,head:p.toArray(),tongue:state.flick,distance:state.distance};
});
const thresholds={floor:0,maxLengthChange:.025,bodyGap:.015};
const boundaryEdges=[...incidence.values()].filter(count=>count!==(2)).length;
const pass=part.minimumClearance>=thresholds.floor&&part.maxRelativeLengthChange<=thresholds.maxLengthChange&&
  part.minimumNonAdjacentCenterEnvelopeGap>=thresholds.bodyGap&&boundaryEdges===0;
const report={pass,frames:216,triangles:values.length/3,boundaryOrNonmanifoldEdges:boundaryEdges,thresholds,...part,visit,
  scope:'Floor check uses all body surface vertices. Self proximity uses 113 centerline samples, excluding 11 adjacent samples per side. Eye parts, tongue and background are inspected separately.'};
await mkdir(new URL('out/',import.meta.url),{recursive:true});
await writeFile(new URL('out/geometry.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(!pass)process.exitCode=1;
