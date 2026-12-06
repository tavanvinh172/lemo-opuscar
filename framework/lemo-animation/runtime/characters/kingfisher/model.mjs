import {Color} from 'three';
import {closedSweep,indexedSurface,mix,profileTable,smooth,TAU,tubeSweep} from '../../mesh.mjs';
import {sdCapsule,sdEllipsoid,sdRoundCone,sdfSurface,smin} from '../../sdf.mjs';
import {curlChain,twoBoneIK} from '../../interaction/ik.mjs';
import {rotatePoint} from '../../interaction/landmarks.mjs';

// Original VT kingfisher, proportions after Alcedo atthis: a dagger bill about a quarter of the
// bird's length, a short tail, very short legs, a plump body. Local axes: +x forward, +y up,
// +z toward the bird's left. The origin is the middle of the trunk.
export const headSpec={
  skullRadii:[.20,.175,.165],
  beakBase:[.10,-.012,0],beakTip:[.68,-.045,0],beakR1:.062,beakR2:.010,
  neckStart:[-.285,-.105,0],neckEnd:[-.08,-.02,0],neckRadius:.135,
  bounds:[[-.62,-.32,-.22],[.78,.24,.22]],
  cell:.008,
};
export const headAnchor=[.50,.20,0];
export const neckPivot=[headAnchor[0]+headSpec.neckStart[0],headAnchor[1]+headSpec.neckStart[1],0];
export const eyeLocal=[.062,.034,.148];
export const shoulder=[.27,.17,.215];
export const legSpec={
  hip:[.02,-.30,.115],upper:.15,lower:.14,pole:[-1,.15,0],
  toeLengths:[.052,.044,.036],toeAngles:[0,.42,-.42],stance:.115,
};
export const tailBase=[-.58,-.01,0];
export const tailLength=.40;

const torso=profileTable([
  [-.60,.055,-.055,.050],
  [-.56,.085,-.080,.075],
  [-.44,.190,-.170,.150],
  [-.24,.295,-.270,.240],
  [-.02,.350,-.335,.292],
  [.18,.345,-.330,.285],
  [.34,.285,-.265,.228],
  [.45,.200,-.185,.160],
  [.52,.090,-.085,.075],
]);
const torsoX=[-.60,.52];

const dorsal=new Color('#1b6f88'),flank=new Color('#2b8fa3'),ventral=new Color('#e07a34');
const crown=new Color('#1d6f86'),cheek=new Color('#e07a34'),throat=new Color('#f4ead4');
const beakDark=new Color('#2b3033'),beakLower=new Color('#d9682c');
const wingDark=new Color('#1a6a82'),wingMid=new Color('#2a8aa0'),wingPale=new Color('#69bccb');
const tailDark=new Color('#125a70'),tailPale=new Color('#3d98ab');
const legTint=new Color('#d8552b'),legShade=new Color('#a83c1f');

export function headPigment([x,y]){
  const color=crown.clone();
  // Rufous lores and ear coverts: from the bill base, under the eye, back across the cheek.
  color.lerp(cheek,smooth(.045,.012,y)*smooth(-.085,-.055,y)*smooth(-.085,-.03,x));
  // White chin and throat under the bill, and the pale crescent on the side of the neck.
  const crescent=smooth(.085,.045,Math.hypot((x+.135)/1.3,y+.04));
  color.lerp(throat,Math.max(smooth(-.060,-.085,y)*smooth(.22,.15,x),crescent*.85));
  const beakness=smooth(.11,.17,x);
  const lower=smooth(-.012,-.045,y+(x-.10)*.056);
  return color.lerp(beakDark.clone().lerp(beakLower,lower*.85),beakness);
}

function bodyPigment(x,angle){
  const c=Math.cos(angle);
  const breast=smooth(.08,.32,x);
  return dorsal.clone().lerp(flank,.55*smooth(.35,-.05,c))
    .lerp(ventral,smooth(mix(.02,.62,breast),mix(-.42,.10,breast),c));
}

export function torsoProfile(x){return torso(x);}
export function torsoHalfWidth(x,y){
  const [top,bottom,span]=torso(x);
  const t=Math.min(1,Math.abs(y-(top+bottom)/2)/((top-bottom)/2));
  return span*Math.sqrt(Math.max(0,1-t*t));
}

export function kingfisherBody(){
  return closedSweep(64,40,(u,angle)=>{
    const x=mix(torsoX[0],torsoX[1],u);
    const [top,bottom,span]=torso(x);
    const y=(top+bottom)/2+Math.cos(angle)*(top-bottom)/2;
    return [[x,y,Math.sin(angle)*span],bodyPigment(x,angle)];
  },end=>{
    const x=torsoX[end];
    const [top,bottom]=torso(x);
    return [[x,(top+bottom)/2,0],bodyPigment(x,0)];
  });
}

export function headDensity(p){
  const {skullRadii,beakBase,beakTip,beakR1,beakR2,neckStart,neckEnd,neckRadius}=headSpec;
  const skull=sdEllipsoid(p,[0,0,0],skullRadii);
  const beak=sdRoundCone(p,beakBase,beakTip,beakR1,beakR2);
  const neck=sdCapsule(p,neckEnd,neckStart,neckRadius);
  return smin(smin(skull,beak,.045),neck,.09);
}

/** Skull, bill and neck as one seamless block, built once and pivoting on the base of the neck. */
export function kingfisherHead(){
  const {bounds,cell,neckStart}=headSpec;
  const resolution=[0,1,2].map(axis=>Math.max(2,Math.ceil((bounds[1][axis]-bounds[0][axis])/cell)));
  const geometry=sdfSurface(headDensity,{bounds,resolution,color:headPigment});
  geometry.translate(-neckStart[0],-neckStart[1],-neckStart[2]);
  return geometry;
}

export function headPoint(local,pose){
  const [x,y,z]=local;
  const offset=[x-headSpec.neckStart[0],y-headSpec.neckStart[1],z-headSpec.neckStart[2]];
  const turned=rotatePoint(offset,[pose.headRoll??0,pose.headYaw??0,pose.headPitch??0],'YXZ');
  return [neckPivot[0]+turned[0],neckPivot[1]+turned[1],neckPivot[2]+turned[2]];
}

function foldedWing(u,v){
  const x=mix(.36,-.58,u);
  const [top,bottom]=torso(x);
  const mid=(top+bottom)/2,half=(top-bottom)/2;
  const width=Math.sin(Math.PI*u**.62)**.55;
  const y=mix(mid+half*.82*width,mid-half*.30*width,v);
  const z=torsoHalfWidth(x,y)+.014+.022*Math.sin(Math.PI*v)*width;
  return [x-shoulder[0],y-shoulder[1],z-shoulder[2]];
}

function spreadWing(u,v){
  const chord=mix(.62,.17,u**1.25);
  return [-chord*(v-.32),.02+.09*Math.sin(Math.PI*u)*(1-.6*v)-.05*v,1.38*u];
}

export function wingPoint(side,spread,u,v){
  const folded=foldedWing(u,v),open=spreadWing(u,v);
  const arc=Math.sin(Math.PI*spread);
  return [mix(folded[0],open[0],spread),mix(folded[1],open[1],spread)+.10*arc*u,
    side*(mix(folded[2],open[2],spread)+.22*arc*u)];
}

const WING_SPAN=22,WING_CHORD=9;
function wingTint(u,v){
  const feather=.5+.5*Math.cos(TAU*u*7);
  return wingDark.clone().lerp(wingMid,.30+.34*feather*smooth(.1,.9,v))
    .lerp(wingPale,.55*smooth(.82,1,v)*smooth(.15,.6,u));
}

export function wingGeometry(side){
  const vertices=[],indices=[],colors=[];
  for(let i=0;i<=WING_SPAN;i++){
    for(let j=0;j<=WING_CHORD;j++){
      vertices.push(...wingPoint(side,0,i/WING_SPAN,j/WING_CHORD));
      colors.push(...wingTint(i/WING_SPAN,j/WING_CHORD).toArray());
      const k=i*(WING_CHORD+1)+j;
      if(i<WING_SPAN&&j<WING_CHORD)indices.push(k,k+WING_CHORD+1,k+1,k+1,k+WING_CHORD+1,k+WING_CHORD+2);
    }
  }
  const geometry=indexedSurface(vertices,indices,colors);
  geometry.userData.side=side;
  return geometry;
}

export function wingDeform(geometry,spread){
  const side=geometry.userData.side,position=geometry.attributes.position;
  let index=0;
  for(let i=0;i<=WING_SPAN;i++){
    for(let j=0;j<=WING_CHORD;j++){
      const [x,y,z]=wingPoint(side,spread,i/WING_SPAN,j/WING_CHORD);
      position.setXYZ(index++,x,y,z);
    }
  }
  geometry.computeVertexNormals();
  position.needsUpdate=true;
}

export function tailGeometry(){
  // Built from the tip toward the base so the spine runs toward +x and the winding stays outward.
  return closedSweep(16,14,(u,angle)=>{
    const reach=1-u,halfWidth=mix(.075,.165,reach),halfHeight=mix(.050,.012,reach);
    const feather=Math.cos(Math.sin(angle)*Math.PI*3);
    return [[-tailLength*reach-.02*reach*feather,-.03*reach*reach+Math.cos(angle)*halfHeight,
      Math.sin(angle)*halfWidth],tailDark.clone().lerp(tailPale,.42*smooth(.55,1,reach)+.10*feather)];
  },end=>[[end?-0:-tailLength,end?0:-.03,0],tailDark]);
}

/** World point to the bird's own frame, so feet can stay planted while the body moves. */
export function toLocal(point,{position=[0,0,0],yaw=0,pitch=0}={}){
  const moved=[point[0]-position[0],point[1]-position[1],point[2]-position[2]];
  return rotatePoint(moved,[0,-yaw,-pitch],'ZYX');
}

/** The toes wrap around the perch, so they point across its axis; the axis is given in world space. */
export function gripDirection(axis,{yaw=0,pitch=0}={}){
  const local=rotatePoint(axis,[0,-yaw,-pitch],'ZYX');
  const flat=Math.hypot(local[0],local[2]);
  if(flat<1e-6)return [1,0,0];
  return [local[2]/flat,0,-local[0]/flat];
}

export function legSolution(side,foot,grip=1,forward=[1,0,0],pole=legSpec.pole){
  const {hip,upper,lower,toeLengths,toeAngles}=legSpec;
  const root=[hip[0],hip[1],hip[2]*side];
  const solved=twoBoneIK({root,target:foot,upper,lower,pole});
  const [fx,,fz]=forward;
  const toes=[...toeAngles.map(angle=>[Math.cos(angle),-.12,Math.sin(angle)]),[-1,-.12,0]]
    .map(([dx,dy,dz])=>{
      const direction=[dx*fx-dz*fz,dy,dx*fz+dz*fx];
      return curlChain({root:solved.end,direction,lengths:toeLengths,
        curl:1.35*grip,axis:[direction[2],0,-direction[0]]}).points;
    });
  return {...solved,toes};
}

export function legMeshes(side,pose){
  const foot=toLocal(side>0?pose.feet.left:pose.feet.right,pose);
  const grip=pose.grip??1;
  const forward=grip>0?gripDirection(pose.gripAxis??[0,0,1],pose):[-1,0,0];
  const {root,knee,end,toes}=legSolution(side,foot,grip,forward,pose.legPole??legSpec.pole);
  const tint=(u,angle)=>legTint.clone().lerp(legShade,.22+.22*Math.sin(angle+u*9));
  const limb=tubeSweep([root,knee,end],14,10,u=>mix(.034,.015,u)-.006*Math.exp(-((u-.5)**2)/.02),tint);
  const claws=toes.map(points=>tubeSweep(points,10,8,u=>mix(.0125,.0055,u),tint));
  return [limb,...claws];
}
