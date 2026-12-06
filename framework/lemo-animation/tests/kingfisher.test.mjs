import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {characterCatalog,sampleCharacter} from '../runtime/characters/catalog.mjs';
import {gripDirection,headSpec,kingfisherBody,kingfisherHead,legMeshes,legSolution,tailGeometry,toLocal,
  wingDeform,wingGeometry} from '../runtime/characters/kingfisher/model.mjs';
import {measureKingfisher} from '../examples/v1.5/kingfisher-landmarks.mjs';

const digest=geometry=>createHash('sha256')
  .update(Buffer.from(geometry.attributes.position.array.buffer)).digest('hex');
const triangles=geometry=>geometry.index.count/3;
const sample=(behavior,frame,params={},progress)=>sampleCharacter('boi',{behavior,frame,fps:24,params,progress});

test('Bói is registered with its own model, rig and behavior revisions',()=>{
  const entry=characterCatalog.boi;
  assert.equal(entry.species,'Alcedo atthis');
  assert.deepEqual([entry.revision,entry.modelRevision,entry.rigRevision,entry.behaviorRevision],
    ['boi-1.3','boi-model-1.0','boi-rig-1.0','boi-motion-1.3']);
  assert.deepEqual(Object.keys(entry.behaviors),['perch','bob','dive','hover','fly','beat','swallow']);
});

test('Bói builds the same bird twice inside the triangle budget',()=>{
  const parts=()=>[kingfisherBody(),kingfisherHead(),wingGeometry(1),wingGeometry(-1),tailGeometry()];
  const first=parts(),second=parts();
  first.forEach((geometry,index)=>assert.equal(digest(geometry),digest(second[index])));
  const pose=sample('perch',0,{perchAxis:[1,0,0]}).pose;
  const legs=[1,-1].flatMap(side=>legMeshes(side,pose));
  const total=first.reduce((sum,geometry)=>sum+triangles(geometry),0)
    +legs.reduce((sum,geometry)=>sum+triangles(geometry),0);
  assert.ok(total>20000&&total<=150000,`triangle budget exceeded: ${total}`);
  first.concat(second,legs).forEach(geometry=>geometry.dispose());
});

test('Bói stands along the perch axis and keeps its feet planted while the body moves',()=>{
  for(const axis of [[1,0,0],[0,0,1]]){
    const first=sample('bob',0,{perchAxis:axis}).pose;
    for(let frame=0;frame<48;frame++){
      const pose=sample('bob',frame,{perchAxis:axis}).pose;
      assert.deepEqual(pose.feet,first.feet);
      for(const side of [1,-1]){
        const foot=toLocal(side>0?pose.feet.left:pose.feet.right,pose);
        const leg=legSolution(side,foot,pose.grip,gripDirection(axis,pose));
        assert.equal(leg.clamped,false);
        assert.ok(Math.hypot(...leg.end.map((value,index)=>value-foot[index]))<1e-9);
      }
    }
    const spacing=Math.hypot(...first.feet.left.map((value,index)=>value-first.feet.right[index]));
    assert.ok(Math.abs(spacing-.23)<1e-9);
  }
  for(const [axis,expected] of [[[1,0,0],[0,0,-1]],[[0,0,1],[1,0,0]]]){
    const direction=gripDirection(axis,{yaw:0,pitch:0});
    assert.ok(direction.every((value,index)=>Math.abs(value-expected[index])<1e-12));
  }
});

test('Bói samples deterministically and moves continuously inside each mode',()=>{
  const limit={perch:.05,bob:.12,dive:.2,hover:.1};
  const keys=['pitch','yaw','headYaw','headPitch','spread','tailPitch'];
  for(const behavior of ['perch','bob','dive','hover']){
    const read=frame=>sample(behavior,frame,{perchAxis:[1,0,0]},frame/48).pose;
    assert.deepEqual(read(12),read(12));
    let previous=read(0);
    for(let frame=1;frame<=48;frame++){
      const pose=read(frame);
      const delta=Math.max(...keys.map(key=>Math.abs((pose[key]??0)-(previous[key]??0))),
        ...pose.position.map((value,index)=>Math.abs(value-previous.position[index])));
      assert.ok(delta<limit[behavior],`${behavior} jumps ${delta} at frame ${frame}`);
      previous=pose;
    }
  }
  const perched=sample('perch',0,{perchAxis:[1,0,0]});
  for(const point of Object.values(perched.landmarks))
    assert.ok(point.every(Number.isFinite),'landmark must be finite');
  assert.ok(perched.landmarks.beakTip[0]>perched.landmarks.tailTip[0]+1.5);
});

test('Bói flaps at a rate a 24 fps film can show',()=>{
  const flap=frame=>sample('hover',frame).pose.flap;
  const crossings=[];
  for(let frame=1;frame<=48;frame++)if(flap(frame-1)<0&&flap(frame)>=0)crossings.push(frame);
  assert.ok(crossings.length>=3,'the hover must flap more than once in two seconds');
  for(let i=1;i<crossings.length;i++)
    assert.ok(crossings[i]-crossings[i-1]>=4,`a flap cycle lasts ${crossings[i]-crossings[i-1]} frames`);
});

test('Bói wings open and fold as a pure function of spread',()=>{
  const wing=wingGeometry(1);
  const folded=digest(wing);
  wingDeform(wing,1);
  const open=digest(wing);
  assert.notEqual(folded,open);
  wingDeform(wing,0);
  assert.equal(digest(wing),folded);
  wingDeform(wing,.5);
  const half=digest(wing);
  wingDeform(wing,1);
  wingDeform(wing,.5);
  assert.equal(digest(wing),half);
  wing.dispose();
});

test('Bói tucks its feet in the air instead of gripping',()=>{
  const pose=sample('dive',10,{},10/48).pose;
  assert.equal(pose.grip,0);
  const foot=toLocal(pose.feet.left,pose);
  const leg=legSolution(1,foot,0,[-1,0,0],pose.legPole);
  assert.equal(leg.clamped,false);
  assert.ok(leg.toes[0][leg.toes[0].length-1][0]<leg.toes[0][0][0],'toes trail toward the tail');
  assert.ok(Math.abs(headSpec.cell-.008)<1e-12);
});

test('the kingfisher example measures the bird through public landmarks',()=>{
  const measured=measureKingfisher(12);
  assert.equal(measured.landmarksSolved,13);
  assert.ok(measured.bodyLength>2&&measured.bodyLength<2.3,`body length ${measured.bodyLength}`);
  assert.ok(Math.abs(measured.stance-.23)<1e-9);
});

test('the registry tool finds Bói by its Vietnamese common name',()=>{
  const tool=fileURLToPath(new URL('../tools/registry.mjs',import.meta.url));
  const {characters}=JSON.parse(execFileSync(process.execPath,[tool,'bói cá'],{encoding:'utf8'}));
  assert.deepEqual(characters.map(character=>character.id),['boi']);
});

const perch=[.11,1.0,0],perchAxis=[1,0,0];
const planted={position:[0,1.5,0],yaw:0,pitch:.32,perch,perchAxis,clock:1.5};
const legReach=(pose,side)=>legSolution(side,toLocal(side>0?pose.feet.left:pose.feet.right,pose),pose.grip,
  gripDirection(pose.gripAxis,pose),pose.legPole);

test('Bói leaves the perch and regrips it without a jump between cues',()=>{
  const perched=sample('perch',0,planted).pose;
  const boundaries=[
    ['dive',sample('dive',0,{from:[0,1.5,0],to:[1.2,0,0],yaw:0,startPitch:.32,perch,perchAxis,clock:1.5},0).pose],
    ['fly',sample('fly',0,{from:[1.2,0,0],to:[0,1.5,0],yaw:0,pitch:.5,perch,perchAxis,clock:1.5},1).pose],
  ];
  for(const [name,pose] of boundaries){
    for(const key of ['position','pitch','headYaw','headPitch','spread','flap','tailPitch','tailSpread','grip','breath']){
      const expected=perched[key],actual=pose[key];
      const delta=Array.isArray(expected)?Math.max(...expected.map((value,index)=>Math.abs(value-actual[index])))
        :Math.abs(expected-actual);
      assert.ok(delta<1e-12,`${name} differs from the perch in ${key} by ${delta}`);
    }
    for(const side of ['left','right'])
      assert.ok(Math.max(...perched.feet[side].map((value,index)=>Math.abs(value-pose.feet[side][index])))<1e-12);
  }
  const air=sample('dive',0,{from:[0,1.5,0],to:[1.2,0,0],yaw:0,startPitch:.32,perch,perchAxis},1).pose;
  assert.equal(air.grip,0);
  assert.ok(Math.hypot(...air.feet.left.map((value,index)=>value-air.feet.right[index]))<.2,'the feet fold together in the air');
  const flights=[
    ['dive',{from:[0,1.5,0],to:[1.2,0,0],yaw:0,startPitch:.32,perch,perchAxis}],
    ['fly',{from:[1.2,0,0],to:[0,1.5,0],yaw:0,pitch:.5,lift:.3,perch,perchAxis}],
  ];
  for(const [behavior,params] of flights){
    for(let frame=0;frame<=48;frame++){
      const pose=sample(behavior,frame,params,frame/48).pose;
      for(const side of [1,-1])assert.equal(legReach(pose,side).clamped,false,`${behavior} frame ${frame}`);
    }
  }
});

test('Bói keeps the air poses it had before the perch continuity was added',()=>{
  const free=sample('dive',0,{from:[0,2,0],to:[1,0,0],yaw:.3},0).pose;
  assert.deepEqual([free.grip,free.headYaw,free.tailPitch,free.tailSpread,free.breath],[0,0,.12,.15,0]);
  const hover=sample('hover',0).pose;
  assert.deepEqual([hover.grip,hover.spread,hover.tailSpread,hover.tailPitch],[0,1,.5,.10]);
  for(const pose of [free,hover])
    for(const side of ['left','right'])
      assert.ok(Math.hypot(...pose.feet[side].map((value,index)=>value-pose.position[index]))<.3,'tucked feet stay under the body');
  const grounded=sample('dive',0,{from:[0,1.5,0],to:[1.2,0,0],yaw:0,startPitch:.32,perch,perchAxis},0).pose;
  assert.equal(grounded.grip,1);
  assert.throws(()=>sample('perch',0,{clock:NaN}),/Invalid clock/);
});

test('Bói beats the fish against the perch and swallows it head first',()=>{
  const target=[.6,1.155,0];
  const rest=sample('beat',0,{...planted,target,clock:0});
  const peak=sample('beat',0,{...planted,target,clock:.1});
  assert.ok(Math.abs(peak.landmarks.beakTip[1]-target[1])<1e-6,'the bill arrives at the height of the perch');
  assert.ok(rest.landmarks.beakTip[1]-peak.landmarks.beakTip[1]>.5,'the strike is a real swing');
  const free=sample('beat',0,{...planted,clock:.1});
  assert.ok(free.landmarks.beakTip[1]<rest.landmarks.beakTip[1]-.3,'the authored strike still swings down');
  for(let frame=0;frame<=16;frame++){
    const pose=sample('beat',frame,{...planted,target}).pose;
    assert.deepEqual(pose.feet,rest.pose.feet);
    for(const side of [1,-1])assert.equal(legReach(pose,side).clamped,false,`beat frame ${frame}`);
  }
  const swallowed=sample('swallow',0,planted,1);
  assert.ok(swallowed.pose.headPitch-rest.pose.headPitch>.5,'the head tips back');
  assert.ok(swallowed.landmarks.beakTip[1]>rest.landmarks.beakTip[1]+.3,'the bill points up');
  for(let frame=0;frame<=48;frame++){
    const pose=sample('swallow',frame,planted,frame/48).pose;
    assert.deepEqual(pose.feet,rest.pose.feet);
    for(const side of [1,-1])assert.equal(legReach(pose,side).clamped,false,`swallow frame ${frame}`);
  }
});

test('the new Bói modes move continuously inside one cue',()=>{
  const limit={fly:.2,beat:.5,swallow:.15};
  const keys=['pitch','yaw','headYaw','headPitch','spread','tailPitch'];
  const cases=[
    ['fly',{from:[1.2,0,0],to:[0,1.5,0],yaw:0,pitch:.5,lift:.3,perch,perchAxis}],
    ['beat',{...planted,target:[.6,1.155,0]}],
    ['swallow',planted],
  ];
  for(const [behavior,params] of cases){
    const read=frame=>sample(behavior,frame,params,frame/48).pose;
    let previous=read(0);
    for(let frame=1;frame<=48;frame++){
      const pose=read(frame);
      const delta=Math.max(...keys.map(key=>Math.abs((pose[key]??0)-(previous[key]??0))),
        ...pose.position.map((value,index)=>Math.abs(value-previous.position[index])));
      assert.ok(delta<limit[behavior],`${behavior} jumps ${delta} at frame ${frame}`);
      previous=pose;
    }
  }
});

test('Bói turns in the air when the film asks it to face another way on landing',()=>{
  const flight={from:[1.2,0,0],to:[0,1.5,0],pitch:.5,lift:.3,perch,perchAxis,land:.3};
  const straight=sample('fly',0,flight,0).pose;
  assert.equal(straight.yaw,0,'without a turn the flight keeps the boi-motion-1.2 heading');
  const turned={...flight,startYaw:0,yaw:Math.PI,endYaw:0};
  const read=progress=>sample('fly',0,turned,progress).pose;
  assert.equal(read(0).yaw,0,'the flight starts on the heading it left the hover with');
  assert.ok(Math.abs(read(.3).yaw-Math.PI)<1e-12,'the bird faces its direction of travel in cruise');
  assert.equal(read(1).yaw,0,'the landing pose faces the perch the next cue expects');
  let previous=read(0);
  for(let step=1;step<=48;step++){
    const pose=read(step/48);
    assert.ok(Math.abs(pose.yaw-previous.yaw)<.45,`the turn jumps at step ${step}`);
    assert.ok(pose.position.every((value,index)=>Math.abs(value-previous.position[index])<.2));
    previous=pose;
  }
  for(const side of [1,-1])assert.equal(legReach(read(1),side).clamped,false,'the planted feet stay reachable');
});

test('Bói aims its bill with gaze and keeps the aim across the cue boundaries',()=>{
  const aiming={...planted,gaze:-.62};
  const neutral=sample('perch',0,planted);
  const aimed=sample('perch',0,aiming);
  assert.ok(Math.abs(aimed.pose.headPitch-neutral.pose.headPitch+.62)<1e-12,'gaze adds to the head pitch');
  assert.ok(aimed.landmarks.beakTip[1]<neutral.landmarks.beakTip[1]-.4,'the bill points down at the water');
  const diving=sample('dive',0,{from:[0,1.5,0],to:[1.2,0,0],yaw:0,startPitch:.32,perch,perchAxis,clock:1.5,gaze:-.62},0).pose;
  const landing=sample('fly',0,{from:[1.2,0,0],to:[0,1.5,0],yaw:0,pitch:.5,perch,perchAxis,clock:1.5,gaze:-.62},1).pose;
  for(const pose of [diving,landing])
    assert.ok(Math.abs(pose.headPitch-aimed.pose.headPitch)<1e-12,'the aim survives the cut between cues');
  for(const behavior of ['bob','beat','swallow']){
    const withAim=sample(behavior,0,aiming,0).pose.headPitch;
    const without=sample(behavior,0,planted,0).pose.headPitch;
    assert.ok(Math.abs(withAim-without+.62)<1e-12,`${behavior} keeps the aim on top of its own motion`);
  }
  const released=sample('dive',0,{from:[0,1.5,0],to:[1.2,0,0],yaw:0,startPitch:.32,perch,perchAxis,clock:1.5,gaze:-.62},1).pose;
  assert.ok(Math.abs(released.headPitch+.25)<1e-12,'the aim lets go once the bird is in the air');
  for(const behavior of ['perch','bob','dive','fly','beat','swallow']){
    const params=behavior==='dive'||behavior==='fly'
      ?{from:[0,1.5,0],to:[1.2,0,0],yaw:0,perch,perchAxis,clock:1.5}:{...planted,clock:1.5};
    assert.deepEqual(sample(behavior,0,params,0).pose,sample(behavior,0,{...params,gaze:0},0).pose,
      `${behavior} without gaze keeps the boi-motion-1.1 pose`);
  }
});
