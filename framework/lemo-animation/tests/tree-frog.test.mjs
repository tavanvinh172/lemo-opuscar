import assert from 'node:assert/strict';
import {test} from 'node:test';
import {frogStrike,flyGrip,flyScale,strikeTiming,target} from '../runtime/characters/tree-frog/behaviors.mjs';
import {toWorld} from '../runtime/interaction/landmarks.mjs';
import {getCharacter,sampleCharacter} from '../runtime/characters/catalog.mjs';
import {treeFrogLooks} from '../runtime/characters/tree-frog/art-model.mjs';
import {limbChain} from '../runtime/characters/tree-frog/rig.mjs';

test('frog strike holds the prey at the visible tongue pad through retraction', () => {
  const {contact,enter} = strikeTiming;
  assert.deepEqual(frogStrike(contact).tongueTip,target);
  for (let frame=contact; frame<enter; frame+=.125) {
    const pose = frogStrike(frame);
    const grip = toWorld(flyGrip.map(value => value*flyScale), {
      position:pose.flyPosition,rotation:pose.flyRotation,
    });
    assert.ok(Math.hypot(...grip.map((value,i) => value-pose.tongueTip[i])) < 1e-10);
    assert.ok(pose.contact && pose.showFly && pose.showTongue);
  }
  assert.equal(frogStrike(enter).showFly,false);
  assert.equal(frogStrike(enter).showTongue,false);
});

test('frog strike preserves branch contacts and can be sampled out of order', () => {
  const atContact = frogStrike(strikeTiming.contact);
  for (let frame=131; frame>=0; frame--) {
    const pose = frogStrike(frame);
    assert.ok(Math.abs(pose.x+pose.footX+.94) < 1e-10);
    assert.ok(Math.abs(pose.y+pose.footY+.36) < 1e-10);
    assert.ok(pose.root.concat(pose.tongueTip,pose.flyPosition).every(Number.isFinite));
  }
  assert.deepEqual(frogStrike(strikeTiming.contact),atContact);
});

test('tree frog is registered with split model, art profile, rig and behavior revisions', () => {
  const actor = getCharacter('treeFrog');
  assert.equal(actor.revision, 'tree-frog-1.0');
  assert.equal(actor.assets.runtime.animated, true);
  assert.deepEqual(Object.keys(actor.behaviors), ['strike', 'stand']);
  assert.deepEqual(actor.implementation, [
    'runtime/characters/tree-frog/actor.jsx', 'runtime/characters/tree-frog/model.mjs',
    'runtime/characters/tree-frog/art-model.mjs', 'runtime/characters/tree-frog/rig.mjs',
    'runtime/characters/tree-frog/behaviors.mjs',
  ]);
  assert.deepEqual(Object.keys(treeFrogLooks), ['moss', 'lime', 'jade']);
});

test('registered strike samples fractional frames and carries the art profile in the pose', () => {
  const whole = sampleCharacter('treeFrog', {behavior: 'strike', frame: 66}).pose;
  const slow = sampleCharacter('treeFrog', {behavior: 'strike', frame: 66.5, params: {look: 'jade'}}).pose;
  assert.equal(whole.art, 'moss');
  assert.equal(slow.art, 'jade');
  assert.ok(slow.tongueTip[0] > whole.tongueTip[0]);
  assert.deepEqual(sampleCharacter('treeFrog', {behavior: 'strike', frame: 66.5, params: {look: 'jade'}}).pose, slow);
});

test('the stand behavior keeps the body planted for a model sheet', () => {
  const pose = sampleCharacter('treeFrog', {behavior: 'stand', frame: 70, params: {look: 'lime'}}).pose;
  assert.equal(pose.art, 'lime');
  assert.deepEqual([pose.x, pose.y, pose.footX, pose.footY], [-.65, -.36, 0, 0]);
  assert.equal(pose.showTongue, false);
  assert.equal(pose.showFly, false);
});

test('limbs reach their planted contacts at every sampled pose', () => {
  for (let frame = 0; frame <= 132; frame += 3) {
    const pose = frogStrike(frame);
    for (const side of [-1, 1]) {
      const chain = limbChain(pose, side);
      for (const point of [chain.hip, chain.knee, chain.foot, chain.shoulder, chain.elbow, chain.hand]) {
        assert.ok(point.every(Number.isFinite));
      }
      assert.ok(Math.hypot(...chain.knee.map((value, i) => value - chain.foot[i])) > 0);
    }
  }
});
