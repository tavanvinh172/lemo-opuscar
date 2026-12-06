import assert from 'node:assert/strict';
import test from 'node:test';
import {seededUnit,jetPoints,jetWidths,tubeMesh,dropletState,crownDroplets,rippleState} from '../runtime/vfx/water.mjs';

const distance=(a,b)=>Math.hypot(...a.map((value,i)=>value-b[i]));

test('jet path and width stay continuous and deterministic',()=>{
  const from=[0,0,0],to=[1,1,.4],points=jetPoints(from,to,{segments:16,lift:[.12,0,0]});
  assert.equal(points.length,17);
  assert.deepEqual(points[0],from);
  assert.ok(distance(points[16],to)<1e-12);
  assert.ok(points[8][0]>.5+.11);
  assert.deepEqual(points,jetPoints(from,to,{segments:16,lift:[.12,0,0]}));
  const widths=jetWidths(17);
  assert.equal(widths.length,17);
  assert.ok(widths.every((value,index)=>value>0&&(index===0||value>=widths[index-1])));
  assert.throws(()=>jetPoints([0,0,0],[1,NaN,0]),/finite/);
  assert.throws(()=>jetWidths(1),/two samples/);
});

test('tapered tube keeps rings centred, closed and finite',()=>{
  const points=jetPoints([0,0,0],[1,.6,.2],{segments:12}),widths=jetWidths(13,{root:.02,head:.05});
  const mesh=tubeMesh(points,widths,{radial:10});
  assert.equal(mesh.positions.length,13*10*3);
  assert.equal(mesh.indices.length,12*10*6);
  assert.ok(mesh.positions.every(Number.isFinite));
  for(let ring=0;ring<13;ring++)for(let step=0;step<10;step++){
    const offset=ring*10*3+step*3;
    const point=[mesh.positions[offset],mesh.positions[offset+1],mesh.positions[offset+2]];
    assert.ok(Math.abs(distance(point,points[ring])-widths[ring])<1e-12);
  }
  for(let ring=0;ring<12;ring++)assert.ok(distance(points[ring],points[ring+1])<.15);
  assert.throws(()=>tubeMesh(points,widths.slice(0,4)),/match/);
  assert.throws(()=>tubeMesh(points,widths,{radial:2}),/three radial/);
  const straight=tubeMesh([[0,0,0],[0,1,0]],[.03,.03],{radial:8});
  assert.ok(straight.positions.every(Number.isFinite));
});

test('seeded droplets are repeatable, ballistic and bounded by lifetime',()=>{
  for(const [seed,index,salt] of [[7,0,0],[7,1,0],[91,5,2]]){
    const value=seededUnit(seed,index,salt);
    assert.ok(value>=0&&value<1);
    assert.equal(value,seededUnit(seed,index,salt));
  }
  assert.notEqual(seededUnit(7,0),seededUnit(7,1));
  assert.notEqual(seededUnit(7,0),seededUnit(8,0));
  const start=dropletState({origin:[0,2,0],index:3,age:0});
  assert.deepEqual(start.position,[0,2,0]);
  assert.ok(start.scale>0);
  const later=dropletState({origin:[0,2,0],index:3,age:1});
  assert.ok(later.position[1]<start.position[1]);
  assert.ok(later.scale<start.scale);
  assert.equal(dropletState({origin:[0,2,0],index:3,age:2}),null);
  assert.deepEqual(dropletState({origin:[0,2,0],index:3,age:.2}),dropletState({origin:[0,2,0],index:3,age:.2}));
  const crown=crownDroplets({origin:[1,1,1],age:.3,count:14,seed:31});
  assert.equal(crown.length,14);
  assert.ok(crown.every(drop=>drop.position.every(Number.isFinite)&&drop.scale>0));
  assert.deepEqual(crown,crownDroplets({origin:[1,1,1],age:.3,count:14,seed:31}));
  assert.throws(()=>dropletState({origin:[0,0],index:0,age:0}),/finite/);
});

test('ripples expand and fade only after their delay',()=>{
  assert.equal(rippleState(0,{delay:.2}),null);
  const first=rippleState(.3,{delay:.2}),later=rippleState(1.2,{delay:.2});
  assert.ok(later.radius>first.radius);
  assert.ok(later.opacity<first.opacity);
  assert.equal(rippleState(4,{delay:0,duration:3}),null);
  assert.deepEqual(first,rippleState(.3,{delay:.2}));
});
