import assert from 'node:assert/strict';
import test from 'node:test';
import {sdSphere,sdEllipsoid,sdCapsule,sdRoundCone,smin,surfaceNets,sdfSurface} from '../runtime/sdf.mjs';

const sphere=p=>sdSphere(p,[0,0,0],.5);

test('signed distance primitives are zero on their surface and negative inside',()=>{
  assert.ok(Math.abs(sdSphere([.5,0,0],[0,0,0],.5))<1e-12);
  assert.ok(sdSphere([0,0,0],[0,0,0],.5)<0);
  assert.ok(Math.abs(sdEllipsoid([.2,0,0],[0,0,0],[.2,.1,.1]))<1e-9);
  assert.ok(sdEllipsoid([0,0,0],[0,0,0],[.2,.1,.1])<0);
  assert.ok(Math.abs(sdCapsule([.5,.3,0],[0,0,0],[1,0,0],.3))<1e-12);
  assert.ok(Math.abs(sdRoundCone([0,.06,0],[0,0,0],[.4,0,0],.06,.01))<1e-9);
  assert.ok(Math.abs(sdRoundCone([.41,0,0],[0,0,0],[.4,0,0],.06,.01))<1e-9);
  assert.ok(sdRoundCone([.2,0,0],[0,0,0],[.4,0,0],.06,.01)<0);
  let previous=sdRoundCone([-.3,.2,0],[0,0,0],[.4,0,0],.06,.01);
  for(let i=1;i<=200;i++){
    const value=sdRoundCone([-.3+i*.005,.2-i*.002,0],[0,0,0],[.4,0,0],.06,.01);
    assert.ok(Math.abs(value-previous)<.0054,'round cone stays 1-Lipschitz');
    previous=value;
  }
  assert.throws(()=>sdSphere([0,0,0],[0,0,0],0),/positive/);
  assert.throws(()=>sdCapsule([0,0],[0,0,0],[1,0,0],.3),/\[x,y,z\]/);
});

test('smooth minimum never exceeds the hard minimum and only blends inside k',()=>{
  assert.equal(smin(.2,.5,.1),.2);
  assert.equal(smin(.5,.2,.1),.2);
  assert.ok(smin(.2,.25,.1)<.2);
  assert.ok(Math.abs(smin(.2,.25,.1)-smin(.25,.2,.1))<1e-15);
  const blended=smin(.2,.25,.1);
  assert.ok(blended>=.2-.1*.25-1e-12);
  assert.throws(()=>smin(.2,.2,0),/positive/);
});

test('surface nets closes a sphere with outward triangles',()=>{
  const {positions,indices}=surfaceNets(sphere,{bounds:[[-.8,-.8,-.8],[.8,.8,.8]],resolution:[24,24,24]});
  assert.ok(indices.length>0&&indices.length%3===0);
  for(let i=0;i<positions.length;i+=3){
    const radius=Math.hypot(positions[i],positions[i+1],positions[i+2]);
    assert.ok(Math.abs(radius-.5)<.03,'vertex '+i/3+' radius '+radius);
  }
  for(let t=0;t<indices.length;t+=3){
    const [a,b,c]=[indices[t],indices[t+1],indices[t+2]];
    const A=positions.slice(a*3,a*3+3),B=positions.slice(b*3,b*3+3),C=positions.slice(c*3,c*3+3);
    const normal=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),
      (B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),
      (B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])];
    const centre=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3,(A[2]+B[2]+C[2])/3];
    assert.ok(normal[0]*centre[0]+normal[1]*centre[1]+normal[2]*centre[2]>0);
  }
  const edges=new Map();
  for(let t=0;t<indices.length;t+=3){
    for(const [p,q] of [[indices[t],indices[t+1]],[indices[t+1],indices[t+2]],[indices[t+2],indices[t]]]){
      const key=p<q?p+'-'+q:q+'-'+p;
      edges.set(key,(edges.get(key)??0)+1);
    }
  }
  assert.ok([...edges.values()].every(count=>count===2),'every edge is shared by exactly two triangles');
});

test('surface nets is deterministic and validates its input',()=>{
  const options={bounds:[[-.8,-.8,-.8],[.8,.8,.8]],resolution:[16,16,16]};
  const a=surfaceNets(sphere,options),b=surfaceNets(sphere,options);
  assert.deepEqual(a.positions,b.positions);
  assert.deepEqual(a.indices,b.indices);
  assert.throws(()=>surfaceNets(sphere,{bounds:[[0,0,0],[1,1,1]],resolution:[1,4,4]}),/integers/);
  assert.throws(()=>surfaceNets(sphere,{bounds:[[1,0,0],[0,1,1]],resolution:[4,4,4]}),/increasing/);
  assert.throws(()=>surfaceNets(()=>NaN,{bounds:[[0,0,0],[1,1,1]],resolution:[4,4,4]}),/finite/);
});

test('sdfSurface paints one colour per vertex',()=>{
  const geometry=sdfSurface(sphere,{bounds:[[-.8,-.8,-.8],[.8,.8,.8]],resolution:[12,12,12],
    color:p=>({r:p[0]+1,g:p[1]+1,b:p[2]+1})});
  assert.equal(geometry.attributes.color.count,geometry.attributes.position.count);
  assert.equal(geometry.index.count%3,0);
  assert.ok(geometry.attributes.color.array.every(Number.isFinite));
});
