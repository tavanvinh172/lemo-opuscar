import {seededRandom} from './layout.mjs';

const list=value=>Array.isArray(value)&&value.length>0&&value.every(item=>item!==null&&typeof item!=='undefined');
const colorList=value=>list(value)&&value.every(palette=>list(palette)&&palette.length>=2&&
  palette.every(color=>typeof color==='string'));

/**
 * Gives every placement of a scatter its own shape, palette, density and lean, so a set stops reading as one repeated plant.
 * Slots are dealt from a seeded shuffle, so each slot gets the same number of placements within one.
 */
export function scatterVariety(placements,{seed=1,shapes,palettes,densities,lean=0}={}){
  if(!Array.isArray(placements))throw new Error('Scatter variety expects an array of placements');
  if(!Number.isFinite(lean)||lean<0||lean>.6)throw new Error('Scatter variety expects a lean between 0 and 0.6');
  for(const [name,value,ok] of [['shapes',shapes,list],['palettes',palettes,colorList],['densities',densities,list]]){
    if(value!==undefined&&!ok(value))throw new Error(`Scatter variety expects a non-empty ${name} list`);
  }
  if(densities&&densities.some(value=>!Number.isFinite(value)||value<0||value>4)){
    throw new Error('Scatter variety expects densities between 0 and 4');
  }
  const slots=Math.max(shapes?.length??0,palettes?.length??0,densities?.length??0,1);
  const random=seededRandom(seed*7919+13);
  const dealt=[];
  while(dealt.length<placements.length){
    const block=Array.from({length:slots},(_,i)=>i);
    for(let i=block.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [block[i],block[j]]=[block[j],block[i]];
    }
    dealt.push(...block);
  }
  return placements.map((placement,i)=>{
    const slot=dealt[i];
    const tilt=lean*(random()*2-1),roll=lean*(random()*2-1);
    const rotation=placement.rotation??[0,0,0];
    return {
      ...placement,
      slot,
      ...(shapes?{shape:shapes[slot%shapes.length]}:{}),
      ...(palettes?{palette:palettes[slot%palettes.length]}:{}),
      ...(densities?{density:densities[slot%densities.length]}:{}),
      rotation:[rotation[0]+tilt,rotation[1],rotation[2]+roll],
    };
  });
}

/** Per-leaf colour multipliers for one foliage tuft: a value jitter plus a small warm or cool shift. */
export function leafTints(count,seed=0,amount=0){
  if(!Number.isInteger(count)||count<0)throw new Error('Leaf tints expect a non-negative count');
  if(!Number.isFinite(amount)||amount<0||amount>.5)throw new Error('Leaf tints expect an amount between 0 and 0.5');
  const random=seededRandom(seed*104729+7);
  return Array.from({length:count},()=>{
    const value=1+amount*(random()*2-1);
    const warm=amount*.35*(random()*2-1);
    return [value*(1+warm),value,value*(1-warm)];
  });
}

/** A display-space colour multiplier for one rock, trunk or coral, so repeated props stop sharing one value. */
export function objectTint(seed=0,amount=0){
  if(!Number.isFinite(amount)||amount<0||amount>.5)throw new Error('Object tint expects an amount between 0 and 0.5');
  const random=seededRandom(seed*9973+17);
  const value=1+amount*(random()*2-1);
  const warm=amount*.35*(random()*2-1);
  const channel=value=>Math.round(255*Math.min(1,Math.max(0,value))).toString(16).padStart(2,'0');
  return '#'+channel(value*(1+warm))+channel(value)+channel(value*(1-warm));
}
