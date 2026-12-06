const EPS=1e-9;

const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const scale=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const length=a=>Math.hypot(a[0],a[1],a[2]);

function finite(value,label){
  if(!Array.isArray(value)||value.length!==3||!value.every(Number.isFinite))
    throw new Error('IK '+label+' must be three finite numbers');
  return value;
}

function unit(value,label){
  const magnitude=length(value);
  if(magnitude<EPS)throw new Error('IK '+label+' is degenerate');
  return scale(value,1/magnitude);
}

function bendAxis(direction,pole){
  const perpendicular=sub(pole,scale(direction,dot(pole,direction)));
  if(length(perpendicular)>1e-7)return unit(perpendicular,'pole');
  const fallback=Math.abs(direction[1])<.9?[0,1,0]:[1,0,0];
  return unit(cross(cross(direction,fallback),direction),'pole fallback');
}

export function twoBoneIK({root,target,upper,lower,pole=[0,0,1]}={}){
  finite(root,'root');finite(target,'target');finite(pole,'pole');
  if(!Number.isFinite(upper)||upper<=0||!Number.isFinite(lower)||lower<=0)
    throw new Error('IK bone lengths must be positive');
  const minReach=Math.abs(upper-lower),maxReach=upper+lower;
  const delta=sub(target,root),distance=length(delta);
  const direction=distance<EPS?[1,0,0]:scale(delta,1/distance);
  const reach=Math.min(maxReach,Math.max(minReach,distance));
  const end=add(root,scale(direction,reach));
  const along=(reach*reach+upper*upper-lower*lower)/(2*reach);
  const height=Math.sqrt(Math.max(0,upper*upper-along*along));
  const knee=add(add(root,scale(direction,along)),scale(bendAxis(direction,pole),height));
  return {root:[...root],knee,end,reach,clamped:Math.abs(reach-distance)>1e-12,
    upperAngle:Math.acos(Math.max(-1,Math.min(1,(upper*upper+reach*reach-lower*lower)/(2*upper*reach)))),
    lowerAngle:Math.acos(Math.max(-1,Math.min(1,(lower*lower+reach*reach-upper*upper)/(2*lower*reach))))};
}

export function curlChain({root,direction,lengths,curl=0,axis}={}){
  finite(root,'chain root');finite(direction,'chain direction');
  if(!Array.isArray(lengths)||!lengths.length||!lengths.every(value=>Number.isFinite(value)&&value>0))
    throw new Error('IK chain lengths must be positive');
  if(!Number.isFinite(curl))throw new Error('IK curl must be finite');
  let heading=unit(direction,'chain direction');
  const hinge=axis?unit(finite(axis,'chain axis'),'chain axis'):bendAxis(heading,[0,0,1]);
  const points=[[...root]],step=curl/lengths.length;
  let current=[...root];
  for(const segment of lengths){
    const c=Math.cos(step),s=Math.sin(step),k=dot(hinge,heading);
    heading=unit(add(add(scale(heading,c),scale(cross(hinge,heading),s)),scale(hinge,k*(1-c))),'chain heading');
    current=add(current,scale(heading,segment));
    points.push(current);
  }
  return {points,tip:[...current],heading};
}
