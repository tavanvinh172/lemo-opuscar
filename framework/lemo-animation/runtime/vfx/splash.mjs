import {TAU,mix,smooth} from '../mesh.mjs';
import {seededUnit} from './water.mjs';

function positive(value,name){
  if(!Number.isFinite(value)||value<=0)throw new Error(`${name} must be a positive number`);
  return value;
}

function count(value,name,min){
  if(!Number.isInteger(value)||value<min)throw new Error(`${name} must be an integer >= ${min}`);
  return value;
}

// Crown splash timeline. u = age / duration; the wall rises fast, peaks around a third of the
// lifetime, then collapses while the rim breaks into spikes and the sheet fades.
export function splashState(age,{duration=1.1,height=.22,radius=.16,spread=.34,lobes=9,seed=11}={}){
  if(!Number.isFinite(age)||age<0)throw new Error('Splash age must be a finite number >= 0');
  positive(duration,'Splash duration');
  positive(height,'Splash height');
  positive(radius,'Splash radius');
  if(!Number.isFinite(spread)||spread<0)throw new Error('Splash spread must be a finite number >= 0');
  count(lobes,'Splash lobes',3);
  if(age>duration)return null;
  const u=age/duration;
  return {
    u,
    rise:Math.sin(Math.PI*Math.pow(u,.62)),
    radius:radius*(1+spread*(1-Math.exp(-3.2*u))),
    flare:.28+.5*u,
    lobe:smooth(.08,.5,u),
    curl:.16*smooth(.25,.9,u),
    opacity:1-smooth(.62,1,u),
  };
}

// One point of the crown wall. v runs from the water line (0) to the rim (1).
export function crownPoint(state,{v,angle,lobes=9,seed=11,height=.22}={}){
  if(!Number.isFinite(v)||v<0||v>1)throw new Error('Crown v must be within [0,1]');
  const sector=((angle%TAU)+TAU)%TAU/TAU*lobes;
  const index=Math.floor(sector),fraction=sector-index;
  // Spike peaks mid-sector; the seeded jitter blends across the sector edge so the wall has no seam.
  const weight=fraction*fraction*(3-2*fraction);
  const jitter=mix(seededUnit(seed,index,5),seededUnit(seed,(index+1)%lobes,5),weight);
  const spike=Math.pow(.5-.5*Math.cos(TAU*fraction),1.6);
  const rim=state.rise*(1-state.lobe*.9*(1-spike));
  const y=height*rim*Math.pow(v,.8);
  const r=state.radius*(1+state.flare*Math.pow(v,1.4))*(1+.12*jitter*state.lobe*v)-state.curl*height*v*v*v;
  return [Math.cos(angle)*r,y,Math.sin(angle)*r];
}

// Closed ring grid for the crown wall: {positions, indices, rim} with rim = 0 at the water line.
export function crownSurface(state,{segments=72,rows=12,lobes=9,seed=11,height=.22}={}){
  count(segments,'Crown segments',8);
  count(rows,'Crown rows',2);
  const positions=[],rim=[],indices=[];
  for(let row=0;row<=rows;row++){
    const v=row/rows;
    for(let segment=0;segment<segments;segment++){
      const point=crownPoint(state,{v,angle:segment/segments*TAU,lobes,seed,height});
      positions.push(point[0],point[1],point[2]);
      rim.push(v);
    }
  }
  for(let row=0;row<rows;row++){
    for(let segment=0;segment<segments;segment++){
      const a=row*segments+segment,b=row*segments+(segment+1)%segments;
      const c=a+segments,d=b+segments;
      indices.push(a,b,d,a,d,c);
    }
  }
  return {positions,indices,rim};
}
