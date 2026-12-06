import assert from 'node:assert/strict';
import test from 'node:test';
import {sampleCharacter,getCharacter} from '../runtime/characters/catalog.mjs';
import {archerMouth} from '../runtime/characters/archerfish/behaviors.mjs';
import {archerLandmarks} from '../runtime/characters/archerfish/landmarks.mjs';
import {defineInteraction} from '../runtime/interaction/sequence.mjs';
import {distanceBetween} from '../runtime/interaction/acting.mjs';
import {rotatePoint,toWorld} from '../runtime/interaction/landmarks.mjs';
import {twoBoneIK,curlChain} from '../runtime/interaction/ik.mjs';

test('landmark transform reproduces production mouth math without drift',()=>{
  for(const pitch of [-.62,0,.31,.88])for(const yaw of [-1.2,0,.7,Math.PI/2]){
    const pose={position:[.3,-.1,.8],pitch,yaw,phase:1.7,effort:.6};
    assert.ok(distanceBetween(archerLandmarks(pose).mouth,archerMouth(pose))<1e-12);
  }
  assert.deepEqual(toWorld([1,2,3],{position:[.5,-1,0],rotation:[0,0,0]}),[1.5,1,3]);
  assert.deepEqual(rotatePoint([1,0,0],[0,0,Math.PI/2]).map(v=>Math.round(v)),[0,1,0]);
  assert.deepEqual(rotatePoint([1,0,0],[0,Math.PI/2,0],'YXZ').map(v=>Math.round(v)),[0,0,-1]);
});

test('archer exposes a stable landmark vocabulary in body space',()=>{
  const pose={position:[0,0,0],pitch:0,yaw:0,phase:0,effort:0};
  const marks=archerLandmarks(pose);
  assert.deepEqual(archerLandmarks.names,['mouth','eyeLeft','eyeRight','head','body','tailBase','tailTip',
    'pectoralLeft','pectoralRight','dorsal','anal']);
  assert.deepEqual(marks.mouth,[1.112,.142,0]);
  assert.deepEqual(marks.eyeLeft,[.729,.205,.154]);
  assert.deepEqual(marks.eyeRight,[.729,.205,-.154]);
  assert.deepEqual(marks.tailBase,[-1.105,0,0]);
  assert.equal(marks.tailTip[2],0);
  const flexed=archerLandmarks({...pose,phase:2.2,effort:.8});
  assert.notEqual(flexed.tailTip[2],0);
  const again=archerLandmarks(pose);
  assert.notEqual(marks.mouth,again.mouth);
  assert.deepEqual(marks,again);
  marks.mouth[0]+=1;
  assert.deepEqual(archerLandmarks(pose).mouth,[1.112,.142,0]);
});

test('catalog samples include landmarks only where the rig exposes them',()=>{
  const archer=sampleCharacter('archer',{behavior:'shoot',frame:15,fps:24,
    params:{position:[0,0,0],target:[2,1,0],pitch:.2}});
  assert.ok(archer.landmarks);
  assert.deepEqual(archer.landmarks,archerLandmarks(archer.pose));
  assert.equal(getCharacter('archer').landmarks,archerLandmarks);
  assert.equal(getCharacter('mo').landmarks,undefined);
  assert.equal(sampleCharacter('mo',{behavior:'crawl',frame:5}).landmarks,undefined);
});

test('interaction resolves anticipation, contact and recovery on one timeline',()=>{
  const strike=defineInteraction({
    beats:{anticipate:1,action:2,impact:3,recover:4,end:5},
    origin:[0,0,0],target:[10,0,0],tolerance:.05,
    events:[{name:'splash',at:'impact'},{name:'settle',at:'recover'}],
  });
  const early=strike.at(1.5);
  assert.equal(early.phase.action,0);
  assert.equal(early.contact.touching,false);
  assert.deepEqual(early.fired,[]);
  const middle=strike.at(2.5);
  assert.ok(Math.abs(middle.phase.anticipation-.5)<1e-12);
  assert.ok(Math.abs(middle.phase.action-.5)<1e-12);
  const hit=strike.at(3);
  assert.equal(hit.phase.action,1);
  assert.equal(hit.contact.touching,true);
  assert.ok(distanceBetween(hit.tip,[10,0,0])<1e-12);
  assert.deepEqual(hit.fired,['splash']);
  assert.deepEqual(strike.at(4).fired,['splash','settle']);
  assert.equal(strike.atFrame(72,{fps:24}).time,3);
  const anchored=defineInteraction({
    beats:{anticipate:1,action:2,impact:3,recover:4,end:5},
    origin:(time,{mark})=>mark,target:[10,0,0],
  });
  assert.deepEqual(anchored.at(1.5,{mark:[1,2,3]}).origin,[1,2,3]);
  assert.deepEqual(anchored.atFrame(36,{context:{mark:[1,2,3]}}).origin,[1,2,3]);
  assert.deepEqual(strike.at(2.5),strike.at(2.5));
});

test('interaction follows a moving target only through its declared path',()=>{
  const target=time=>[time*2,0,0];
  const chase=defineInteraction({
    beats:{anticipate:0,action:1,impact:2,recover:3,end:4},
    origin:[0,0,0],target,
  });
  assert.deepEqual(chase.at(2).target,[4,0,0]);
  assert.ok(distanceBetween(chase.at(2).tip,[4,0,0])<1e-12);
  const arc=defineInteraction({
    beats:{anticipate:0,action:1,impact:2,recover:3,end:4},
    origin:[0,0,0],target:[10,0,0],path:(from,to,t)=>[from[0]+(to[0]-from[0])*t,Math.sin(Math.PI*t),from[2]],
  });
  assert.ok(arc.at(1.5).tip[1]>.9);
  assert.throws(()=>defineInteraction({beats:{anticipate:0,action:2,impact:1,recover:3,end:4},origin:[0,0,0],target:[1,0,0]}),/Unordered/);
  assert.throws(()=>defineInteraction({beats:{anticipate:0,action:1,impact:2,recover:3,end:4},origin:[0,0,0],target:[1,0,0],events:[{name:'hit',at:'start'}]}),/Unknown/);
  assert.throws(()=>defineInteraction({beats:{anticipate:0,action:1,impact:2,recover:3,end:4},origin:[0,0,0],target:[1,0,0],path:()=>[NaN,0,0]}).at(2),/path/);
  assert.throws(()=>defineInteraction({beats:{anticipate:0,action:1,impact:2,recover:3,end:4},origin:[0,0,0],target:[1,0,0]}).at(NaN),/finite/);
});

test('two-bone IK lands on reachable targets and respects the pole',()=>{
  const solved=twoBoneIK({root:[0,1,0],target:[0,0,0],upper:.55,lower:.5,pole:[0,0,1]});
  assert.ok(distanceBetween(solved.end,[0,0,0])<1e-12);
  assert.ok(distanceBetween(solved.root,solved.knee)-.55<1e-12);
  assert.ok(distanceBetween(solved.knee,solved.end)-.5<1e-12);
  assert.ok(solved.knee[2]>0);
  const flipped=twoBoneIK({root:[0,1,0],target:[0,0,0],upper:.55,lower:.5,pole:[0,0,-1]});
  assert.ok(flipped.knee[2]<0);
  const far=twoBoneIK({root:[0,1,0],target:[0,3,0],upper:.55,lower:.5,pole:[0,0,1]});
  assert.equal(far.clamped,true);
  assert.ok(Math.abs(far.reach-1.05)<1e-12);
  assert.ok(far.end.every(Number.isFinite));
  const collapsed=twoBoneIK({root:[2,2,2],target:[2,2,2],upper:.4,lower:.3,pole:[0,0,1]});
  assert.ok(collapsed.end.every(Number.isFinite)&&collapsed.knee.every(Number.isFinite));
  const collinear=twoBoneIK({root:[0,0,0],target:[0,1,0],upper:.6,lower:.4,pole:[0,1,0]});
  assert.ok(collinear.knee.every(Number.isFinite));
  assert.throws(()=>twoBoneIK({root:[0,0,0],target:[1,0,0],upper:0,lower:.3}),/positive/);
  assert.throws(()=>twoBoneIK({root:[0,0,0],target:[1,NaN,0],upper:.3,lower:.3}),/finite/);
});

test('curl chain bends toes without changing segment lengths',()=>{
  const straight=curlChain({root:[0,0,0],direction:[0,0,1],lengths:[.2,.2,.2],curl:0});
  assert.ok(Math.abs(straight.points[3][2]-.6)<1e-12);
  const curled=curlChain({root:[0,0,0],direction:[0,0,1],lengths:[.2,.2,.2],curl:Math.PI/2,axis:[0,1,0]});
  assert.ok(curled.heading[0]>.999);
  for(let i=1;i<curled.points.length;i++)
    assert.ok(Math.abs(distanceBetween(curled.points[i-1],curled.points[i])-.2)<1e-12);
  assert.deepEqual(curled,curlChain({root:[0,0,0],direction:[0,0,1],lengths:[.2,.2,.2],curl:Math.PI/2,axis:[0,1,0]}));
  assert.throws(()=>curlChain({root:[0,0,0],direction:[0,0,0],lengths:[.2]}),/degenerate/);
  assert.throws(()=>curlChain({root:[0,0,0],direction:[0,0,1],lengths:[0]}),/positive/);
});

test('IK sweep stays continuous across a branch and both travel directions',()=>{
  const solve=angle=>twoBoneIK({root:[0,1.1,0],target:[Math.sin(angle)*.3,Math.cos(angle)*.3,0],
    upper:.62,lower:.58,pole:[0,0,1]});
  const sweep=direction=>{
    let previous=null,maxStep=0;
    for(let step=0;step<=480;step++){
      const angle=direction*(step/480)*Math.PI*2,current=solve(angle).knee;
      assert.ok(current.every(Number.isFinite));
      if(previous)maxStep=Math.max(maxStep,distanceBetween(previous,current));
      previous=current;
    }
    return maxStep;
  };
  assert.ok(sweep(1)<.03);
  assert.ok(sweep(-1)<.03);
  assert.deepEqual(solve(2.4),solve(2.4));
});
