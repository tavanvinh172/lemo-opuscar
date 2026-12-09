import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Mesh,Vector3} from 'three';
import {sampleBodyRoute} from '../runtime/interaction/body-route.mjs';
import {bakeFrames,sampleBakedFrame,eventFrame,checkEventSync} from '../runtime/interaction/frame-cache.mjs';
import {contactMetrics} from '../runtime/qa/geometry.mjs';
import {shotVisibility} from '../runtime/qa/shot-visibility.mjs';

test('contact drift measures all world axes',()=>{
 const rows=[[0,0],[0,0,.2]].map((position,frame)=>({id:'foot',frame,position,gap:0,stance:true}));
 assert.equal(contactMetrics(rows).maxStanceDrift,.2);
});
test('body route refuses impossible links instead of shortening the tail',()=>{
 assert.throws(()=>sampleBodyRoute({pointAt:()=>new Vector3(),headDistance:1,length:1}),/bracket/);
 const body=sampleBodyRoute({pointAt:d=>new Vector3(d,0,0),headDistance:3,length:2,segments:32});
 assert(Math.abs(body.points[0].distanceTo(body.points.at(-1))-2)<1e-6);
});
test('route samples are independent when pointAt reuses a vector',()=>{
 const point=new Vector3();
 const body=sampleBodyRoute({pointAt:d=>point.set(d,0,0),headDistance:3,length:2,segments:32});
 assert(Math.abs(body.points[0].distanceTo(body.points.at(-1))-2)<1e-6);
 assert.throws(()=>sampleBodyRoute({
   pointAt:(d,i)=>point.set(d,i,0),headDistance:3,length:2,segments:32,
 }),/bracket/);
});
test('cached frames isolate callers and events reject missing references',()=>{
 let x;
 const cache=bakeFrames({frames:3,fps:10,reset:()=>{x=0;},step:dt=>{x+=dt;},snapshot:()=>({x})});
 const frame=sampleBakedFrame(cache,2);frame.x=99;
 assert.equal(sampleBakedFrame(cache,2).x,.2);
 assert.throws(()=>sampleBakedFrame(cache,3));
 assert.equal(eventFrame([{id:'hit',time:.25}],'hit',{fps:60}),15);
 assert.throws(()=>eventFrame([],'hit',{fps:60}));
});
test('synchronization validates observed onsets against each track offset',()=>{
 const events=[{id:'impact',time:.5}];
 const options={fps:24,required:['camera','foley'],offsets:{camera:-2},tolerance:1};
 const foley={event:'impact',track:'foley',frame:12};
 const camera={event:'impact',track:'camera',frame:10};
 assert.equal(checkEventSync(events,[camera,foley],options).passed,true);
 assert.equal(checkEventSync(events,[camera],options).rows[1].issue,'missing or invalid onset');
 assert.equal(checkEventSync(events,[camera,foley,foley],options).rows[1].issue,'duplicate');
 assert.equal(checkEventSync(events,[camera,{...foley,frame:14}],options).rows[1].issue,'timing');
});
test('shot QA distinguishes cropping, foreground occlusion and geometry behind a landmark',()=>{
 const occluder=new Mesh(new BoxGeometry(1,1,1));
 const view={position:[0,0,5],target:[0,0,0],fov:45};
 const result=shotVisibility(view,{width:540,height:960,occluders:[occluder],margin:24,
   landmarks:{behind:[0,0,-2],front:[0,0,1],offscreen:[4,0,0]}});
 assert.equal(result.behind.framed,true);
 assert.equal(result.behind.visible,false);
 assert.equal(result.front.visible,true);
 assert.equal(result.offscreen.framed,false);
});
