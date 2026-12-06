import {Vector3} from 'three';

export const vector = (coords) => new Vector3(...coords);

// Landmarks on separate, asymmetric limbs, measured in millimeters on the source mesh.
// Model space: +X forwards, +Y up, +Z toward the near side of the main camera.
const legPoints = [
  [[11,6,12],[12,5,19],[8,13,32],[5,4,49],[7,1,58]],
  [[2,5,12],[1,5,18],[-6,15,32],[-15,6,48],[-15,1,60]],
  [[-9,5,12],[-12,8,19],[-22,15,30],[-32,6,49],[-34,1,57]],
  [[-19,6,12],[-24,8,20],[-39,12,29],[-46,6,43],[-50,1,51]],
  [[10,5,-12],[11,7,-17],[9,11,-30],[28,2,-45],[31,1,-52]],
  [[2,6,-12],[1,6,-18],[-2,13,-31],[7,2,-51],[8,1,-60]],
  [[-7,5,-12],[-11,5,-20],[-16,13,-30],[-12,2,-53],[-13,1,-59]],
  [[-18,5,-12],[-23,8,-20],[-44,9,-33],[-42,2,-42],[-42,1,-47]],
];
const clawPoints = [
  [[22,8,9],[30,8,19],[43,8,29],[57,9,25],[71,11,10]],
  [[21,9,-10],[24,10,-23],[33,10,-29],[54,10,-28],[68,10,-18]],
];
const tailPoints = [[-53,9,3],[-64,15,0],[-69,29,-1],[-62,43,3],[-48,49,5],[-33,48,7],[-25,28,5]];
let nextBone = 1;
function chain(label, points) {
  return {label, points:points.map(vector), bones:points.slice(1).map(() => nextBone++)};
}
export const legs = legPoints.map((points,i) => ({...chain(`leg-${i+1}`, points), side:i<4 ? 1 : -1}));
export const claws = clawPoints.map((points,i) => ({...chain(`claw-${i+1}`, points), side:i===0 ? 1 : -1}));
export const tail = chain('tail', tailPoints);
export const boneCount = nextBone;

const segment = (chain, i) => {
  const start = chain.points[i];
  const delta = chain.points[i+1].clone().sub(start);
  return {chain, i, start, delta, length2:delta.lengthSq()};
};
const legSegments = legs.flatMap(leg => leg.bones.map((_,i) => segment(leg,i)));
const tailSegments = tail.bones.map((_,i) => segment(tail,i));
const clawSegments = claws.flatMap(claw => claw.bones.slice(0,3).map((_,i) => segment(claw,i)));
const confidence = (value) => Math.max(0,Math.min(1,value));
const smooth = (value) => {const t=confidence(value); return t*t*(3-2*t);};

function nearest(p, candidates) {
  let best, error = Infinity;
  for (const s of candidates) {
    const t = confidence(((p.x-s.start.x)*s.delta.x+(p.y-s.start.y)*s.delta.y+(p.z-s.start.z)*s.delta.z)/s.length2);
    const dx = p.x - (s.start.x+s.delta.x*t);
    const dy = p.y - (s.start.y+s.delta.y*t);
    const dz = p.z - (s.start.z+s.delta.z*t);
    const squared = dx*dx+dy*dy+dz*dz;
    if (squared < error) {best=s; error=squared;}
  }
  return best;
}

// Signed distance to a plane through the anatomical joint, oriented along the chain.
function jointDistance(p, chain, joint) {
  const a = chain.points[joint-1];
  const b = chain.points[joint];
  const c = chain.points[joint+1];
  const dx=c.x-a.x, dy=c.y-a.y, dz=c.z-a.z;
  return ((p.x-b.x)*dx+(p.y-b.y)*dy+(p.z-b.z)*dz)/Math.hypot(dx,dy,dz);
}

function plateWeights(p, {chain,i}, transition) {
  const id=chain.bones[i];
  if (i>0) {
    const d=jointDistance(p,chain,i);
    if (d<transition) return [id,chain.bones[i-1],smooth(.5+d/(2*transition))];
  }
  if (i<chain.bones.length-1) {
    const d=jointDistance(p,chain,i+1);
    if (d>-transition) return [id,chain.bones[i+1],smooth(.5-d/(2*transition))];
  }
  return [id,0,1];
}

export function weightsAt(p) {
  if (Math.abs(p.z)<18 && (p.x < -52 || (p.x < -21 && p.y>22))) {
    const s=nearest(p,tailSegments);
    if (s.i===0 && p.x>-56) return [s.chain.bones[0],0,smooth((-p.x-52)/4)];
    return plateWeights(p,s,1.8);
  }
  if (p.x>28 && (p.x>34 || p.z>13 || (p.z< -10 && p.z> -37))) {
    const claw=claws[p.z>=0 ? 0 : p.x>70 ? 0 : 1];
    const end=claw.points[3];
    const digit = smooth((p.x-end.x+2)/4) * smooth((p.y - (end.y-.075*(p.x-end.x)) + 1)/2);
    if (digit > 0) return [claw.bones[3],claw.bones[2],digit];
    const segment=nearest(p,clawSegments.filter(s=>s.chain===claw));
    if (segment.i===2) return [claw.bones[2],claw.bones[1],smooth((p.x-claw.points[2].x+2.5)/5)];
    if (segment.i===1) return plateWeights(p,segment,2.2);
    return [claw.bones[0],0,smooth((p.x-27)/4)];
  }
  if (Math.abs(p.z)>12) {
    const s=nearest(p,legSegments);
    if (s.i===0 && Math.abs(p.z)<18.5) return [s.chain.bones[0],0,smooth((Math.abs(p.z)-12)/6.5)];
    const w=plateWeights(p,s,2.25);
    const boundary=smooth((Math.abs(p.z)-12)/5);
    if (boundary < 1) return [w[0],0,w[2]*boundary];
    return w;
  }
  return [0,0,1];
}
