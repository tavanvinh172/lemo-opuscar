import test from 'node:test';
import assert from 'node:assert/strict';
import {hazeBands,hazeAmounts,hazeClarity} from '../runtime/environments/production/haze.mjs';

const two=[{start:4,range:3,strength:.2,color:'#cfe6d8'},{start:8,range:4,strength:.35,color:'#e4f1e6'}];

test('bands stay pure, ordered and repeatable',()=>{
  const bands=hazeBands(two);
  assert.equal(bands.length,2);
  assert.deepEqual(bands[0],{start:4,range:3,strength:.2,color:'#cfe6d8'});
  assert.deepEqual(hazeBands(two),bands);
  assert.deepEqual(hazeBands([{start:1,range:1,strength:0}]),[{start:1,range:1,strength:0,color:'#ffffff'}]);
});

test('haze starts at the band start and never reaches the camera',()=>{
  const bands=hazeBands(two);
  assert.deepEqual(hazeAmounts(0,bands),[0,0]);
  assert.deepEqual(hazeAmounts(3.999,bands),[0,0]);
  assert.equal(hazeClarity(0,bands),1);
  assert.equal(hazeClarity(3.999,bands),1);
});

test('each band saturates at its own strength and the far band stacks on the near one',()=>{
  const bands=hazeBands(two);
  assert.deepEqual(hazeAmounts(7,bands),[.2,0]);
  assert.deepEqual(hazeAmounts(12,bands),[.2,.35]);
  assert.ok(Math.abs(hazeClarity(12,bands)-.8*.65)<1e-12);
  assert.ok(hazeClarity(7,bands)>hazeClarity(12,bands));
});

test('amounts rise monotonically with depth',()=>{
  const bands=hazeBands(two);
  let previous=hazeClarity(0,bands);
  for(let depth=.25;depth<=14;depth+=.25){
    const clarity=hazeClarity(depth,bands);
    assert.ok(clarity<=previous+1e-12,`clarity rose at ${depth}`);
    previous=clarity;
  }
});

test('invalid bands are rejected',()=>{
  assert.throws(()=>hazeBands([]),/one or two bands/);
  assert.throws(()=>hazeBands([{start:1,range:1,strength:0},{start:2,range:1,strength:0},{start:3,range:1,strength:0}]),/one or two bands/);
  assert.throws(()=>hazeBands([{start:NaN,range:1,strength:0}]),/start must be a finite number/);
  assert.throws(()=>hazeBands([{start:1,range:0,strength:0}]),/range must be a positive number/);
  assert.throws(()=>hazeBands([{start:1,range:1,strength:1.5}]),/strength must be within/);
  assert.throws(()=>hazeBands([{start:1,range:1,strength:.5,color:''}]),/color must be a colour string/);
  assert.throws(()=>hazeAmounts(-1,hazeBands(two)),/depth must be a finite number/);
});
