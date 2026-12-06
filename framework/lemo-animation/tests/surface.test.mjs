import test from 'node:test';
import assert from 'node:assert/strict';
import {surfaceUniforms} from '../runtime/vfx/surface.mjs';

test('surface uniforms are pure, frame-based and repeatable',()=>{
  const props={time:12.5,scale:2.2,caustic:.6,fresnel:.25,glint:.5,hole:.3,opacity:.9};
  assert.deepEqual(surfaceUniforms(props),surfaceUniforms(props));
  assert.deepEqual(surfaceUniforms(props),{uTime:12.5,uScale:2.2,uCaustic:.6,uFresnel:.25,uGlint:.5,uHole:.3,uOpacity:.9});
  assert.equal(surfaceUniforms().uTime,0);
});

test('surface uniforms reject values a shader cannot use',()=>{
  assert.throws(()=>surfaceUniforms({time:NaN}),/time/);
  assert.throws(()=>surfaceUniforms({scale:0}),/scale/);
  assert.throws(()=>surfaceUniforms({caustic:1.5}),/caustic/);
  assert.throws(()=>surfaceUniforms({fresnel:-.1}),/fresnel/);
  assert.throws(()=>surfaceUniforms({glint:2}),/glint/);
  assert.throws(()=>surfaceUniforms({hole:1.5}),/hole/);
  assert.throws(()=>surfaceUniforms({opacity:1.2}),/opacity/);
});
