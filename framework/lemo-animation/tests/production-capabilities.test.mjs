import assert from 'node:assert/strict';
import test from 'node:test';
import {checkMotionContinuity} from '../runtime/qa/motion-continuity.mjs';
import {measureContact} from '../runtime/interaction/contact-event.mjs';
import {defineConstruction} from '../runtime/environments/production/construction.mjs';
import {waterContactEffects} from '../runtime/vfx/contact-effects.mjs';
import {construction, transferCases, transitionBenchmark} from '../examples/production-capabilities/scenarios.mjs';

test('fish, snake and cargo use the same transition API with independently measured entries', () => {
  const result = transitionBenchmark();
  assert.equal(result.passed, true, JSON.stringify(result.issues));
  const [a, b, snake, cargo] = transferCases;
  assert.equal(a.transition.at(2).state, 'EXITING');
  assert.equal(b.transition.at(2).state, 'CONTAINED');
  assert.equal(a.transition.at(12).owner, null);
  assert.equal(snake.transition.at(snake.contact.frame).owner, 'burrow');
  assert.equal(cargo.transition.at(49).state, 'ACTIVE');
  const frame = 19.1;
  const original = a.transition.at(frame);
  a.transition.at(3);
  assert.deepEqual(a.transition.at(frame), original);
});

test('motion QA catches discontinuities including below the teleport distance', () => {
  const sample = frame => [{id: 'object', position: [frame/100 + (frame >= 2 ? .025 : 0), frame >= 4 ? (frame-4)/3 : 0,0],
    visible: frame < 6}];
  const result = checkMotionContinuity({sample, from: 0, to: 7, fps: 24, maxStep: .2});
  const has = (code, frame) => result.issues.some(issue => issue.code === code && issue.frame === frame);
  assert.ok(has('position-discontinuity', 2));
  assert.ok(!has('unexpected-teleportation', 2));
  assert.ok(has('velocity-discontinuity', 4));
  assert.ok(has('visibility-discontinuity', 6));
});

test('a matching editorial cut permits one entity jump, pen checks and duplicates still run', () => {
  const sample = frame => ['authorized','unexpected'].flatMap(id => {
    const row = {id, position: [frame >= 3 ? 5 : 0,0,0], visible: true};
    return id === 'authorized' && frame === 3 ? [row,row] : [row];
  });
  const cut = {frame: 3, beforeShot: 'wide', afterShot: 'detail', entities: ['authorized'], reason: 'time ellipsis'};
  const qa = checkMotionContinuity({sample, from: 0, to: 5, fps: 24, maxStep: .2, cuts: [cut],
    clearance: row => [{id: 'wall', gap: row.position[0] > 0 ? -.02 : 1}]});
  assert.deepEqual(qa.issues.filter(issue => issue.code === 'unexpected-teleportation').map(issue => issue.id), ['unexpected']);
  assert.ok(qa.issues.some(issue => issue.code === 'object-penetration' && issue.id === 'authorized'));
  assert.ok(qa.issues.some(issue => issue.code === 'entity-duplication' && issue.id === 'authorized'));
});

test('QA checks ownership, transition timing and spatially offset or missing impact events', () => {
  const {transition, contact} = transferCases[0];
  const qa = checkMotionContinuity({sample: frame => {
    const row = transition.at(frame);
    return [frame === 1 ? {...row, state:'ACTIVE', owner:'wrong'} : row];
  }, from: -2,to: 45,fps:24,maxStep:.2,transitions:[transition],contacts:[contact],
  events:[{...contact, at: [9,0,0]}, {...contact, id: 'unmeasured'}]});
  for (const code of ['environment-ownership','transition-timing','contact-driven-event']) {
    assert.ok(qa.issues.some(issue => issue.code === code));
  }
  assert.equal(qa.issues.filter(issue => issue.code === 'contact-driven-event').length, 2);
});

test('crossing outside the finite target or moving away produces no contact', () => {
  const args = {id:'a',entity:'fish',samplePoint:frame=>[3,1-frame,0],signedDistance:point=>point[1],
    contains:([x])=>x<2,from:0,to:2};
  assert.equal(measureContact(args), null);
  assert.equal(measureContact({...args,samplePoint:frame=>[0,frame-1,0]}), null);
});

test('construction changes only after the visible tool crosses its surface, with persistence and seek', () => {
  const [mark] = construction.contacts;
  assert.equal(construction.at(mark.frame-.1).marking.progress, 0);
  assert.ok(construction.at(mark.frame+1).marking.progress > 0);
  assert.ok(Math.abs(construction.at(mark.frame).marking.tool.tip[1]) < 1e-6);
  assert.ok(construction.at(108).reveal.done);
  assert.ok(construction.at(108).marking.done);
  const expected = construction.at(44.5);
  construction.at(3);
  assert.deepEqual(construction.at(44.5), expected);
  assert.throws(() => defineConstruction([{id:'dig',kind:'excavation',start:0,end:10,tool:{
    id:'spade',keys:[[0,0,1,0],[10,0,2,0]],signedDistance:point=>point[1],
  }}]), /misses/);
});

test('water effects share the measured onset with bubbles below a moving surface', () => {
  const {contact} = transferCases[0];
  const options = {fps:24,surfaceAt: frame=>frame/100};
  const at = frame => waterContactEffects([contact],frame,options);
  assert.deepEqual(at(contact.frame-.01),[]);
  const [entry] = at(contact.frame+3);
  assert.ok(entry.splash && entry.ripple && entry.causticStrength > 0);
  assert.ok(entry.bubbles.length && entry.bubbles.every(bubble=>bubble.at[1]<entry.at[1]));
  assert.deepEqual(at(contact.frame+44),[]);
  assert.deepEqual(at(contact.frame+3),[entry]);
  const [exit] = waterContactEffects([{...contact,direction:'up'}],contact.frame+3,options);
  assert.ok(!exit.splash && exit.ripple && exit.bubbles.length === 0 && exit.causticStrength === 0);
});
