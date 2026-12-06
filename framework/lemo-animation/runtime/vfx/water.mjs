const TAU=Math.PI*2;
const EPS=1e-9;

const finitePoint=value=>Array.isArray(value)&&value.length===3&&value.every(Number.isFinite);

export function seededUnit(seed,index,salt=0){
  let hash=(seed>>>0)^Math.imul((index|0)+0x9e3779b9,0x85ebca6b);
  hash=Math.imul(hash^(salt|0),0xc2b2ae35)>>>0;
  hash^=hash>>>15;hash=Math.imul(hash,0x27d4eb2d)>>>0;hash^=hash>>>13;
  return (hash>>>0)/4294967296;
}

export function jetPoints(from,to,{segments=28,lift=[.12,0,0],arc=1}={}){
  if(!finitePoint(from)||!finitePoint(to))throw new Error('Jet needs finite endpoints');
  if(!finitePoint(lift))throw new Error('Jet lift must be three finite numbers');
  if(!Number.isInteger(segments)||segments<2)throw new Error('Jet needs at least two segments');
  if(!Number.isFinite(arc))throw new Error('Jet arc must be finite');
  return Array.from({length:segments+1},(_,i)=>{
    const t=i/segments,rise=Math.sin(Math.PI*t)*arc;
    return from.map((value,axis)=>value+(to[axis]-value)*t+lift[axis]*rise);
  });
}

export function jetWidths(count,{root=.016,head=.052,power=.82}={}){
  if(!Number.isInteger(count)||count<2)throw new Error('Jet widths need at least two samples');
  if(!(root>0)||!(head>0)||!Number.isFinite(power)||power<=0)throw new Error('Jet widths must be positive');
  return Array.from({length:count},(_,i)=>root+(head-root)*Math.pow(i/(count-1),power));
}

const normalize=vector=>{
  const magnitude=Math.hypot(...vector);
  return magnitude<EPS?null:vector.map(value=>value/magnitude);
};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const subtract=(a,b)=>a.map((value,i)=>value-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const addScaled=(a,b,s)=>a.map((value,i)=>value+b[i]*s);

export function tubeMesh(points,widths,{radial=12}={}){
  if(!Array.isArray(points)||points.length<2||!points.every(finitePoint))throw new Error('Tube needs finite points');
  if(!Array.isArray(widths)||widths.length!==points.length||!widths.every(value=>Number.isFinite(value)&&value>0))
    throw new Error('Tube widths must match points and stay positive');
  if(!Number.isInteger(radial)||radial<3)throw new Error('Tube needs at least three radial steps');
  const tangents=points.map((point,index)=>{
    const before=points[Math.max(0,index-1)],after=points[Math.min(points.length-1,index+1)];
    return normalize(subtract(after,before))??[1,0,0];
  });
  let reference=[0,1,0];
  if(Math.abs(dot(tangents[0],reference))>.98)reference=[0,0,1];
  let normal=normalize(cross(tangents[0],reference))??[0,1,0];
  const positions=[],indices=[];
  for(let ring=0;ring<points.length;ring++){
    if(ring>0)normal=normalize(subtract(normal,tangents[ring].map(value=>value*dot(normal,tangents[ring]))))
      ??normalize(cross(tangents[ring],reference))??[0,1,0];
    const binormal=normalize(cross(tangents[ring],normal))??[1,0,0];
    for(let step=0;step<radial;step++){
      const angle=TAU*step/radial,radius=widths[ring];
      const offset=addScaled(normal.map(value=>value*Math.cos(angle)*radius),
        binormal,Math.sin(angle)*radius);
      positions.push(points[ring][0]+offset[0],points[ring][1]+offset[1],points[ring][2]+offset[2]);
    }
  }
  for(let ring=0;ring<points.length-1;ring++)for(let step=0;step<radial;step++){
    const next=(step+1)%radial;
    const a=ring*radial+step,b=ring*radial+next,c=(ring+1)*radial+step,d=(ring+1)*radial+next;
    indices.push(a,b,c,b,d,c);
  }
  return {positions,indices,rings:points.length,indicesPerSegment:radial*6};
}

export function dropletState({origin,index,age,seed=7,speed=1.6,spread=.9,gravity=6.4,size=.016,lifetime=1.1}={}){
  if(!finitePoint(origin))throw new Error('Droplet needs a finite origin');
  if(!Number.isFinite(age)||age<0||!Number.isFinite(lifetime)||lifetime<=0)
    throw new Error('Droplet age and lifetime must be finite');
  if(age>lifetime)return null;
  const angle=seededUnit(seed,index,1)*TAU;
  const radial=.35+seededUnit(seed,index,2)*spread;
  const rise=.6+seededUnit(seed,index,3)*.9;
  const velocity=[Math.cos(angle)*radial,rise,Math.sin(angle)*radial];
  const position=origin.map((value,axis)=>value+velocity[axis]*speed*age+
    (axis===1?-.5*gravity*age*age:0));
  const scale=size*(1-age/lifetime)*(.6+.8*seededUnit(seed,index,4));
  return {position,scale};
}

export function crownDroplets({origin,age,count=12,...options}={}){
  if(!Number.isInteger(count)||count<1)throw new Error('Crown needs at least one droplet');
  return Array.from({length:count},(_,index)=>dropletState({origin,index,age,...options}))
    .filter(Boolean);
}

export function rippleState(age,{delay=0,duration=3,speed=.28,startRadius=.055,fade=.26}={}){
  if(!Number.isFinite(age)||!Number.isFinite(delay))throw new Error('Ripple age and delay must be finite');
  if(!Number.isFinite(duration)||duration<=0||!Number.isFinite(speed)||speed<=0)
    throw new Error('Ripple duration and speed must be positive');
  const local=age-delay;
  if(local<0||local>duration)return null;
  return {radius:startRadius+local*speed,opacity:Math.max(0,.78-local*fade)};
}
