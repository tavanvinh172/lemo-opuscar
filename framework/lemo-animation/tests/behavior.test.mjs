import assert from 'node:assert/strict';
import test from 'node:test';
import {CatmullRomCurve3,Vector3} from 'three';
import {characterCatalog,getCharacter,sampleCharacter} from '../runtime/characters/catalog.mjs';
import {frameAt} from '../runtime/characters/corn-snake/model.mjs';
import {finRotation,body} from '../runtime/characters/clownfish/model.mjs';
import {legs,legPose} from '../runtime/characters/panther-chameleon/model.mjs';
import {createBranch} from '../runtime/environments/branch.mjs';
import {resolveActors,activeCue,validateSchedule,transitionOpacity} from '../runtime/film/schedule.mjs';
import {getProductionProfile,frameCamera} from '../runtime/film/profiles.mjs';
import {triangleAreas} from '../runtime/qa/geometry.mjs';

test('registry discovers legacy and new characters and versioned behavior contracts',()=>{
  assert.deepEqual(Object.keys(characterCatalog),['mo','cam','la','kep','archer','leafFly','boi','boi-art','treeFrog','betta','koi']);
  for(const actor of Object.values(characterCatalog)){
    for(const key of ['name','species','revision','modelRevision','rigRevision','behaviorRevision']){
      assert.equal(typeof actor[key],'string');
    }
    for(const behavior of Object.keys(actor.behaviors)){
      assert.ok(sampleCharacter(actor.id,{behavior,frame:15,fps:24}).pose);
    }
  }
  assert.throws(()=>getCharacter('toString'),/Unknown character/);
  assert.throws(()=>sampleCharacter('la',{behavior:'pilot'}),/does not support/);
  assert.throws(()=>sampleCharacter('la',{behavior:'observe',progress:-.1}),/Invalid/);
  assert.throws(()=>sampleCharacter('cam',{behavior:'swim',params:{speed:0}}),/Invalid/);
});

test('Cam preserves legacy phases and offers coordinated fin and body motion',()=>{
  const legacy=sampleCharacter('cam',{behavior:'turn',frame:18,progress:.5}).pose;
  assert.equal(legacy.yaw,Math.PI/2);
  assert.equal(finRotation('tail',legacy)[1],.47*.91*Math.sin(legacy.t*10-1));
  const pose=sampleCharacter('cam',{behavior:'turn',frame:18,progress:.5,params:{coordination:'coupled'}}).pose;
  assert.equal(finRotation('tail',pose)[1],.50*pose.speed*Math.sin(pose.phase-.75));
  assert.notEqual(legacy.roll,pose.roll);
  const geometry=body();
  assert.equal(triangleAreas(geometry,{minimum:1e-8}).belowMinimum,0);
  geometry.dispose();
});

test('Mơ can follow a new spline without sharing per-instance path state',()=>{
  const path=z=>new CatmullRomCurve3([[-4,0,z],[-2,.03,z+.2],[0,.09,z],[2,.12,z-.3]]
    .map(point=>new Vector3(...point)));
  const primary=path(0),alternate=path(4);
  const solve=(frame,path)=>frameAt(.04,sampleCharacter('mo',{
    behavior:'crawl',frame,duration:85,params:{path,from:3.1,to:5.2},
  }).pose).center.toArray();
  const first=solve(30,primary);
  assert.ok(solve(30,alternate)[2]-first[2]>3.99);
  assert.ok(solve(60,primary)[0]>first[0]);
  assert.deepEqual(solve(30,primary),first);
  const last=sampleCharacter('mo',{behavior:'crawl',frame:84,progress:1,params:{path:primary,from:3.1,to:5.2}}).pose;
  const inspect=sampleCharacter('mo',{behavior:'inspect',frame:0,params:{path:primary,from:5.2}}).pose;
  assert.deepEqual(frameAt(.02,last).center,frameAt(.02,inspect).center);
});

const branch=createBranch({points:[[-3,-.6,1],[-1,-.6,.7],[1,-.3,0],[3,-.1,-.5]],radius:.19});
const makeCue=(start,end,behavior,from,to)=>({start,end,behavior,params:{surface:branch,from,to,clock:0}});
const cues=[makeCue(0,30,'observe',2.7),makeCue(30,90,'step-perch',2.7,3.3),makeCue(90,110,'settle',3.3)];
function poseAt(frame,list=cues){
  return resolveActors([{id:'la',key:'one',cues:list}],{frame,fps:24})[0].sample.pose;
}

test('Lá reconnects at cue boundaries and can change order and duration',()=>{
  validateSchedule(cues,{end:110});
  assert.equal(activeCue(cues,30).behavior,'step-perch');
  assert.equal(activeCue(cues,110),undefined);
  for(const [before,after] of [[29,30],[89,90]]){
    const a=poseAt(before),b=poseAt(after);
    assert.deepEqual([a.x,a.y,a.z,a.eyes],[b.x,b.y,b.z,b.eyes]);
    assert.ok(legs.every(leg=>legPose(leg,a).toe.distanceTo(legPose(leg,b).toe)<1e-12));
  }
  const revised=[makeCue(0,40,'settle',3.3),makeCue(40,135,'step-perch',3.3,2.7),
    makeCue(135,153,'observe',2.7)];
  validateSchedule(revised,{end:153});
  assert.deepEqual(poseAt(0,revised).orientation,poseAt(109).orientation);
  assert.equal(poseAt(134,revised).x,poseAt(0).x);
  assert.throws(()=>validateSchedule([cues[0],{...cues[1],start:29}],{end:90}),/ordered/);
});

test('Lá plants feet on a scene-defined tilted branch with bounded reach',()=>{
  const positions=legs.map(()=>null);
  for(let frame=30;frame<90;frame++){
    const pose=poseAt(frame);
    for(const leg of legs){
      const foot=legPose(leg,pose);
      const point=foot.toe.clone().applyQuaternion(pose.orientation).add(new Vector3(pose.x,pose.y,pose.z));
      const base=branch.at(foot.distanceOnPerch);
      assert.ok(foot.reach<.835);
      if(foot.stance){
        assert.ok(Math.abs(point.distanceTo(base.center)-branch.radius-.017)<1e-10);
        if(positions[leg.i])assert.ok(positions[leg.i].distanceTo(point)<1e-10);
      }
      positions[leg.i]=foot.stance?point:null;
    }
  }
  assert.throws(()=>createBranch({points:[[0,0,0],[0,0,0]],radius:.2}),/Degenerate/);
});

test('Kẹp samples all eight existing gestures without shared rig objects',()=>{
  const entry=getCharacter('kep');
  assert.equal(Object.keys(entry.behaviors).length,8);
  for(const behavior of Object.keys(entry.behaviors)){
    const read=()=>sampleCharacter('kep',{behavior,frame:34,progress:.45,params:{distance:.38}}).pose;
    const a=read(),b=read();
    assert.notEqual(a.pose[0].position,b.pose[0].position);
    assert.deepEqual(a.pose,b.pose);
    assert.ok(a.pose.every(bone=>bone.position.toArray().every(Number.isFinite)));
  }
});

test('profiles set framing and safe area in addition to dimensions',()=>{
  const [shorts,standard,showcase]=['shorts','standard','showcase'].map(id=>getProductionProfile(id));
  assert.deepEqual([shorts,standard,showcase].map(({width,height})=>[width,height]),[[1080,1920],[1920,1080],[1440,900]]);
  assert.equal(shorts.narration,false);
  assert.equal(getProductionProfile('shorts',{fps:30,narration:true}).narration,true);
  assert.ok(shorts.safe.bottom>standard.safe.bottom);
  const view={position:[0,0,4],target:[0,0,0],fov:42};
  assert.ok(frameCamera(view,shorts,2).position[2]>frameCamera(view,standard,2).position[2]);
  assert.equal(transitionOpacity({start:0,end:20,fadeIn:4,fadeOut:4},2),.5);
  assert.equal(transitionOpacity({start:0,end:20,fadeIn:4,fadeOut:4},19),1);
});
