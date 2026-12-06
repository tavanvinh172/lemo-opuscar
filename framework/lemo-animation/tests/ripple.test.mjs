import assert from 'node:assert/strict';
import test from 'node:test';
import {waveRadius,waveAmplitude,waveBand,waveIntensity,waveEvents} from '../runtime/vfx/ripple.mjs';

test('wave radius starts at its radius and grows linearly after the delay',()=>{
  assert.equal(waveRadius(0,{delay:.2,startRadius:.1,speed:.5}),.1);
  assert.equal(waveRadius(.2,{delay:.2,startRadius:.1,speed:.5}),.1);
  assert.equal(waveRadius(1.2,{delay:.2,startRadius:.1,speed:.5}),.6);
  assert.throws(()=>waveRadius(-1),/age/);
  assert.throws(()=>waveRadius(1,{speed:-.1}),/speed/);
});

test('wave amplitude decays after the delay and is zero outside its lifetime',()=>{
  assert.equal(waveAmplitude(0,{delay:.2}),0);
  assert.equal(waveAmplitude(.2,{delay:.2,decay:1.5}),1);
  const a=waveAmplitude(.7,{delay:.2,decay:1.5});
  const b=waveAmplitude(1.2,{delay:.2,decay:1.5});
  assert.ok(a>0&&a<1&&b<a);
  assert.equal(waveAmplitude(3.2,{delay:.2,lifetime:3}),0);
  assert.throws(()=>waveAmplitude(1,{decay:-1}),/decay/);
});

test('wave band peaks on the ring and decays away from it',()=>{
  const peak=waveBand(.4,.4);
  assert.equal(peak,1);
  assert.ok(waveBand(.25,.4)<peak&&waveBand(.55,.4)<peak);
  assert.ok(waveBand(.45,.4)>.5);
  const blended=waveIntensity(.4,.5,{delay:.1,speed:.4,startRadius:.2});
  assert.ok(blended>0&&blended<=1);
  assert.throws(()=>waveBand(-.1,.4),/distance/);
  assert.throws(()=>waveBand(.4,.4,{width:0}),/width/);
});

test('wave events filter by time, cap slots and stay deterministic',()=>{
  const events=[{x:1,z:2,at:10},{x:3,z:4,at:10.7,strength:.6},{x:5,z:6,at:12}];
  const active=waveEvents(events,10.4,{max:4,lifetime:2});
  assert.equal(active.length,4);
  assert.deepEqual(active[0].slice(0,2),[1,2]);
  assert.ok(Math.abs(active[0][2]-.4)<1e-9);
  assert.equal(active[0][3],1);
  assert.deepEqual(active.slice(1),[[0,0,0,0],[0,0,0,0],[0,0,0,0]]);
  const capped=waveEvents(events,10.9,{max:2,lifetime:2});
  assert.equal(capped.length,2);
  assert.deepEqual(waveEvents(events,14.5,{max:4,lifetime:2}),[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]);
  assert.deepEqual(waveEvents(events,10.4,{max:4,lifetime:2}),active);
  assert.throws(()=>waveEvents([{x:1}],1),/x and z/);
});
