import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getLightingPreset,lightingPresets} from '../runtime/art/presets.mjs';
import {getEnvironment,configureEnvironment} from '../runtime/environments/catalog.mjs';
import {habitatScatter,windAt} from '../runtime/environments/production/layout.mjs';
import {leafGeometry,stoneGeometry,woodGeometry} from '../runtime/environments/production/surfaces.mjs';
import {storyCameras,composeView} from '../runtime/cameras.mjs';
import {getProductionProfile} from '../runtime/film/profiles.mjs';
import {activeCue,resolveActors} from '../runtime/film/schedule.mjs';
import {actionPhase,fallAt,evaluateContact,avoidPoint} from '../runtime/interaction/acting.mjs';
import {triangleAreas} from '../runtime/qa/geometry.mjs';
import {inspectVisualReview,visualDefects} from '../runtime/qa/visual-review.mjs';
import {choreography,jetPoint,scene} from '../../../films/ca-cung-thu/timeline.mjs';

test('production environments have versioned sets, finite heights and deep staged placements',()=>{
  for(const id of ['reef-garden','canopy-ravine','terrarium-studio','mangrove-tide','indoor-studio']){
    const env=getEnvironment(id);
    assert.equal(env.production,true);
    assert.ok(env.focus.every(Number.isFinite));
    assert.ok(Number.isFinite(env.heightAt(3,-2)));
    assert.ok(getLightingPreset(env.lighting));
    assert.deepEqual(configureEnvironment(id,{anchors:{test:[1,3,2]}}).anchors.test,[1,3,2]);
    assert.equal(env.anchors.test,undefined);
  }
  assert.equal(getEnvironment('reef-shallows').production,undefined);
  assert.equal(Object.keys(lightingPresets).length,8);
  assert.throws(()=>getLightingPreset('unlisted'),/Unknown/);
});

test('habitat scatter respects seed, density, stage coordinates and focal clearance',()=>{
  const args={seed:14,bounds:[-4,4,-6,1],focus:[0,0],clearance:1.3,heightAt:(x,z)=>x/3+z*.1};
  const initial=habitatScatter(args);
  assert.deepEqual(initial,habitatScatter(args));
  assert.notDeepEqual(initial,habitatScatter({...args,seed:15}));
  assert.equal(habitatScatter({...args,density:2}).length,initial.length*2);
  for(const {position:[x,y,z]} of initial){
    assert.ok(Math.hypot(x,z)>=1.3&&x>=-4&&x<=4&&z>=-6&&z<=1);
    assert.equal(y,args.heightAt(x,z));
  }
  assert.throws(()=>habitatScatter({...args,density:-1}),/Invalid/);
  const phase=windAt(1.4,17,.81);
  assert.notEqual(phase,windAt(1.5,17,.81));
  assert.equal(phase,windAt(1.4,17,.81));
});

test('organic meshes keep area and normals at tapered and oriented shapes',()=>{
  const surfaces=[
    leafGeometry({shape:'strap',seed:9}),leafGeometry({shape:'broad',seed:5}),
    stoneGeometry({seed:32,detail:3,profile:[1,.6,1.7]}),
    woodGeometry({points:[[0,0,0],[.1,1,0],[1,1.4,.1],[1.7,1.4,.3]],radii:[.30,.19,.07,.004],palette:['#384038','#8d784b']}),
  ];
  for(const geometry of surfaces){
    const result=triangleAreas(geometry,{minimum:1e-11});
    assert.equal(result.invalid,0);
    assert.equal(result.belowMinimum,0);
    assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
    geometry.dispose();
  }
});

test('timed anticipation and avoidance retain shared contact anchors',()=>{
  const cue={anticipate:1,action:2,impact:3,recover:4,end:5};
  assert.equal(actionPhase(2,cue).anticipation,1);
  assert.equal(actionPhase(3,cue).action,1);
  assert.equal(actionPhase(5,cue).recovery,1);
  assert.throws(()=>actionPhase(2,{...cue,action:4}),/Unordered/);
  const from=[0,1,0],to=[1,0,0];
  assert.deepEqual(fallAt(from,to,0),from);
  assert.deepEqual(fallAt(from,to,1),to);
  assert.ok(fallAt(from,to,.6)[1]>.4);
  assert.deepEqual(avoidPoint([0,0,0],[0,0,0],.8),[0,0,.8]);
  const timed=(t)=>choreography({frame:t*24});
  const launch=timed(25.15),hit=timed(27.15),landing=timed(33.42),catching=timed(35.58);
  assert.equal(evaluateContact(launch.launch,launch.fishMouth).touching,true);
  assert.equal(evaluateContact(jetPoint(hit.launch,hit.impact,1),
    [hit.flyPosition[0],hit.flyPosition[1]+.113,hit.flyPosition[2]],{tolerance:.057}).touching,true);
  assert.equal(evaluateContact(landing.flyPosition,landing.landing).touching,true);
  assert.equal(evaluateContact(catching.fishMouth,catching.flyPosition).touching,true);
  assert.equal(evaluateContact(launch.launch,[0,1,0]).touching,false);
  const leaving=timed(28.0);
  assert.ok(leaving.flyPosition[2]>.54&&leaving.flyPosition[1]>=leaving.focus[1]-.015);
  const released=timed(29.1);
  assert.ok(released.flyPosition[1]<released.focus[1]-.02);
  assert.ok(released.flyPosition[2]>.54);
});

test('scene pose survives independent reorder, posed caudal fin, and cuts',()=>{
  const actorsAt=frame=>resolveActors(scene.actors,{frame,fps:24,interactions:choreography({frame})});
  const before=actorsAt(650);
  assert.deepEqual(actorsAt(650),before);
  assert.notDeepEqual(actorsAt(652),before);
  const after=actorsAt(1020);
  assert.ok(after[0].sample.pose.yaw>2.7);
  assert.equal(after[1].sample.pose.size,0);
  assert.equal(activeCue(scene.shots,31*24).camera,'tracking');
  assert.deepEqual(actorsAt(650),before);
});

test('camera library can reframe the same subject for Shorts and Standard',()=>{
  const view=storyCameras.cutaway({target:[0,0,0]});
  const target=[.26,.52];
  const narrow=composeView(view,getProductionProfile('shorts'),{subject:target});
  const wide=composeView(view,getProductionProfile('standard'),{subject:target});
  assert.deepEqual(narrow.position,wide.position);
  assert.notDeepEqual(narrow.target,wide.target);
  assert.ok(Object.hasOwn(storyCameras,'extremeCloseUp'));
  assert.deepEqual(storyCameras.pointOfView({eye:[1,2,3],target:[1,4,0]}).position,[1,2,3]);
});

test('visual QA rejects false source, absent gates, and unjustified critical defects',()=>{
  assert.equal(Object.keys(visualDefects).length,13);
  const lock={revision:'original-1.0',sourceFingerprint:'proof'};
  const gates=Object.fromEntries(['characterSheet','environmentShow','animatic','keyframes','motionClip',
    'referenceMatch','revisionReview'].map(id=>[id,{evidence:['shot.jpg'],observation:'At output size'}]));
  const report={schema:'lemo-visual-review/1',...lock,reviewer:'Agent',status:'reviewed',gates,defects:[]};
  assert.deepEqual(inspectVisualReview(report,lock),[]);
  assert.match(inspectVisualReview({...report,sourceFingerprint:'stale'},lock)[0],/reviewed source/);
  assert.match(inspectVisualReview({...report,gates:{}},lock)[0],/characterSheet/);
  const defect={id:'test',category:'story',status:'open',severity:'critical',evidence:'shot.jpg',observation:'Missed cause',
    remedy:'Show the action',accept:'Visible with audio muted'};
  assert.match(inspectVisualReview({...report,defects:[defect]},lock)[0],/critical/);
});
