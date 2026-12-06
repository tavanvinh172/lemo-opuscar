const finite=(value,name)=>{if(!Number.isFinite(value))throw new Error(`${name} must be a finite number`);return value;};
const positive=(value,name)=>{finite(value,name);if(value<=0)throw new Error(`${name} must be a positive number`);return value;};
const unit=(value,name)=>{finite(value,name);if(value<0||value>1)throw new Error(`${name} must be within [0,1]`);return value;};
const smoothstep=(edge0,edge1,value)=>{const t=Math.min(1,Math.max(0,(value-edge0)/(edge1-edge0)));return t*t*(3-2*t);};

/** One or two depth bands: each adds haze from `start` metres, easing in over `range` metres, toward `color`. */
export function hazeBands(bands){
  if(!Array.isArray(bands)||bands.length<1||bands.length>2)throw new Error('Depth haze expects one or two bands');
  return bands.map((band,index)=>{
    const {start,range,strength,color='#ffffff'}=band??{};
    finite(start,`Haze band ${index+1} start`);
    positive(range,`Haze band ${index+1} range`);
    unit(strength,`Haze band ${index+1} strength`);
    if(typeof color!=='string'||color.length===0)throw new Error(`Haze band ${index+1} color must be a colour string`);
    return {start,range,strength,color};
  });
}

/** How much each band tints a point `depth` metres from the camera, in band order. */
export function hazeAmounts(depth,bands){
  if(!Number.isFinite(depth)||depth<0)throw new Error('Haze depth must be a finite number >= 0');
  return bands.map(band=>band.strength*smoothstep(band.start,band.start+band.range,depth));
}

/** Share of the surface colour that survives every band; 1 near the camera, lower in the far layers. */
export function hazeClarity(depth,bands){
  return hazeAmounts(depth,bands).reduce((clarity,amount)=>clarity*(1-amount),1);
}
