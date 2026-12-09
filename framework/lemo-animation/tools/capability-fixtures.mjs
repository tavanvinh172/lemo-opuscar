import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Worker} from 'node:worker_threads';
import {
  Box3,BoxGeometry,CapsuleGeometry,CatmullRomCurve3,Mesh,Matrix4,
  PerspectiveCamera,PlaneGeometry,Vector3,
} from 'three';
import {storyCameras} from '../runtime/cameras.mjs';
import {fallAt} from '../runtime/interaction/acting.mjs';
import {sampleBodyRoute} from '../runtime/interaction/body-route.mjs';
import {bakeFrames,checkEventSync,sampleBakedFrame} from '../runtime/interaction/frame-cache.mjs';
import {waterCrossing} from '../runtime/interaction/water-contact.mjs';
import {meshIntersections} from '../runtime/qa/geometry.mjs';
import {shotVisibility} from '../runtime/qa/shot-visibility.mjs';

const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const vec=([x,y,z])=>({x,y,z});
const rotation={x:0,y:0,z:0,w:1};

export function bodyFixture(){
  const paths={
    floor:[[0,.08,0],[1,.08,.3],[2,.08,0],[3,.08,-.3],[5,.08,0]],
    rim:[[0,.08,0],[1,.08,0],[2,.12,0],[2.35,1.1,0],[2.5,1.4,0],[2.7,1.25,0],[3,.4,0],[4,.08,0],[5,.08,0]],
    portal:[[0,.08,.25],[1,.08,.08],[2,.08,0],[2.5,.08,0],[3,.08,0],[4,.08,.2],[5,.08,.1]],
  };
  const cases=[];
  const visual={};
  for(const [scene,coordinates] of Object.entries(paths)){
    const route=new CatmullRomCurve3(coordinates.map(p=>new Vector3(...p)));
    route.arcLengthDivisions=2048;
    const routeLength=route.getLength();
    const pointAt=d=>route.getPointAt(d/routeLength);
    for(const [morph,length,segments,baseRadius,tipRadius] of [
      ['snake',1.8,48,.06,.035],['tapered prehensile tail',.9,24,.05,.012],
    ]){
      const edge=length/segments;
      const maxRadius=Math.max(baseRadius,tipRadius);
      const radii=Array.from({length:segments+1},(_,i)=>baseRadius+(tipRadius-baseRadius)*i/segments);
      const rows=[];
      let arcError=0,linkError=0,totalError=0,minGap=Infinity,minClearance=Infinity,radiusError=0;
      for(let frame=0;frame<90;frame++){
        const head=length+.1+(routeLength-length-.2)*frame/89;
        const arc=radii.map((_,i)=>pointAt(head-i*edge));
        const {points}=sampleBodyRoute({pointAt,headDistance:head,length,segments});
        let measuredLength=0;
        for(let i=0;i<points.length;i++){
          const p=points[i],radius=radii[i];
          if(i){
            const actual=p.distanceTo(points[i-1]);
            measuredLength+=actual;
            linkError=Math.max(linkError,Math.abs(actual-edge));
            arcError=Math.max(arcError,Math.abs(arc[i].distanceTo(arc[i-1])-edge));
          }
          for(let j=i+1;j<points.length;j++){
            if((j-i)*edge>=4*maxRadius)
              minGap=Math.min(minGap,p.distanceTo(points[j])-radius-radii[j]);
          }
          if(scene==='floor')minClearance=Math.min(minClearance,p.y-radius);
          if(scene==='rim'&&Math.abs(p.x-2.5)<.03+radius)
            minClearance=Math.min(minClearance,p.y-radius-1.18);
          if(scene==='portal'&&Math.abs(p.x-2.5)<.03+radius)
            minClearance=Math.min(minClearance,.13-Math.abs(p.z)-radius);
          const tangent=points[Math.min(i+1,segments)].clone().sub(points[Math.max(i-1,0)]).normalize();
          const right=new Vector3(0,1,0).cross(tangent).normalize();
          const up=tangent.clone().cross(right);
          for(let side=0;side<12;side++){
            const angle=side*Math.PI/6;
            const vertex=p.clone().addScaledVector(right,radius*Math.sin(angle))
              .addScaledVector(up,radius*Math.cos(angle));
            radiusError=Math.max(radiusError,Math.abs(vertex.distanceTo(p)-radius));
          }
        }
        totalError=Math.max(totalError,Math.abs(measuredLength-length));
        rows.push({arc:arc.map(p=>p.toArray()),links:points.map(p=>p.toArray())});
      }
      assert(linkError<1e-8&&totalError<1e-6&&minGap>0&&minClearance>=0&&radiusError<1e-10);
      cases.push({scene,morph,frames:rows.length,arcError,linkError,totalError,minGap,minClearance,radiusError});
      if(scene==='rim'&&morph==='snake')visual.body=rows;
    }
  }
  return {report:{cases,scope:'Analytic radius rings and nonlocal ring proxy. The fixture route supplies obstacle clearance.'},visual};
}

export function contactFixture(MeshBVH,R){
  const capsule=new CapsuleGeometry(.08,.3,4,12);
  const glass=new PlaneGeometry(2,2,16,16).rotateY(Math.PI/2);
  const rim=new BoxGeometry(.08,.08,2,2,2,24).translate(0,1,0);
  const surfaces=[['one-sided glass',glass],['rim',rim]];
  const report=[];
  for(const [surface,geometry] of surfaces){
    const started=performance.now();
    const tree=new MeshBVH(geometry.clone());
    const buildMs=performance.now()-started;
    const transforms=Array.from({length:45},(_,i)=>new Matrix4().makeTranslation((i-22)/110,surface==='rim'?1.16:0,0));
    const baseline=matrix=>meshIntersections(capsule,geometry,{matrixA:matrix,maxHits:1}).hits>0;
    const candidate=matrix=>Boolean(tree.intersectsGeometry(capsule,matrix));
    assert.deepEqual(transforms.map(candidate),transforms.map(baseline));
    const elapsed=query=>{
      const begin=performance.now();
      for(let run=0;run<3;run++) for(const matrix of transforms)query(matrix);
      return performance.now()-begin;
    };
    const triangles=geometry.index.count/3;
    report.push({surface,triangles,queries:transforms.length*3,buildMs,lemoMs:elapsed(baseline),bvhMs:elapsed(candidate)});
  }
  const outer=new BoxGeometry(3,3,3),inner=new BoxGeometry(.2,.2,.2);
  assert(!new MeshBVH(outer.clone()).intersectsGeometry(inner,new Matrix4()));
  assert.equal(meshIntersections(inner,outer).hits,0);
  const branch=new R.Cylinder(1,.2);
  const probe=new R.Capsule(.1,.08);
  const witness=branch.contactShape(vec([0,0,0]),rotation,probe,vec([.282,0,0]),rotation,.01);
  assert(Math.abs(witness.distance-.002)<1e-4);
  const penetration=branch.contactShape(vec([0,0,0]),rotation,probe,vec([.278,0,0]),rotation,.01);
  assert(Math.abs(penetration.distance+.002)<1e-4);
  const cast=new R.Cuboid(.025,1,1).castShape(vec([0,0,0]),rotation,vec([0,0,0]),probe,
    vec([-1,0,0]),rotation,vec([2,0,0]),0,1,true);
  assert(Math.abs(cast.time_of_impact-.4475)<1e-4);
  const water=waterCrossing(t=>[.3,.45-t,.4],0,1);
  assert(Math.abs(water.time-.45)<1e-7);
  return {surfaces:report,containedSurfaceHit:false,branch:{gap:witness.distance,penetration:penetration.distance,point:witness.point1},
    crossing:{toi:cast.time_of_impact,witness:cast.witness1},water};
}

export async function physicsFixture(R){
  const frames=181,fps=60,releaseFrame=42,grains=24;
  function simulate(friction=.65){
    let world,queue,joint,stepNumber=0;
    const bodies=[];
    const impacts={};
    let grainFloorHits;
    let ground;
    const add=(position,shape)=>{
      const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...position));
      const collider=world.createCollider(shape.setFriction(friction).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),body);
      bodies.push(body);
      return {body,collider};
    };
    let actor,arm,pusher,receiver,initial;
    const started=performance.now();
    try{
      const cache=bakeFrames({frames,fps,substeps:2,
        reset(){
          world=new R.World({x:0,y:-9.81,z:0});
          queue=new R.EventQueue(true);
          ground=world.createCollider(R.ColliderDesc.cuboid(7,.1,4).setTranslation(0,-.1,0).setFriction(friction));
          const pin=world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(-2,2,0));
          actor=add([-2,1.65,0],R.ColliderDesc.capsule(.12,.1));
          arm=add([-2,1.29,0],R.ColliderDesc.ball(.13));
          joint=world.createImpulseJoint(R.JointData.spherical(vec([0,0,0]),vec([0,.35,0])),pin,actor.body,true);
          world.createImpulseJoint(R.JointData.spherical(vec([0,-.18,0]),vec([0,.18,0])),actor.body,arm.body,true);
          const drop=add([-3,2,0],R.ColliderDesc.ball(.1));
          pusher=add([.15,.21,0],R.ColliderDesc.cuboid(.2,.2,.2));
          receiver=add([.7,.21,0],R.ColliderDesc.cuboid(.2,.2,.2));
          pusher.body.applyImpulse(vec([.24,0,0]),true);
          world.createCollider(R.ColliderDesc.cuboid(.04,.5,.24).setTranslation(1.80,.45,1));
          world.createCollider(R.ColliderDesc.cuboid(.04,.5,.24).setTranslation(2.20,.45,1));
          world.createCollider(R.ColliderDesc.cuboid(.2,.5,.04).setTranslation(2,.45,.80));
          world.createCollider(R.ColliderDesc.cuboid(.2,.5,.04).setTranslation(2,.45,1.20));
          let seed=971;
          const jitter=()=>{seed=(1664525*seed+1013904223)>>>0;return (seed/2**32-.5)*.03;};
          grainFloorHits=new Set();
          for(let i=0;i<grains;i++)
            add([1.90+(i%3)*.10+jitter(),1.05+Math.floor(i/9)*.17,.90+Math.floor(i/3)%3*.10+jitter()],
              R.ColliderDesc.ball(.053));
          initial={drop,grains:new Set(bodies.slice(5).map(body=>body.collider(0).handle))};
        },
        step(dt){
          if(stepNumber===releaseFrame*2)world.removeImpulseJoint(joint,true);
          world.timestep=dt;
          world.step(queue);
          stepNumber++;
          queue.drainCollisionEvents((a,b,started)=>{
            if(!started)return;
            const pair=[a,b];
            const touches=other=>pair.includes(ground.handle)&&pair.includes(other.handle);
            const frame=Math.ceil(stepNumber/2);
            if(touches(initial.drop.collider)) impacts.drop??=frame;
            if(touches(arm.collider)) impacts.actor??=frame;
            if(pair.includes(pusher.collider.handle)&&pair.includes(receiver.collider.handle)) impacts.push??=frame;
            if(pair.includes(ground.handle)){
              const grain=pair.find(handle=>initial.grains.has(handle));
              if(grain!==undefined)grainFloorHits.add(grain);
            }
          });
        },
        snapshot(){return bodies.map(body=>({position:{...body.translation()},rotation:{...body.rotation()}}));},
      });
      return {cache,impacts,grainFloorHits:grainFloorHits.size,bakeMs:performance.now()-started};
    }finally{
      queue?.free();
      world?.free();
    }
  }
  const {cache,impacts,bakeMs,grainFloorHits}=simulate();
  assert.equal(hash(cache),hash(simulate().cache));
  const baseline=cache.samples.map(hash);
  let seed=1138;
  const order=Array.from({length:frames},(_,i)=>i);
  for(let i=order.length-1;i>0;i--){
    seed=(1664525*seed+1013904223)>>>0;
    const j=seed%(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  for(const index of order)assert.equal(hash(sampleBakedFrame(cache,index)),baseline[index]);
  const code=`const {parentPort,workerData}=require('node:worker_threads');
    const {createHash}=require('node:crypto');
    parentPort.postMessage(workerData.map(([i,row])=>[i,createHash('sha256').update(JSON.stringify(row)).digest('hex')]));`;
  const shards=await Promise.all([0,1,2].map(part=>new Promise((resolve,reject)=>{
    const worker=new Worker(code,{eval:true,workerData:order.filter(i=>i%3===part).map(i=>[i,cache.samples[i]])});
    worker.once('message',resolve);
    worker.once('error',reject);
  })));
  for(const [frame,digest] of shards.flat())assert.equal(digest,baseline[frame]);
  const final=cache.samples.at(-1).map(row=>row.position);
  const analyticalDrop=Math.sqrt(2*(2-.1)/9.81)*fps;
  const lemoDrop=cache.samples.map((_,i)=>fallAt([-3,2,0],[-3,.1,0],i/analyticalDrop)[1]);
  const lemoFloorFrame=lemoDrop.findIndex(y=>y<=.103);
  const fallDeviation=Math.max(...cache.samples.slice(0,lemoFloorFrame)
    .map((row,i)=>Math.abs(row[2].position.y-lemoDrop[i])));
  const receiverTravel=final[4].x-cache.samples[0][4].position.x;
  const smoothGround=simulate(.05).cache;
  const lowFrictionTravel=smoothGround.samples.at(-1)[4].position.x-smoothGround.samples[0][4].position.x;
  const maximumDepositHeight=Math.max(...final.slice(5).map(p=>p.y));
  const heldDrift=Math.abs(cache.samples[releaseFrame][0].position.y-cache.samples[0][0].position.y);
  assert(Math.abs(impacts.drop-analyticalDrop)<=2);
  assert(heldDrift<.025&&impacts.actor>releaseFrame&&impacts.push>0&&receiverTravel>.03);
  assert(lowFrictionTravel>receiverTravel);
  assert(grainFloorHits>0&&maximumDepositHeight>.095&&final.slice(5).every(p=>p.y>=.045&&p.y<.5),
    JSON.stringify({grainFloorHits,maximumDepositHeight,finalGrains:final.slice(5)}));
  return {cache,report:{fps,frames,bakeMs,grainFloorHits,maximumDepositHeight,releaseFrame,heldDrift,receiverTravel,lowFrictionTravel,
    analyticalDropFrame:analyticalDrop,lemoFloorFrame,fallDeviation,impactFrames:impacts,
    r04Baseline:'Authored slide, fall and independent floor instances. See r04-object-diagnostics.json.',
    hash:hash(cache),cacheBytes:Buffer.byteLength(JSON.stringify(cache)),seekFrames:order.length,parallelWorkers:3}};
}

export function checkpointFixture(R){
  const world=new R.World(vec([0,-9.81,0]));
  let restored;
  try{
    world.timestep=1/120;
    world.createCollider(R.ColliderDesc.cuboid(2,.1,2).setTranslation(0,-.1,0));
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,1,0));
    world.createCollider(R.ColliderDesc.ball(.13),body);
    for(let i=0;i<76;i++)world.step();
    const checkpoint=world.takeSnapshot();
    restored=R.World.restoreSnapshot(checkpoint);
    const resumed=restored.getRigidBody(body.handle);
    for(let i=0;i<120;i++){
      world.step();
      restored.step();
      assert.deepEqual(resumed.translation(),body.translation());
      assert.deepEqual(resumed.rotation(),body.rotation());
    }
    return {checkpointBytes:checkpoint.length,resumedSteps:120,equalTransforms:true,
      equalFinalSnapshot:Buffer.from(world.takeSnapshot()).equals(Buffer.from(restored.takeSnapshot()))};
  }finally{
    restored?.free();
    world.free();
  }
}

export async function cameraFixture(CameraControls){
  const height=960,width=540,margin=24;
  const positions={head:[1.6,.7,0],tail:[-1.6,.2,0],contact:[.9,.35,0]};
  const bounds=new Box3(new Vector3(-1.8,.08,-.28),new Vector3(1.8,.95,.28));
  const all={...positions};
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])
    for(const z of [bounds.min.z,bounds.max.z])all[[x,y,z].join(',')]=[x,y,z];
  const blocker=new Mesh(new BoxGeometry(.8,.8,.6));
  blocker.position.set(.62,.42,1.3);
  const target=[0,.48,0];
  const camera=new PerspectiveCamera(43,width/height,.04,80);
  const controller=new CameraControls(camera);
  await controller.setLookAt(0,2,6,...target,false);
  await controller.fitToBox(bounds,false,{paddingTop:.2,paddingBottom:.2,paddingLeft:.3,paddingRight:.3});
  controller.update(0);
  const fitted={position:camera.position.toArray(),target:controller.getTarget(new Vector3()).toArray(),fov:camera.fov};
  controller.dispose();
  const actionCenter=positions.contact.map((value,i)=>(value+positions.head[i])/2);
  const views={
    wide:storyCameras.establishing({target}),
    medium:storyCameras.medium({target}),
    fitted,
    close:storyCameras.closeUp({target:actionCenter,offset:[.44,1.24,2.5]}),
  };
  const measure=(view,landmarks)=>shotVisibility(view,{width,height,landmarks,occluders:[blocker],margin});
  const results=Object.fromEntries(Object.entries(views).map(([id,view])=>[id,measure(view,all)]));
  const transition=Array.from({length:61},(_,i)=>storyCameras.dolly({
    target:actionCenter,from:[-1.34,.45,2.6],to:[.44,1.24,2.5],fov:35,progress:i/60,
  }));
  const visibility=transition.map(view=>measure(view,positions));
  const fitFramed=Object.values(results.fitted).filter(row=>row.framed).length;
  const mediumFramed=Object.values(results.medium).filter(row=>row.framed).length;
  const blockedFrames=visibility.filter(row=>row.contact.blocked).length;
  assert(fitFramed===Object.keys(all).length&&fitFramed>mediumFramed);
  assert(results.close.contact.visible&&results.close.head.visible&&blockedFrames>0&&blockedFrames<transition.length);
  const actionSpan=Math.hypot(...results.close.contact.pixel.map((p,i)=>p-results.close.head.pixel[i]));
  assert(actionSpan>25);
  return {report:{fitFramed,mediumFramed,landmarks:Object.keys(all).length,
    wideVisible:Object.values(results.wide).filter(row=>row.visible).length,
    fittedContactVisible:results.fitted.contact.visible,blockedFrames,transitionFrames:transition.length,
    closeActionSpanPixels:actionSpan,
    scope:'Projected landmarks/rays against an authored opaque mesh, plus pixel separation. No silhouette or human readability score.'},
  visual:{views,transition,positions,blocker:blocker.position.toArray()}};
}

export function timingFixture(physics){
  // The schedule was authored against a 60 fps proof cut. The ground collision
  // and cache threshold below are sampled independently from the rendered tracks.
  const fps=60,events=[{id:'drop',time:physics.report.impactFrames.drop/fps}];
  const firstContact=physics.cache.samples.findIndex(frame=>frame[2].position.y<=.103);
  const input={
    action:firstContact,camera:37,subtitle:38,foley:38,explanation:40,worldState:firstContact,
  };
  const tracks=Object.entries(input).map(([track,frame])=>({event:'drop',track,frame}));
  const options={fps,required:Object.keys(input),offsets:{camera:-1,explanation:2},tolerance:1};
  const check=checkEventSync(events,tracks,options);
  const bad=checkEventSync(events,tracks.map(row=>row.track==='foley'?{...row,frame:row.frame+5}:row),options);
  const missing=checkEventSync(events,tracks.filter(row=>row.track!=='camera'),options);
  assert(check.passed&&!bad.passed&&!missing.passed);
  return {report:{...check,events,negative:bad.rows.filter(row=>row.issue),missing:missing.rows.filter(row=>row.issue),
    narration:'Disabled. Source narration windows are historical metadata; no speech recognition or new voice production.'},tracks};
}
