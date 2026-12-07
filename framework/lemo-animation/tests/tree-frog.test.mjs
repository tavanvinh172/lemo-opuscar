import assert from 'node:assert/strict';
import {test} from 'node:test';
import {frogStrike,flyGrip,flyScale,strikeTiming,target} from '../runtime/characters/tree-frog/strike.mjs';
import {toWorld} from '../runtime/interaction/landmarks.mjs';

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
