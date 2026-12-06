import {Color} from 'three';
import {closedSweep,mix,profileTable,smooth} from '../../mesh.mjs';
import {sdCapsule,sdEllipsoid,sdRoundCone,sdfSurface,smin} from '../../sdf.mjs';
import {headSpec} from './model.mjs';

export const kingfisherLooks=Object.freeze({
  A:Object.freeze({label:'Mực ngọc',crown:'#0d5361',back:'#279eaa',edge:'#66beb9',dark:'#19444d',
    chest:'#d9733d',rust:'#98422f',cream:'#f7e5ba',bill:'#303d43',belly:1.05,skull:.97,wing:.96,grain:.32}),
  B:Object.freeze({label:'Lam sông',crown:'#124a72',back:'#2bb6c7',edge:'#80d7d8',dark:'#193751',
    chest:'#e28c46',rust:'#a74633',cream:'#f7e7c8',bill:'#2d3d4a',belly:.98,skull:1.02,wing:1,grain:.78}),
  C:Object.freeze({label:'Cobalt gốm',crown:'#23498b',back:'#4098e2',edge:'#80d1f0',dark:'#243256',
    chest:'#e88c4f',rust:'#a1523a',cream:'#fbebd1',bill:'#263346',belly:.91,skull:1.055,wing:1.065,grain:.49}),
});

const form=profileTable([
  [-.695,.081,-.006,.044],[-.58,.132,-.070,.112],[-.41,.209,-.166,.181],
  [-.18,.258,-.252,.245],[.02,.287,-.327,.261],[.21,.291,-.300,.250],
  [.37,.263,-.230,.210],[.49,.178,-.124,.144],[.56,.121,-.054,.079],
]);

export function artColors(look){
  return Object.fromEntries(['crown','back','edge','dark','chest','rust','cream','bill'].map(key=>[key,new Color(look[key])]));
}

export function artBody(look){
  const colors=artColors(look);
  function tint(x,angle){
    const dorsal=Math.cos(angle);
    const breast=smooth(-.32,.26,x);
    const plumage=.50+.50*Math.sin(x*45+Math.cos(angle*12)*1.4);
    const down=colors.rust.clone().lerp(colors.chest,.55+.31*breast+.09*plumage*look.grain);
    const saddle=colors.dark.clone().lerp(colors.back,smooth(-.18,.93,dorsal)*.84);
    const boundary=mix(-.18,.49,breast)+.024*Math.cos(x*42);
    const coat=down.lerp(saddle,smooth(boundary-.105,boundary+.086,dorsal));
    return coat.lerp(colors.edge,.23*look.grain*smooth(.76,1,dorsal)*plumage);
  }
  return closedSweep(66,44,(u,angle)=>{
    const x=mix(-.695,.56,u);
    const [top,bottom,span]=form(x),belly=bottom*look.belly;
    return [[x,(top+belly)/2+Math.cos(angle)*(top-belly)/2,Math.sin(angle)*span],tint(x,angle)];
  },end=>{
    const x=end?.56:-.695;
    const [top,bottom]=form(x);
    return [[x,(top+bottom*look.belly)/2,0],tint(x,0)];
  });
}

export function artHead(look){
  const {neckStart,neckEnd,beakTip}=headSpec;
  const colors=artColors(look);
  const shape=([x,y,z])=>{
    const p=[x,y,z];
    const skull=sdEllipsoid(p,[-.034,.009,0],[.221*look.skull,.174*look.skull,.170]);
    const neck=sdCapsule(p,neckEnd,neckStart,.144);
    const bill=sdRoundCone([x,y,z*1.23],[.123,-.017,0],beakTip,.056,.0085);
    return smin(smin(skull,neck,.078),bill,.032);
  };
  const tint=([x,y,z])=>{
    const grain=Math.cos(x*148+Math.sin(z*41)*1.77)*Math.sin(z*116+y*79);
    const crown=colors.crown.clone().lerp(colors.back,.27*smooth(.027,.18,y)+.26*look.grain*smooth(.35,1,grain)*smooth(.025,.14,y));
    const cheekStation=Math.hypot((x+.041)*1.7,(y+.045)*3.9);
    const cheek=(1-smooth(.13,.31,cheekStation))*smooth(.058,.135,Math.abs(z));
    crown.lerp(colors.chest,cheek*.99);
    const bib=smooth(-.048,-.103,y)*smooth(-.223,-.098,x)*smooth(.142,.075,x);
    const neckPatch=smooth(.095,.039,Math.hypot((x+.171)*.82,(y+.037)*1.30))*smooth(.073,.140,Math.abs(z));
    crown.lerp(colors.cream,Math.max(bib,neckPatch)*.98);
    const jaw=.37*smooth(-.030,-.058,y+(x-.11)*.05);
    const bill=colors.bill.clone().lerp(colors.rust,jaw).lerp(colors.cream,.15*smooth(-.032,-.003,y+(x-.11)*.05));
    return crown.lerp(bill,smooth(.128,.215,x));
  };
  const geometry=sdfSurface(shape,{bounds:[[-.49,-.28,-.224],[.72,.23,.224]],resolution:[144,62,52],color:tint});
  geometry.translate(-neckStart[0],-neckStart[1],-neckStart[2]);
  return geometry;
}
