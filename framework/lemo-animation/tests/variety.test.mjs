import test from 'node:test';
import assert from 'node:assert/strict';
import {habitatScatter,patchField} from '../runtime/environments/production/layout.mjs';
import {leafTints,objectTint,scatterVariety} from '../runtime/environments/production/variety.mjs';

const film={seed:37,density:1.08,quantity:14,bounds:[-5.6,5.6,-5.9,-1.5],heightAt:()=>0,focus:[.18,0],clearance:1.12};
const wide={seed:5,density:1,quantity:400,bounds:[-8,8,-8,8],heightAt:()=>0,focus:[99,99],clearance:.01};
const checksum=items=>items.reduce((total,item)=>total+item.position[0]*3.1+item.position[2]*7.7+
  item.scale*11.3+item.rotation[1]*5.9,0);
const sorted=(items,pick)=>items.map(pick).sort((a,b)=>a-b);
const quantile=(items,pick,f)=>sorted(items,pick)[Math.min(items.length-1,Math.floor(items.length*f))];
const mean=values=>values.reduce((total,value)=>total+value,0)/values.length;
const nearest=items=>items.map((item,i)=>Math.min(...items.filter((_,j)=>j!==i)
  .map(other=>Math.hypot(item.position[0]-other.position[0],item.position[2]-other.position[2]))));

test('the locked scatter of film 003 is unchanged',()=>{
  const placements=habitatScatter(film);
  assert.equal(placements.length,15);
  assert.equal(checksum(placements).toFixed(6),'-9.799908');
  assert.deepEqual(habitatScatter(film),placements);
  assert.deepEqual(habitatScatter({...film,clump:0,sizeSkew:0}),placements);
});

test('size skew keeps the range and moves the mass to small plants',()=>{
  const base=habitatScatter(wide),skewed=habitatScatter({...wide,sizeSkew:.6});
  assert.equal(skewed.length,base.length);
  assert.ok(Math.min(...skewed.map(item=>item.scale))>=.54-1e-9);
  assert.ok(Math.max(...skewed.map(item=>item.scale))<=1.49+1e-9);
  assert.ok(quantile(skewed,item=>item.scale,.5)<quantile(base,item=>item.scale,.5)-.15);
  assert.ok(mean(skewed.map(item=>item.scale))<mean(base.map(item=>item.scale)));
  assert.deepEqual(habitatScatter({...wide,sizeSkew:.6}),skewed);
});

test('clumping keeps the count and packs the same plants into fewer cells',()=>{
  const base=habitatScatter(wide),clumped=habitatScatter({...wide,clump:.55});
  const cells=items=>new Set(items.map(item=>Math.floor(item.position[0])+':'+Math.floor(item.position[2]))).size;
  const median=items=>quantile(nearest(items),value=>value,.5);
  assert.equal(clumped.length,base.length);
  assert.ok(cells(clumped)<cells(base));
  assert.ok(median(clumped)<median(base));
  assert.deepEqual(habitatScatter({...wide,clump:.55}),clumped);
});

test('scatter rejects values outside its domains',()=>{
  assert.throws(()=>habitatScatter({...film,clump:-.1}),/Invalid habitat scatter/);
  assert.throws(()=>habitatScatter({...film,clump:1.1}),/Invalid habitat scatter/);
  assert.throws(()=>habitatScatter({...film,sizeSkew:NaN}),/Invalid habitat scatter/);
  assert.throws(()=>habitatScatter({...film,sizeSkew:2}),/Invalid habitat scatter/);
});

test('the patch field is smooth, bounded and repeatable',()=>{
  const field=patchField(3);
  assert.deepEqual(patchField(3)(1.7,-2.3),field(1.7,-2.3));
  for(let x=-6;x<=6;x+=.5)for(let z=-6;z<=6;z+=.5){
    const value=field(x,z);
    assert.ok(value>=0&&value<=1);
  }
  assert.ok(Math.abs(field(1.7,-2.3)-field(1.72,-2.28))<.05);
});

test('variety deals balanced slots without touching the placements it receives',()=>{
  const placements=habitatScatter(film);
  const frozen=structuredClone(placements);
  const spec={seed:37,shapes:['strap','blade','broad'],palettes:[['#1','#2'],['#3','#4'],['#5','#6']],
    densities:[.6,.8,1],lean:.2};
  const varied=scatterVariety(placements,spec);
  assert.deepEqual(placements,frozen);
  assert.equal(varied.length,placements.length);
  const counts=[0,1,2].map(slot=>varied.filter(item=>item.slot===slot).length);
  assert.deepEqual(counts,[5,5,5]);
  for(const item of varied){
    assert.equal(item.shape,spec.shapes[item.slot]);
    assert.deepEqual(item.palette,spec.palettes[item.slot]);
    assert.equal(item.density,spec.densities[item.slot]);
    assert.ok(Math.abs(item.rotation[0])<=.2&&Math.abs(item.rotation[2])<=.2);
    assert.equal(item.rotation[1],placements[varied.indexOf(item)].rotation[1]);
  }
  assert.deepEqual(scatterVariety(placements,spec),varied);
  assert.notDeepEqual(scatterVariety(placements,{...spec,seed:38}).map(item=>item.slot),
    varied.map(item=>item.slot));
});

test('variety validates its lists and its lean',()=>{
  const placements=habitatScatter(film);
  assert.throws(()=>scatterVariety('nope'),/array of placements/);
  assert.throws(()=>scatterVariety(placements,{shapes:[]}),/non-empty shapes list/);
  assert.throws(()=>scatterVariety(placements,{palettes:[[]]}),/non-empty palettes list/);
  assert.throws(()=>scatterVariety(placements,{densities:[.5,9]}),/densities between 0 and 4/);
  assert.throws(()=>scatterVariety(placements,{lean:.9}),/lean between 0 and 0.6/);
  assert.deepEqual(scatterVariety(placements,{lean:0}).map(item=>item.rotation[0]),placements.map(item=>item.rotation[0]));
});

test('leaf tints stay inside the requested amount and repeat',()=>{
  const tints=leafTints(24,5,.16);
  assert.equal(tints.length,24);
  for(const [red,green,blue] of tints){
    assert.ok(green>=.84-1e-9&&green<=1.16+1e-9);
    assert.ok(red>=.84*(1-.056)-1e-9&&red<=1.16*(1+.056)+1e-9);
    assert.ok(Math.abs(red-blue)<=.16*.35*2*1.16);
  }
  assert.deepEqual(leafTints(24,5,.16),tints);
  assert.deepEqual(leafTints(24,6,.16).map(tint=>tint[1]),leafTints(24,6,.16).map(tint=>tint[1]));
  assert.notDeepEqual(leafTints(24,6,.16),tints);
  assert.throws(()=>leafTints(3,1,.9),/amount between 0 and 0.5/);
  assert.throws(()=>leafTints(-1,1,.1),/non-negative count/);
});

test('object tint is a display colour inside the requested amount',()=>{
  for(let seed=0;seed<40;seed++){
    const tint=objectTint(seed,.12);
    assert.match(tint,/^#[0-9a-f]{6}$/);
    const [red,green,blue]=[1,3,5].map(index=>parseInt(tint.slice(index,index+2),16));
    assert.ok(green>=Math.floor(255*.88)&&green<=255);
    assert.ok(Math.abs(red-blue)<=Math.ceil(255*.12*.35*2));
  }
  assert.equal(objectTint(5,.12),objectTint(5,.12));
  assert.notEqual(objectTint(5,.12),objectTint(6,.12));
  assert.throws(()=>objectTint(1,-.1),/amount between 0 and 0.5/);
});
