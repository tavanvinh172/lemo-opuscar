import assert from 'node:assert/strict';
import test from 'node:test';
import {kingfisherLooks} from '../runtime/characters/kingfisher/art-model.mjs';
import {makeFeatherWing,updateFeatherWing} from '../runtime/characters/kingfisher/feathers.mjs';
import {wingDeform,wingGeometry} from '../runtime/characters/kingfisher/model.mjs';
import {createArtFeet} from '../runtime/characters/kingfisher/art-feet.mjs';
import {sampleCharacter} from '../runtime/characters/catalog.mjs';
import {constrainTwoContacts} from '../runtime/interaction/stance.mjs';
import {triangleAreas} from '../runtime/qa/geometry.mjs';
import {artCheckpointCriteria,inspectArtCheckpoint} from '../runtime/qa/visual-review.mjs';

test('BOI-06: all feather variants stay above the unchanged wing triangle limit',()=>{
  const minimum=1e-10;
  const old=[1,-1].map(side=>wingGeometry(side));
  old.forEach(geometry=>wingDeform(geometry,0));
  assert.equal(old.reduce((sum,g)=>sum+triangleAreas(g,{minimum}).belowMinimum,0),36);
  old.forEach(geometry=>geometry.dispose());
  for(const look of Object.values(kingfisherLooks))for(const side of [1,-1]){
    const wing=makeFeatherWing(side,look),other=makeFeatherWing(side,look);
    assert.notEqual(wing.attributes.position.array,other.attributes.position.array);
    const positions=wing.attributes.position.array;
    const folded=positions.slice();
    for(const spread of [0,.27,.5,.85,1])for(const follow of [-.9,0,.9]){
      updateFeatherWing(wing,spread,follow);
      const {invalid,belowMinimum}=triangleAreas(wing,{minimum});
      assert.equal(invalid+belowMinimum,0);
      assert.equal(wing.attributes.position.array,positions);
    }
    updateFeatherWing(wing,0,0);
    assert.deepEqual(positions,folded);
    assert.deepEqual(other.attributes.position.array,folded);
    wing.dispose();
    other.dispose();
  }
});

test('BOI-07 two planted contacts are reached without moving either contact',()=>{
  const anchors=[[-.25,0,0],[.25,0,0]];
  const target=[0,1,0],radius=.285;
  const position=constrainTwoContacts(target,anchors,radius);
  for(const [x,y,z] of anchors)assert.ok(Math.hypot(position[0]-x,position[1]-y,position[2]-z)<=radius+1e-12);
  assert.deepEqual(position,[0,Math.sqrt(radius**2-.25**2),0]);
  assert.deepEqual(target,[0,1,0]);
  assert.deepEqual(anchors,[[-.25,0,0],[.25,0,0]]);
  assert.deepEqual(constrainTwoContacts([0,0,0],anchors,radius),[0,0,0]);
  assert.throws(()=>constrainTwoContacts(target,anchors,.24),/cannot be reached/);
});

test('leg mesh buffers survive out of order poses and keep different actors isolated',()=>{
  const feet=createArtFeet(),other=createArtFeet();
  const pose=frame=>sampleCharacter('boi-art',{behavior:'bob',frame}).pose;
  feet.update(pose(4));
  const buffers=feet.geometries.map(g=>g.attributes.position.array);
  const first=buffers.map(buffer=>buffer.slice());
  feet.update(pose(90));
  other.update(pose(70));
  feet.update(pose(4));
  feet.geometries.forEach((g,i)=>{
    assert.equal(g.attributes.position.array,buffers[i]);
    assert.notEqual(buffers[i],other.geometries[i].attributes.position.array);
    assert.deepEqual(buffers[i],first[i]);
  });
  feet.dispose();
  other.dispose();
});

test('Technical Pass alone cannot supply a visual checkpoint or human decisions',()=>{
  const lock={revision:'r',sourceFingerprint:'sha'};
  assert.ok(inspectArtCheckpoint({technical:'pass'},lock).length);
  const report={schema:'lemo-art-checkpoint/1',...lock,reviewer:'Agent',
    criteria:Object.fromEntries(artCheckpointCriteria.map(id=>[id,{status:'reviewed',observation:'Seen',evidence:['sheet.jpg']}]))};
  assert.equal(inspectArtCheckpoint(report,lock).length,3);
  report.human={character:{status:'pending'},environment:{status:'pending'},motion:{status:'pending'}};
  assert.deepEqual(inspectArtCheckpoint(report,lock),[]);
  report.human.motion={status:'approved'};
  assert.match(inspectArtCheckpoint(report,lock)[0],/motion/);
  assert.ok(inspectArtCheckpoint({...report,sourceFingerprint:'old'},lock).length);
});
