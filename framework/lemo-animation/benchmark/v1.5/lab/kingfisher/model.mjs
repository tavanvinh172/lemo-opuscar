import {Color,Float32BufferAttribute,SphereGeometry} from 'three';
import {closedSweep,mix,smooth} from '../../../../runtime/mesh.mjs';
import {sdCapsule,sdEllipsoid,sdRoundCone,sdfSurface,smin} from '../../../../runtime/sdf.mjs';

// Kingfisher head, original VT proportions: large skull, dagger beak about as long as the head,
// short thick neck. Local axes: +x forward, +y up, +z toward the bird's left.
const skullRadii=[.20,.175,.165];
const beakBase=[.10,-.012,0],beakTip=[.60,-.040,0],beakR1=.062,beakR2=.010;
const neckStart=[-.285,-.105,0],neckEnd=[-.08,-.02,0],neckRadius=.135;
const bounds=[[-.62,-.32,-.22],[.68,.24,.22]];

const crown=new Color('#1d6f86'),cheek=new Color('#e07a34'),throat=new Color('#f4ead4');
const beakDark=new Color('#2b3033'),beakLower=new Color('#d9682c');

export function headPigment([x,y]){
  const color=cheek.clone().lerp(crown,smooth(-.03,.05,y)).lerp(throat,smooth(-.10,-.18,y));
  const beakness=smooth(.11,.17,x);
  const lower=smooth(-.012,-.045,y+(x-.10)*.056);
  return color.lerp(beakDark.clone().lerp(beakLower,lower*.85),beakness);
}

export function headDensity(p){
  const skull=sdEllipsoid(p,[0,0,0],skullRadii);
  const beak=sdRoundCone(p,beakBase,beakTip,beakR1,beakR2);
  const neck=sdCapsule(p,neckEnd,neckStart,neckRadius);
  return smin(smin(skull,beak,.045),neck,.09);
}

export function headSdf(cell=.02){
  const resolution=[0,1,2].map(axis=>Math.max(2,Math.ceil((bounds[1][axis]-bounds[0][axis])/cell)));
  return sdfSurface(headDensity,{bounds,resolution,color:headPigment});
}

function paint(geometry){
  const position=geometry.attributes.position,colors=[];
  for(let i=0;i<position.count;i++){
    const tint=headPigment([position.getX(i),position.getY(i),position.getZ(i)]);
    colors.push(tint.r,tint.g,tint.b);
  }
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  return geometry;
}

function sweep(rings,sides,spine){
  return closedSweep(rings,sides,(u,angle)=>{
    const {x,y,radius}=spine(u);
    return [[x,y+Math.cos(angle)*radius,Math.sin(angle)*radius],headPigment([x,y+Math.cos(angle)*radius])];
  },end=>{
    const {x,y}=spine(end);
    return [[x,y,0],headPigment([x,y])];
  });
}

export function headParts(){
  const skull=paint(new SphereGeometry(1,40,28).scale(skullRadii[0],skullRadii[1],skullRadii[2]));
  const beak=sweep(26,20,u=>({x:mix(beakBase[0],beakTip[0],u),y:mix(beakBase[1],beakTip[1],u),
    radius:mix(beakR1,beakR2,u)}));
  const neck=sweep(18,24,u=>({x:mix(neckStart[0],neckEnd[0],u),y:mix(neckStart[1],neckEnd[1],u),
    radius:neckRadius}));
  // Rounded ends the SDF gets for free from its capsule and round cone.
  const beakTipCap=paint(new SphereGeometry(beakR2,16,12).translate(beakTip[0],beakTip[1],beakTip[2]));
  const neckCap=paint(new SphereGeometry(neckRadius,28,20).translate(neckStart[0],neckStart[1],neckStart[2]));
  return {skull,beak,neck,beakTipCap,neckCap};
}

export const headSpec={bounds,skullRadii,beakBase,beakTip,beakR1,beakR2,neckStart,neckEnd,neckRadius};
