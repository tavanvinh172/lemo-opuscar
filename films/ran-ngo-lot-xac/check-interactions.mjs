import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {Vector3} from 'three';
import {bone} from './motion.mjs';
import {collarBase,eyePoint,rubStone,scenePerformance} from './film-motion.mjs';
import {evertedSkin,filmCutoff} from './ecdysis.mjs';

const lock=JSON.parse(await readFile('production-lock-visual-r02.json','utf8'));
const rock=new Vector3(...rubStone);
let skinSamples=0, cuffDrift=0, closestRub=Infinity;
for(let i=0;i<=80;i++) {
  const t=i/80;
  const state=scenePerformance(9,t);
  if(t>=.28 && t<=.47) closestRub=Math.min(closestRub,bone(state.pose,0).center.distanceTo(rock));
  if(state.peeled>=filmCutoff && state.peeled<.94) {
    const {frame}=collarBase(state.pose,state.peeled);
    const geometry=evertedSkin({pose:state.pose,amount:state.peeled,t:state.shedTrueTime});
    const row=geometry.attributes.uv;
    const p=geometry.attributes.position, sum=new Vector3(), point=new Vector3();
    let n=0;
    // The first ring includes a duplicated seam, which is excluded from the mean.
    while(n<row.count && row.getY(n)<1){
      sum.add(point.fromBufferAttribute(p,n));
      n++;
    }
    sum.divideScalar(n).sub(frame.center);
    cuffDrift=Math.max(cuffDrift,Math.abs(sum.dot(frame.forward)));
    geometry.dispose();
    skinSamples++;
  }
}
assert.ok(skinSamples>0 && cuffDrift<.003);
const cloudy=scenePerformance(7,.83), marker=eyePoint(cloudy.pose);
assert.ok(cloudy.cloud>.97 && marker.toArray().every(Number.isFinite));
let stage=0, stageSamples=0, maximumSandLead=0;
for(let scene=1;scene<11;scene++) {
  for(let i=0;i<=20;i++) {
    const s=scenePerformance(scene,i/20);
    assert.ok(s.stage>=stage);
    stage=s.stage;
    stageSamples++;
    if(s.sand?.lift) maximumSandLead=Math.max(maximumSandLead,Math.abs(s.sand.x-s.sand.noseX));
  }
}
assert.ok(stage===7 && maximumSandLead<.06);
const report={sourceFingerprint:lock.sourceFingerprint,skinSamples,cuffAxialDrift:cuffDrift,
  minimumNoseToRockCenter:closestRub,cloudyEyeMarker:marker.toArray(),stageSamples,finalStage:stage,maximumSandLead,
  scope:'Mốc mõm đo tới tâm đá proxy, không phải khoảng xuyên bề mặt. Drift gờ đo theo trục thân trước khi vỏ rời đuôi.'};
await writeFile('out/r02/interaction-qa.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
