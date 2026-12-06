const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));

export function contactFalloff(distance,{inner=.18}={}){
  if(!Number.isFinite(distance)||distance<0)throw new Error('Contact distance must be a non-negative number');
  if(!Number.isFinite(inner)||inner<0||inner>=1)throw new Error('Contact inner radius must be in [0,1)');
  const t=clamp((distance-inner)/(1-inner));
  return 1-t*t*(3-2*t);
}

export function contactBlob({height=0,radius=.4,opacity=.3,lift=.5,floor=.18}={}){
  if(!Number.isFinite(height)||height<0)throw new Error('Contact height must be non-negative');
  if(!Number.isFinite(radius)||radius<=0)throw new Error('Contact radius must be positive');
  if(!Number.isFinite(opacity)||opacity<0||opacity>1)throw new Error('Contact opacity must be in [0,1]');
  if(!Number.isFinite(lift)||lift<=0)throw new Error('Contact lift must be positive');
  const fade=clamp(height/lift);
  return {radius:radius*(1+.35*fade),opacity:opacity*(1-(1-floor)*fade)};
}

function parseHex(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex))throw new Error('Expected a six-digit hex color: '+hex);
  return [1,3,5].map(index=>parseInt(hex.slice(index,index+2),16));
}
const toHex=channels=>'#'+channels.map(value=>Math.round(clamp(value,0,255)).toString(16).padStart(2,'0')).join('');

export function tintShadow(base='#183f3a',albedo='#9aab7c',mix=.12){
  if(!Number.isFinite(mix)||mix<0||mix>1)throw new Error('Shadow mix must be in [0,1]');
  const from=parseHex(base),to=parseHex(albedo);
  return toHex(from.map((value,index)=>value+(to[index]-value)*mix));
}
