import test from 'node:test';
import assert from 'node:assert/strict';
import {crownPoint,crownSurface,splashState} from '../runtime/vfx/splash.mjs';

const options={duration:1.1,height:.22,radius:.16,spread:.34,lobes:9,seed:11};

test('crown rises, peaks around a third of the lifetime and collapses',()=>{
  assert.ok(Math.abs(splashState(0,options).rise)<1e-12);
  assert.ok(Math.abs(splashState(options.duration,options).rise)<1e-12);
  assert.equal(splashState(options.duration+.01,options),null);
  let peak={u:0,rise:0};
  for(let age=0;age<=options.duration;age+=.01){
    const state=splashState(age,options);
    if(state.rise>peak.rise)peak={u:state.u,rise:state.rise};
  }
  assert.ok(peak.u>.2&&peak.u<.45,`peak at u=${peak.u}`);
  assert.ok(Math.abs(peak.rise-1)<.01,`peak rise ${peak.rise}`);
  assert.equal(splashState(0,options).opacity,1);
  assert.equal(splashState(options.duration,options).opacity,0);
});

test('crown radius only grows and the wall keeps a closed base ring',()=>{
  const early=splashState(.05,options),late=splashState(.9,options);
  assert.ok(late.radius>early.radius);
  assert.ok(late.radius<options.radius*(1+options.spread));
  const base=crownPoint(early,{v:0,angle:1.1,lobes:options.lobes,seed:options.seed,height:options.height});
  assert.equal(base[1],0);
  assert.ok(Math.abs(Math.hypot(base[0],base[2])-early.radius)<1e-12);
});

test('crown wall has no seam across sector edges',()=>{
  const state=splashState(.5,options);
  const at=lobes=>crownPoint(state,{v:1,angle:lobes/options.lobes*Math.PI*2+1e-9,
    lobes:options.lobes,seed:options.seed,height:options.height});
  const before=crownPoint(state,{v:1,angle:2*Math.PI/options.lobes-1e-9,
    lobes:options.lobes,seed:options.seed,height:options.height});
  const after=at(1);
  for(let axis=0;axis<3;axis++)assert.ok(Math.abs(before[axis]-after[axis])<1e-6,`axis ${axis}`);
});

test('crown surface is a closed ring grid with finite vertices',()=>{
  const state=splashState(.4,options);
  const surface=crownSurface(state,{segments:48,rows:8,lobes:options.lobes,seed:options.seed,height:options.height});
  assert.equal(surface.positions.length,(8+1)*48*3);
  assert.equal(surface.rim.length,(8+1)*48);
  assert.equal(surface.indices.length,8*48*6);
  assert.ok(surface.positions.every(Number.isFinite));
  assert.ok(surface.rim.every(v=>v>=0&&v<=1));
});

test('crown surface is deterministic and validates its inputs',()=>{
  const state=splashState(.4,options);
  const first=crownSurface(state,{segments:32,rows:6,lobes:9,seed:11,height:.22});
  const second=crownSurface(state,{segments:32,rows:6,lobes:9,seed:11,height:.22});
  assert.deepEqual(first,second);
  assert.throws(()=>splashState(-1,options),/age/);
  assert.throws(()=>splashState(.2,{...options,duration:0}),/duration/);
  assert.throws(()=>splashState(.2,{...options,lobes:2}),/lobes/);
  assert.throws(()=>crownPoint(state,{v:1.5,angle:0}),/within/);
  assert.throws(()=>crownSurface(state,{segments:4,rows:6}),/segments/);
});
