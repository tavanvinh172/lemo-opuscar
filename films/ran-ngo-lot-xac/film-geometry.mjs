import {readFile,writeFile} from 'node:fs/promises';
import {Vector3} from 'three';
import {anatomyMetrics} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {triangleAreas} from '../../framework/lemo-animation/runtime/qa/geometry.mjs';
import {inspectGeometryReport} from '../../framework/lemo-animation/runtime/qa/spec.mjs';
import {bone,branch,tank} from './motion.mjs';
import {scenePerformance,waterY} from './film-motion.mjs';
import {eyeGeometry,looks,profileGeometry,updateCoat} from './model.mjs';
import {evertedSkin,filmCutoff} from './ecdysis.mjs';

const asJson = async path => JSON.parse(await readFile(path,'utf8'));
const manifestFile=process.argv[2];
const cut=await asJson('cut.json');
const show=Array.from({length:cut.scenes.length},(_,index)=>
  Array.from({length:41},(_,i)=>scenePerformance(index,i/40)));
const flatten=show.flat();
const {g,base}=profileGeometry(looks.B02);
const rig=anatomyMetrics(flatten.map(state=>state.pose));
const checks=[];
const areas=(id,items,scope) => {
  const rows=items.map(g=>triangleAreas(g));
  checks.push({id,kind:'triangleArea',scope,metrics:{
    faces:rows.reduce((s,row)=>s+row.faces,0),invalid:rows.reduce((s,row)=>s+row.invalid,0),
    belowMinimum:rows.reduce((s,row)=>s+row.belowMinimum,0),minimumArea:Math.min(...rows.map(row=>row.minimumArea)),
    maximumArea:Math.max(...rows.map(row=>row.maximumArea)),threshold:rows[0].threshold,
  }});
};
const sections=Array.from({length:221},(_,i)=>branch.curve.getPointAt(i/220));
const off=new Vector3();
const branchSegments=sections.slice(1).map((p,i)=>{
  const a=sections[i], d=p.clone().sub(a);
  return {a,d,l2:d.lengthSq()};
});
function branchGap(point) {
  let best=Infinity;
  for(const {a,d,l2} of branchSegments) {
    off.subVectors(point,a);
    const s=Math.min(1,Math.max(0,off.dot(d)/l2));
    best=Math.min(best,off.addScaledVector(d,-s).lengthSq());
  }
  return Math.sqrt(best)-branch.radius;
}
const boundaries=[], contacts=[];
let globalMin=Infinity, globalGlass=Infinity, minimumBranch=Infinity;
const p=new Vector3();
for (let i=0;i<show.length;i++) {
  let floor=Infinity,glass=Infinity;
  for (let j=0;j<show[i].length;j++) {
    const {pose,cloud=0,peeled,worn=cloud,climb}=show[i][j];
    updateCoat(g,base,pose,looks.B02,cloud,peeled,worn);
    const a=g.attributes.position;
    for(let k=0;k<a.count;k++) {
      const x=a.getX(k), y=a.getY(k), z=a.getZ(k);
      floor=Math.min(floor,y);
      glass=Math.min(glass,tank.halfWidth-Math.abs(x),tank.halfDepth-Math.abs(z),tank.top-y);
      if((climb||i===10) && j%5===0 && k%5===0 && y>.06&&z<.04) {
        p.fromBufferAttribute(a,k);
        minimumBranch=Math.min(minimumBranch,branchGap(p));
      }
    }
    if (i===3 && show[i][j].contact) contacts.push(bone(pose,0).center.y-waterY);
  }
  boundaries.push({scene:i+1,floor,glass});
  globalMin=Math.min(globalMin,floor); globalGlass=Math.min(globalGlass,glass);
}
const bodyMeshes=Array.from({length:11},(_,i)=>{
  const state=show[i][31];
  updateCoat(g,base,state.pose,looks.B02,state.cloud??0,state.peeled,state.worn??state.cloud??0);
  return g.clone();
});
areas('body-area',bodyMeshes,'Actual B02 body mesh at 11 scene poses');
for(const mesh of bodyMeshes)mesh.dispose();
const eyes=[0,1].flatMap(cloud=>[-1,1].map(side=>eyeGeometry(side,looks.B02,cloud)));
areas('eye-area',eyes,'Both B02 eyes, clear and cloudy');
const eyeBoxes=eyes.slice(0,2).map(eye=>{
  eye.computeBoundingBox();
  return {min:eye.boundingBox.min.toArray(),max:eye.boundingBox.max.toArray()};
});
eyes.forEach(eye=>eye.dispose());
const shedded=show[9].filter(x=>x.peeled>=filmCutoff);
const sleeves=shedded.map(s=>evertedSkin({pose:s.pose,amount:s.peeled,t:s.shedTrueTime}));
areas('skin-area',sleeves,'Visible exuvium at sampled rub-to-release sequence, open at natural ends');
for(const mesh of sleeves)mesh.dispose();
const measure=(id,scope,samples,maximum)=>checks.push({id,kind:'reach',scope,metrics:{samples,maximum}});
measure('length-drift','113 centers, 41 poses per scene, shared mo-1.2 anatomyMetrics',flatten.length,rig.maxRelativeLengthChange);
measure('ground-penetration','All B02 body vertices; y=0 solid floor proxy, soft substrate allowed',flatten.length,Math.max(0,-globalMin));
measure('glass-penetration','All B02 body vertices; tank inner prism',flatten.length,Math.max(0,-globalGlass));
measure('branch-penetration','Every fifth B02 vertex in contact region across climb anchors; main branch radius only',12,Math.max(0,-minimumBranch));
measure('mouth-water-gap','Absolute gap from nose tip to water surface in drinking hold',contacts.length,Math.max(...contacts.map(Math.abs)));
measure('self-gap','Minimum nonadjacent 113-center envelope clearance, not mesh collision',flatten.length,Math.max(0,rig.minimumNonAdjacentCenterEnvelopeGap));
const extra={boundaries,rig,minimumBranch,mouthWaterMin:Math.min(...contacts),mouthWaterMax:Math.max(...contacts),eyeBoxes};
const manifest=manifestFile?await asJson(manifestFile):null;
const source=manifest?await asJson(manifest.files.sourceLock):null;
const report={schema:'lemo-geometry-qa/1',sourceFingerprint:source?.sourceFingerprint,checks,extra};
await writeFile('out/r02/geometry-qa.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({summary:checks.map(c=>[c.id,c.metrics]),extra},null,2));
if(manifestFile){
 const issues=inspectGeometryReport(report,manifest.geometryQA);
 if(issues.length){console.error(issues.join('\n'));process.exitCode=1;}
}
