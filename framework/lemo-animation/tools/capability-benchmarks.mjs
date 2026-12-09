import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {Worker} from 'node:worker_threads';
import {createHash} from 'node:crypto';
import {Vector3,CatmullRomCurve3,BoxGeometry,Matrix4,PerspectiveCamera,Box3} from 'three';
import {sampleBodyRoute} from '../runtime/interaction/body-route.mjs';
import {bakeFrames,sampleBakedFrame,eventFrame} from '../runtime/interaction/frame-cache.mjs';
import {meshIntersections,contactMetrics} from '../runtime/qa/geometry.mjs';
import {waterCrossing} from '../runtime/interaction/water-contact.mjs';
import {storyCameras} from '../runtime/cameras.mjs';

const storage=resolve(process.argv[2]??'../../films/capability-research');
const dependency=name=>import(pathToFileURL(resolve(storage,'lab/node_modules',name)).href);
const {MeshBVH}=await dependency('three-mesh-bvh/src/index.js');
const R=(await dependency('@dimforge/rapier3d-compat/dist/rapier.mjs')).default;
const CameraControls=(await dependency('camera-controls/dist/camera-controls.module.js')).default;
const three=await import('three');
CameraControls.install({THREE:three});
// camera-controls constructs a DOMRect even when no DOM element is attached.
globalThis.DOMRect=class {constructor(x=0,y=0,width=0,height=0){Object.assign(this,{x,y,width,height});}};
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const reports={}, visual={};
await mkdir(storage,{recursive:true});

// B01 tests an independently specified tube and an articulated tail across a
// floor, wall rim and portal. The route is a fixture, not collision avoidance.
const routes={
 floor:[[0,0,0],[1,0,.2],[2,0,-.2],[3,0,.2],[4,0,0],[5,0,.1]],
 rim:[[0,0,0],[1,0,0],[2,0,0],[2.5,.4,0],[2.5,1.4,0],[2.8,1.8,0],[3.1,1.4,0],[3.1,.4,0],[3.5,0,0],[5,0,0]],
 portal:[[0,0,0],[1,0,.1],[2,0,0],[3,0,0],[4,0,.1],[5,0,0]],
};
const body=[];
for(const [name,coordinates] of Object.entries(routes)){
 const curve=new CatmullRomCurve3(coordinates.map(p=>new Vector3(...p)),false,'centripetal');
 curve.arcLengthDivisions=4096;
 for(const [morph,length,segments,radius] of [['snake',1.8,64,.06],['tail',.9,24,.04]]){
  let maxError=0,minGap=Infinity,minPortalClearance=Infinity;
  const rows=[];
  for(let frame=0;frame<120;frame++){
   const headDistance=length+.05+(curve.getLength()-length-.1)*frame/119;
   const pose=sampleBodyRoute({pointAt:d=>curve.getPointAt(d/curve.getLength()),headDistance,length,segments});
   for(let i=1;i<pose.points.length;i++)
    maxError=Math.max(maxError,Math.abs(pose.points[i].distanceTo(pose.points[i-1])-length/segments));
   for(let i=0;i<segments;i++)for(let j=i+1;j<=segments;j++){
    if((j-i)*length/segments>4*radius) minGap=Math.min(minGap,pose.points[i].distanceTo(pose.points[j])-2*radius);
   }
   if(name==='portal') for(const p of pose.points) if(Math.abs(p.x-2.5)<radius)
    minPortalClearance=Math.min(minPortalClearance,.15-Math.abs(p.z)-radius);
   rows.push(pose.points.map(p=>p.toArray()));
  }
  assert(maxError<length/segments*2/2**24+1e-9);
  assert(minGap>=0); if(name==='portal') assert(minPortalClearance>=0);
  const baseline=rows[0].map((v,i)=>v.map((x,k)=>(x+rows[0][segments-i][k])/2));
  const baselineLength=baseline.slice(1).reduce((s,p,i)=>s+new Vector3(...p).distanceTo(new Vector3(...baseline[i])),0);
  body.push({name,morph,maxLinkError:maxError,minNonlocalRingGap:minGap,portalClearance:Number.isFinite(minPortalClearance)?minPortalClearance:null,
   intendedLength:length,baselineMorphLength:baselineLength,radius});
  if(morph==='snake'&&name==='rim') visual.body=rows;
 }
}
reports.B01={cases:body,scope:'Fixed-radius tubes and joint tail. Path must already clear obstacles; ring-gap proxy is not full mesh self-collision.'};

// B02 compare actual Lemo SAT/BVH with the candidate on separated/crossing
// surfaces, then test a point nearest-surface query and a water crossing event.
const wall=new BoxGeometry(.04,2,2,1,16,16), capsule=new three.CapsuleGeometry(.08,.5,4,8);
const tree=new MeshBVH(wall.clone()), rows=[];
for(const x of [-.5,-.12,-.02,0,.02,.12,.5]){
 const matrix=new Matrix4().makeTranslation(x,0,0);
 const begin=performance.now(), old=meshIntersections(capsule,wall,{matrixA:matrix});
 const middle=performance.now(), hit=tree.intersectsGeometry(capsule,matrix), end=performance.now();
 assert.equal(old.hits>0,hit);
 rows.push({x,baselineHit:old.hits>0,bvhHit:hit,baselineMs:middle-begin,bvhMs:end-middle});
}
const near=tree.closestPointToPoint(new Vector3(.2,0,0));
assert(Math.abs(near.distance-.18)<1e-6);
const crossing=waterCrossing(t=>[t,1-t,0],0,2);
assert(Math.abs(crossing.time-1)<1e-7);
const drift=contactMetrics([{id:'a',frame:0,position:[0,0,0],gap:0,stance:true},
 {id:'a',frame:1,position:[0,0,.1],gap:0,stance:true}]);
assert.equal(drift.maxStanceDrift,.1);
const branchTree=new MeshBVH(new three.CylinderGeometry(.2,.2,3,32));
const branchContact=branchTree.closestPointToPoint(new Vector3(.28,0,0));
assert(Math.abs(branchContact.distance-.08)<1e-6);
reports.B02={rows,nearestDistance:near.distance,waterEvent:crossing,
 branchSurfaceGap:branchContact.distance,bodyRadius:.08,
 existingContactDepthAxisDrift:drift.maxStanceDrift,expectedDepthAxisDrift:.1,
 scope:'BVH boolean surface intersection and nearest point. Capsule triangle surface proxy. Branch tangent and full-body rim contacts use the existing r04 audit; no CCD proof.'};

// B03 stateful Rapier is evaluated only during baking. Multiple bodies cover
// falling grains, a released actor and a driven block pushing a free block.
await R.init();
function simulate(){
 let world,bodies;
 const cache=bakeFrames({frames:181,fps:60,substeps:2,
  reset(){
   world=new R.World({x:0,y:-9.81,z:0});
   world.createCollider(R.ColliderDesc.cuboid(100,.1,100).setTranslation(0,-.1,0).setFriction(.8));
   bodies=[];
   for(let i=0;i<12;i++){
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation((i%4)*.23,2+Math.floor(i/4)*.24,0));
    world.createCollider(R.ColliderDesc.ball(.09).setFriction(.8).setRestitution(0),body);
    bodies.push(body);
   }
   const block=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(2,.22,0));
   world.createCollider(R.ColliderDesc.cuboid(.2,.2,.2).setFriction(.4),block);
   block.applyImpulse({x:.4,y:0,z:0},true); bodies.push(block);
   const receiver=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(2.6,.22,0));
   world.createCollider(R.ColliderDesc.cuboid(.2,.2,.2).setFriction(.4),receiver);
   bodies.push(receiver);
  },step(dt){world.timestep=dt;world.step();},
  snapshot(){return bodies.map(body=>({...body.translation()}));}});
 world.free();
 return cache;
}
const begin=performance.now(), baked=simulate(), elapsed=performance.now()-begin;
assert.equal(hash(baked),hash(simulate()));
const ordered=baked.samples.map((_,i)=>hash(sampleBakedFrame(baked,i)));
const reverse=baked.samples.map((_,i)=>baked.frames-i-1);
for(const frame of reverse) assert.equal(hash(sampleBakedFrame(baked,frame)),ordered[frame]);
const workerCode=`const {parentPort,workerData}=require('node:worker_threads'); const {createHash}=require('node:crypto');parentPort.postMessage(workerData.indices.map(i=>[i,createHash('sha256').update(JSON.stringify(workerData.samples[i])).digest('hex')]));`;
await Promise.all([0,1,2].map(part=>new Promise((resolve,reject)=>{
 const worker=new Worker(workerCode,{eval:true,workerData:{samples:baked.samples,indices:reverse.filter(i=>i%3===part)}});
 worker.on('message',rows=>{for(const [i,digest] of rows)assert.equal(digest,ordered[i]);resolve();});
 worker.on('error',reject);
})));
const landing=baked.samples.findIndex(row=>row[0].y<.092);
assert(landing>0); assert(Math.abs(landing/60-Math.sqrt(2*(2-.09)/9.81))<=2/60);
assert(baked.samples.at(-1).every(p=>p.y>=.08));
assert(baked.samples.at(-1)[13].x>baked.samples[0][13].x+.01);
reports.B03={bakeMs:elapsed,frames:baked.frames,bodies:14,
 pushedReceiverDisplacement:baked.samples.at(-1)[13].x-baked.samples[0][13].x,landingSeconds:landing/60,
 analyticalLanding:Math.sqrt(2*(2-.09)/9.81),bytes:Buffer.byteLength(JSON.stringify(baked)),
 replayHash:hash(baked),repeatedBake:true,reverseSeek:true,parallelWorkers:3,
 scope:'14 rigid bodies, fixed 120 Hz. Released sphere stands for detached actor. Impulse block collides with receiver. Articulated detach and force-coupled hide are pending.'};
visual.physics=baked.samples;
await writeFile(resolve(storage,'physics-cache.json'),JSON.stringify(baked));

// B04 fit candidate must contain all bounds corners in the camera frustum.
const camera=new PerspectiveCamera(43,9/16,.01,100), bounds=new Box3(new Vector3(-2,0,-.3),new Vector3(2,1,.3));
const controls=new CameraControls(camera);
await controls.setLookAt(4,3,6,0,.5,0,false);
await controls.fitToBox(bounds,false,{paddingTop:.1,paddingBottom:.1,paddingLeft:.1,paddingRight:.1});
controls.update(0);
camera.updateMatrixWorld();
function coverage(cam){
 return [-2,2].flatMap(x=>[0,1].flatMap(y=>[-.3,.3].map(z=>new Vector3(x,y,z).project(cam))))
  .filter(p=>Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&Math.abs(p.z)<=1).length/8;
}
const candidateCoverage=coverage(camera);
const preset=storyCameras.medium({target:[0,.5,0]});
const oldCam=new PerspectiveCamera(preset.fov,9/16,.01,100);
oldCam.position.set(...preset.position);oldCam.lookAt(...preset.target);oldCam.updateMatrixWorld();
assert.equal(candidateCoverage,1);
reports.B04={candidateCoverage,presetCoverage:coverage(oldCam),candidatePosition:camera.position.toArray(),
 scope:'Headless fit bounds with explicit update(0). Easing, transition occlusion and action readability require a rendered scene.'};
controls.dispose();

// B05 existing SVG components remain the renderer; event data carries no film
// names. The HTML reel renders these semantic cues in a second environment.
const kinds=['arrow','label','checkmark','diagram','measurement','temperature','time','rewind','highlight'];
reports.B05={kinds,existing:['GuideLine','TargetHighlight','MeasureMark','VisualTag','BeatStrip'],
 scope:'Reusable cue schema and render reel. No Pixi/Motion Canvas runtime dependency is required for these nine glyphs.'};
// B06 one event drives six independent tracks. A negative fixture deliberately
// shifts Foley by two frames and must be rejected with a one-frame budget.
const events=[{id:'impact',time:landing/60}];
const tracks=['subtitle','camera','action','foley','explanation','worldState'].map(id=>({id,frame:eventFrame(events,'impact',{fps:60})}));
const spread=rows=>Math.max(...rows.map(r=>r.frame))-Math.min(...rows.map(r=>r.frame));
assert.equal(spread(tracks),0);
assert(spread(tracks.map(r=>r.id==='foley'?{...r,frame:r.frame+2}:r))>1);
reports.B06={events,tracks,narration:'disabled; imported timestamps are accepted, no new TTS/ASR run',maxSpreadFrames:spread(tracks),negativeFixtureRejected:true};
const narration=JSON.parse(await readFile(resolve(storage,'../corn-snake-reference-reconstruction/narration.json'),'utf8'));
const captions=JSON.parse(await readFile(resolve(storage,'../corn-snake-reference-reconstruction/captions.json'),'utf8'));
reports.B06.importedOpeningEvents=[{id:'rim-crossing',time:5.541666666666667},{id:'counter-contact',time:6.475}]
 .map(event=>({...event,narrationCue:narration.find(c=>c.start<=event.time&&event.time<c.end)?.id,
 subtitle:captions.find(c=>c.start<=event.time&&event.time<c.end)?.text,
 note:'Metadata association only; word-level acoustic onset has not been measured.'}));
const packages={};
for(const name of ['three','three-mesh-bvh','camera-controls','@dimforge/rapier3d-compat']){
 const manifest=JSON.parse(await readFile(resolve(storage,'lab/node_modules',name,'package.json'),'utf8'));
 packages[name]={version:manifest.version,license:manifest.license,peerDependencies:manifest.peerDependencies};
}
await writeFile(resolve(storage,'benchmark-results.json'),JSON.stringify({environment:{platform:process.platform,node:process.version,packages,rss:process.memoryUsage().rss},reports},null,2));
await writeFile(resolve(storage,'visual-data.json'),JSON.stringify(visual));
console.log(JSON.stringify(reports,null,2));
