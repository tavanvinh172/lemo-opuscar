import assert from 'node:assert/strict';
import test from 'node:test';
import {contactFalloff,contactBlob,tintShadow} from '../runtime/environments/contact.mjs';

test('contact falloff is opaque at centre, fades monotonically and is zero outside',()=>{
  assert.equal(contactFalloff(0),1);
  let previous=1;
  for(let i=1;i<=10;i++){
    const value=contactFalloff(i/10);
    assert.ok(value>=0&&value<=previous);
    previous=value;
  }
  assert.equal(contactFalloff(1),0);
  assert.equal(contactFalloff(1.4),0);
  assert.throws(()=>contactFalloff(-.1),/non-negative/);
  assert.throws(()=>contactFalloff(.5,{inner:1}),/inner radius/);
});

test('contact blob grows and weakens with height, then holds its floor',()=>{
  const grounded=contactBlob({height:0,radius:.5,opacity:.4,lift:.5,floor:.2});
  assert.deepEqual(grounded,{radius:.5,opacity:.4});
  const lifted=contactBlob({height:.25,radius:.5,opacity:.4,lift:.5,floor:.2});
  assert.ok(lifted.radius>grounded.radius&&lifted.radius<.61);
  assert.ok(lifted.opacity<grounded.opacity&&lifted.opacity>.2);
  const far=contactBlob({height:4,radius:.5,opacity:.4,lift:.5,floor:.2});
  assert.ok(Math.abs(far.opacity-.08)<1e-12);
  assert.ok(Math.abs(far.radius-.675)<1e-12);
});

test('shadow tint stays inside the two colours and validates input',()=>{
  assert.equal(tintShadow('#000000','#ffffff',0),'#000000');
  assert.equal(tintShadow('#000000','#ffffff',1),'#ffffff');
  assert.equal(tintShadow('#000000','#ffffff',.5),'#808080');
  assert.throws(()=>tintShadow('#000','#fff',.5),/hex/);
  assert.throws(()=>tintShadow('#000000','#ffffff',1.2),/mix/);
});
