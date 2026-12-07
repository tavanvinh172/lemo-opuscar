import assert from 'node:assert/strict';
import {test} from 'node:test';
import {motionCurve} from '../runtime/interaction/motion-curve.mjs';
import {heldAnchor,heldReaction} from '../runtime/interaction/held-anchor.mjs';
import {toWorld} from '../runtime/interaction/landmarks.mjs';
import {waterCrossing} from '../runtime/interaction/water-contact.mjs';
import {flightFrame,flightHeading,kingfisherBillGrip} from '../runtime/characters/kingfisher/flight.mjs';
import {makeFeatherWing,updateFeatherWing} from '../runtime/characters/kingfisher/feathers.mjs';
import {kingfisherLooks} from '../runtime/characters/kingfisher/art-model.mjs';
import {legSpec} from '../runtime/characters/kingfisher/model.mjs';
import {birdAt,catchAt,fps,frames,planted,preyAt,splashes} from '../../../films/boi-ca-directors-cut/timeline.mjs';
import {cameraAt,shots} from '../../../films/boi-ca-directors-cut/camera.mjs';

const distance = (a,b) => Math.hypot(...a.map((value,i)=>value-b[i]));
const exactEnough = (a,b) => assert.ok(distance(a,b)<1e-8);

test('motion curve clamps at its endpoints, honors keys and keeps velocity continuous',()=>{
  const track=motionCurve([[0,0,1],[.7,1,0],[2.8,3,0],[4,2,1]]);
  assert.deepEqual(track(-1),{value:[0,1],velocity:[0,0]});
  assert.deepEqual(track(8),{value:[2,1],velocity:[0,0]});
  assert.deepEqual(track(.7).value,[1,0]);
  assert.ok(distance(track(.7-1e-7).velocity,track(.7+1e-7).velocity)<2e-6);
  for(let t=.7;t<2.8;t+=.017){
    const {value,velocity}=track(t);
    assert.ok(value[0]>=1&&value[0]<=3&&velocity[0]>=0);
    assert.equal(value[1],0);
  }
  assert.throws(()=>motionCurve([[0,0],[0,1]]),/strictly ordered/);
});

test('flight heading accepts an unwrapped guide and falls back at low speed',()=>{
  assert.deepEqual(flightHeading(()=>({velocity:[0,0,0]}),4,-Math.PI*2),{yaw:-Math.PI*2,bank:-0});
  const arc=t=>({velocity:[Math.cos(t),0,-Math.sin(t)]});
  const result=flightHeading(arc,Math.PI+.01,Math.PI);
  assert.ok(Math.abs(result.yaw-(Math.PI+.01))<.002);
  assert.ok(result.bank<-.35&&result.bank>=-.53);
});

test('per-feather motion is reversible and folded shape matches the approved wing',()=>{
  const wing=makeFeatherWing(1,kingfisherLooks.B);
  const original=wing.attributes.position.array.slice();
  const cue=birdAt(19.48).pose.wings[0];
  updateFeatherWing(wing,cue.spread,cue.follow);
  const withoutLag=wing.attributes.position.array.slice();
  updateFeatherWing(wing,cue.spread,cue.follow,cue.feather);
  const displaced=wing.attributes.position.array.slice();
  const bounds=wing.boundingSphere.clone();
  assert.notDeepEqual(displaced,withoutLag);
  updateFeatherWing(wing,0,0,{primary:10,secondary:2,ripple:4});
  assert.deepEqual(wing.attributes.position.array,original);
  updateFeatherWing(wing,cue.spread,cue.follow,cue.feather);
  assert.deepEqual(wing.attributes.position.array,displaced);
  assert.ok(wing.boundingSphere.equals(bounds));
  wing.dispose();
});

test('flight stance releases and lands each foot independently and respects the reach limit',()=>{
  assert.deepEqual(birdAt(14.34).pose.plantedFeet,[true,true]);
  assert.deepEqual(birdAt(14.38).pose.plantedFeet,[true,false]);
  assert.deepEqual(birdAt(23.94).pose.plantedFeet,[false,false]);
  assert.deepEqual(birdAt(24.09).pose.plantedFeet,[true,false]);
  assert.deepEqual(birdAt(24.16).pose.plantedFeet,[true,true]);
  let biggestStep=0, previous;
  for(let i=0;i<frames;i++){
    const {pose}=birdAt(i/fps);
    if(previous)biggestStep=Math.max(biggestStep,distance(pose.position,previous));
    previous=pose.position;
    for(const [j,side] of [1,-1].entries()){
      const target=pose.feet[j===0?'left':'right'];
      const hip=toWorld([legSpec.hip[0],legSpec.hip[1],legSpec.hip[2]*side],flightFrame(pose));
      assert.ok(distance(target,hip)<=.285);
      if(pose.plantedFeet[j])exactEnough(target,planted[j]);
    }
  }
  assert.ok(biggestStep<.17);
});

test('scaled held anchors stay fixed as the prop rotates; residual motion decays',()=>{
  const anchor=[.75,-.29,2.01],local=[.42,.12,-.06];
  for(const scale of [0,.12,.8]){
    for(const yaw of [1.2,2.8,6.4]){
      const rotation=[.05,yaw,.7];
      exactEnough(toWorld(local.map(value=>value*scale),
        {position:heldAnchor(anchor,local,{scale,rotation}),rotation}),anchor);
    }
  }
  assert.equal(heldReaction(0).envelope,0);
  assert.ok(heldReaction(.2).envelope>3*heldReaction(2).envelope);
});

test('film transitions preserve bite, water and camera cues',()=>{
  const near=preyAt(catchAt-1e-6,birdAt(catchAt-1e-6));
  const catchPose=preyAt(catchAt,birdAt(catchAt));
  exactEnough(near.center,catchPose.center);
  for(const time of [catchAt,16.77,17.1,18,20,22,23.97,24.16,28.12,30.54]){
    const prey=preyAt(time,birdAt(time));
    const {yaw,pitch}=prey.fish.pose;
    exactEnough(toWorld(prey.gripOnFish.map(value=>value*prey.size),
      {position:prey.center,rotation:[0,yaw,pitch]}),prey.anchor);
  }
  assert.equal(preyAt(31,birdAt(31)).size,0);
  assert.throws(()=>waterCrossing(()=>[0,1,0],0,1),/bracketed/);
  assert.deepEqual(splashes.map(event=>event.direction),['down','up']);
  for(const {time,center} of splashes)exactEnough(kingfisherBillGrip(birdAt(time).pose,.998),center);
  for(const [i,{start,end}] of shots.entries()){
    assert.equal(start, i===0?0:shots[i-1].end);
    const time=(start+end)/(2*fps);
    const bird=birdAt(time);
    const view=cameraAt(time,bird,preyAt(time,bird));
    assert.ok([...view.position,...view.target,view.fov].every(Number.isFinite));
  }
  assert.equal(shots.at(-1).end,frames);
});
