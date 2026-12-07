import {readFile, writeFile} from 'node:fs/promises';
import {Vector3} from 'three';
import {anatomyMetrics} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {triangleAreas} from '../../framework/lemo-animation/runtime/qa/geometry.mjs';
import {looks, profileGeometry, sleeveGeometry, updateCoat} from './model.mjs';
import {bone, branch, cuts, previewState, tank} from './motion.mjs';

const lock = JSON.parse(await readFile('production-lock.json','utf8'));
const frames = cuts.at(-1);
const states = Array.from({length:frames},(_,frame) => previewState(frame));
const {g,base} = profileGeometry(looks.A);
const baselines = {floor:0,maxLengthChange:.025,bodyGap:.015};
const rig = anatomyMetrics(states.map(state=>state.pose));
const edges = new Map();
for(let f=0;f<g.index.count;f+=3) {
  for(let i=0;i<3;i++) {
    const small = g.index.getX(f+i), big = g.index.getX(f+(i+1)%3);
    const key = Math.min(small,big)+':'+Math.max(small,big);
    edges.set(key,(edges.get(key)??0)+1);
  }
}

const branchPoints = Array.from({length:241},(_,i)=>branch.curve.getPointAt(i/240));
const segments = branchPoints.slice(1).map((end,i) => {
  const start = branchPoints[i], v = end.clone().sub(start);
  return {start,v,denominator:v.lengthSq()};
});
const segmentOffset = new Vector3();
function segmentDistance(point, segment) {
  segmentOffset.subVectors(point,segment.start);
  const t = Math.max(0,Math.min(1,segmentOffset.dot(segment.v)/segment.denominator));
  return segmentOffset.addScaledVector(segment.v,-t).lengthSq();
}

const mainBranchSamples = [139,150,159,171,187,199];
const anchors = new Set([0,81,100,119,...mainBranchSamples,200,201,240,249,266,286,305,335]);
let lowerGlassBound = Infinity, floor = Infinity, mainBranch = Infinity, maxHeadStep = 0;
let prevHead;
const meshes = [], pooled = new Vector3();
for(const frame of Array.from({length:frames},(_,i)=>i)) {
  const {action,pose,peeled} = states[frame];
  const nose = bone(pose,0).center;
  if (prevHead && !cuts.includes(frame)) maxHeadStep = Math.max(maxHeadStep,nose.distanceTo(prevHead));
  prevHead = nose;

  updateCoat(g,base,pose,looks.A,0,peeled);
  const p = g.attributes.position;
  for(let i=0;i<p.count;i++) {
    floor = Math.min(floor,p.getY(i));
    lowerGlassBound = Math.min(lowerGlassBound,tank.halfWidth - Math.abs(p.getX(i)),tank.halfDepth - Math.abs(p.getZ(i)),
      tank.top - p.getY(i));
    if (mainBranchSamples.includes(frame) && i%3===0 && p.getY(i)>.035 && p.getZ(i)<-.015) {
      pooled.fromBufferAttribute(p,i);
      let distance = Infinity;
      for(const segment of segments) distance = Math.min(distance,segmentDistance(pooled,segment));
      mainBranch = Math.min(mainBranch,Math.sqrt(distance)-branch.radius);
    }
  }
  if(anchors.has(frame)) meshes.push({frame,action,body:triangleAreas(g)});
  if(action==='shed' && peeled>.012 && anchors.has(frame)) {
    const sleeve = sleeveGeometry(peeled,pose,frame/24);
    meshes.at(-1).sleeve = triangleAreas(sleeve);
    sleeve.dispose();
  }
}
const boundaryOrNonmanifoldEdges = [...edges.values()].filter(n=>n!==2).length;
const results = {
  baselineRig:rig.minimumClearance>=baselines.floor && rig.maxRelativeLengthChange<=baselines.maxLengthChange
    && rig.minimumNonAdjacentCenterEnvelopeGap>=baselines.bodyGap && boundaryOrNonmanifoldEdges===0,
  bodyMesh:meshes.every(({body})=>body.invalid===0 && body.belowMinimum===0),
  sleeveMesh:meshes.every(({sleeve})=>!sleeve || (sleeve.invalid===0 && sleeve.belowMinimum===0)),
  floor:floor>=baselines.floor,
  tank:lowerGlassBound>=0,
  branchMainCylinder:mainBranch>=0,
};
const report = {
  sourceFingerprint:lock.sourceFingerprint, frames, thresholds:baselines, results, rig, floor, lowerGlassBound,
  mainBranch, mainBranchSamples, maxHeadStep, boundaryOrNonmanifoldEdges, meshes,
  scope:'Lưới phương án A qua mọi frame cho nền phẳng y=0 và biên bể; khoảng cách với cành chính từ mỗi vertex thứ ba ở 6 frame, đo 240 đoạn tâm cành; tự giao là proxy 113 mặt cắt của Mơ, không phải giao tam giác; chưa xác nhận các nhánh nhỏ, đạo cụ theo toàn cảnh phim và mọi va chạm da cũ.',
};
await writeFile('out/r01/geometry-qa.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({results,rig,floor,lowerGlassBound,mainBranch,maxHeadStep,boundaryOrNonmanifoldEdges},null,2));
if(Object.values(results).some(result=>!result)) process.exitCode = 1;
