import {fallAt,pointBetween} from '../../interaction/acting.mjs';
import {rotatePoint,toWorld} from '../../interaction/landmarks.mjs';
import {mix,smooth,TAU} from '../../mesh.mjs';
import {headPoint,headSpec,legSpec} from './model.mjs';

// Feet fold into the belly feathers when the bird is in the air; the knee tucks up inside the body.
const tucked={left:[-.05,-.20,.07],right:[-.05,-.20,-.07]};
const tuckedPole=[0,1,0];
const bodyToWorld=(local,pose)=>{
  const turned=rotatePoint(local,[0,pose.yaw,pose.pitch],'YXZ');
  return [pose.position[0]+turned[0],pose.position[1]+turned[1],pose.position[2]+turned[2]];
};
// The two feet stand along the perch, so the stance follows the branch axis, not the bird's own axis.
const gripping=(perch,axis)=>{
  const reach=Math.hypot(axis[0],axis[1],axis[2])||1;
  const step=axis[2]>=0?1:-1;
  const [dx,dy,dz]=[axis[0]/reach*legSpec.stance*step,axis[1]/reach*legSpec.stance*step,axis[2]/reach*legSpec.stance*step];
  return {left:[perch[0]+dx,perch[1]+dy,perch[2]+dz],right:[perch[0]-dx,perch[1]-dy,perch[2]-dz]};
};
// Perched idles are small but visible, so every mode that starts or ends on the perch carries them
// across the cue boundary instead of snapping to a fixed value.
const idle=(clock,amplitude=1)=>({
  lift:.006*Math.sin(clock*2.2)*amplitude,
  pitch:.012*Math.sin(clock*1.7)*amplitude,
  headYaw:.14*Math.sin(clock*1.1)*amplitude,
  headPitch:.05*Math.sin(clock*2.3)*amplitude,
  tailPitch:-.06+.07*Math.sin(clock*3.1)*amplitude,
  breath:.5+.5*Math.sin(clock*2.6),
});
// Exact at both ends, so a mode without a perch keeps the values it had before continuity existed.
const blend=(from,to,amount)=>amount<=0?from:amount>=1?to:mix(from,to,amount);
const blendAxis=(from,to,amount)=>{
  const blended=from.map((value,index)=>mix(value,to[index],amount));
  const reach=Math.hypot(...blended);
  return reach<1e-6?to:blended.map(value=>value/reach);
};
// Once the toes let go they trail toward the tail, which is the grip direction this axis produces;
// blending toward it keeps the toes from flipping on the frame the grip reaches zero.
const trailAxis=yaw=>[-Math.sin(yaw),0,-Math.cos(yaw)];
// amount 0 plants the feet on the perch, amount 1 folds them into the belly.
const legs=(pose,{perch,perchAxis,yaw},amount)=>{
  const folded={left:bodyToWorld(tucked.left,pose),right:bodyToWorld(tucked.right,pose)};
  if(!perch)return {feet:folded,grip:0,gripAxis:trailAxis(yaw),legPole:tuckedPole};
  const planted=gripping(perch,perchAxis);
  return {
    feet:{left:pointBetween(planted.left,folded.left,amount),right:pointBetween(planted.right,folded.right,amount)},
    grip:1-amount,
    gripAxis:blendAxis(perchAxis,trailAxis(yaw),amount),
    legPole:blendAxis(legSpec.pole,tuckedPole,amount),
  };
};
// The legs are very short, so a pose that would pull a hip further from its foot than the leg can reach
// moves the body toward the feet instead of letting the foot leave the perch.
const reachLimit=legSpec.upper+legSpec.lower-.005;
const hipWorld=(pose,side)=>{
  const turned=rotatePoint([legSpec.hip[0],legSpec.hip[1],legSpec.hip[2]*side],[0,pose.yaw,pose.pitch],'YXZ');
  return [pose.position[0]+turned[0],pose.position[1]+turned[1],pose.position[2]+turned[2]];
};
const settle=pose=>{
  let position=pose.position;
  for(let pass=0;pass<4;pass++){
    let shift=[0,0,0];
    for(const side of [1,-1]){
      const hip=hipWorld({...pose,position},side),foot=side>0?pose.feet.left:pose.feet.right;
      const gap=Math.hypot(...hip.map((value,index)=>foot[index]-value));
      if(gap>reachLimit)shift=shift.map((value,index)=>value+(foot[index]-hip[index])*(1-reachLimit/gap)/2);
    }
    if(Math.hypot(...shift)<1e-12)break;
    position=position.map((value,index)=>value+shift[index]);
  }
  return {...pose,position};
};

function perched({clock,params}){
  const {position=[0,0,0],yaw=0,pitch=.32,perchAxis=[0,0,1],amplitude=1,gaze=0}=params;
  // The default perch sits under the hips, which the upright posture carries forward of the body origin.
  const hip=[legSpec.hip[0]*Math.cos(pitch)-legSpec.hip[1]*Math.sin(pitch),
    legSpec.hip[0]*Math.sin(pitch)+legSpec.hip[1]*Math.cos(pitch)];
  const perch=params.perch??[position[0]+hip[0],position[1]+hip[1]-.221,position[2]];
  const rest=idle(clock,amplitude);
  return {
    position:[position[0],position[1]+rest.lift,position[2]],
    yaw,pitch:pitch+rest.pitch,
    headYaw:rest.headYaw,headPitch:rest.headPitch+gaze,headRoll:0,
    spread:0,flap:0,
    tailPitch:rest.tailPitch,tailSpread:0,
    feet:gripping(perch,perchAxis),gripAxis:perchAxis,grip:1,breath:rest.breath,t:clock,
  };
}

function bobbing({clock,params}){
  const base=perched({clock,params});
  const {rate=1.6,depth=1}=params;
  const phase=(clock*rate)%1,bump=Math.sin(Math.PI*Math.min(1,phase/.55))**2*depth;
  return {...base,
    position:[base.position[0],base.position[1]-.035*bump,base.position[2]],
    pitch:base.pitch-.15*bump,
    headPitch:base.headPitch+.10*bump,
    tailPitch:base.tailPitch-.30*bump,
    tailSpread:.25*bump,
  };
}

function diving({clock,progress,params}){
  const {from=[0,0,0],to=from,yaw=0,startPitch=.32,endPitch=-1.2,transition=1,
    perch,perchAxis=[0,0,1],release=.16,gaze=0}=params;
  const tip=smooth(0,.30,progress),rest=idle(clock);
  // Without a perch the bird is already in the air, which keeps the original dive untouched.
  const air=perch?smooth(0,release,progress):1;
  const position=fallAt(from,to,progress,{gravityProgress:true});
  position[1]+=rest.lift*(1-air);
  const pose={
    position,yaw,pitch:mix(startPitch+rest.pitch*(1-air),endPitch,tip*transition),
    headYaw:rest.headYaw*(1-air),headPitch:blend(rest.headPitch*(1-air),-.25*tip,air)+gaze*(1-air),headRoll:0,
    spread:mix(0,.85,smooth(0,.16,progress))*(1-smooth(.22,.45,progress)),flap:0,
    tailPitch:blend(rest.tailPitch,.12,air),tailSpread:.15*air,
    breath:rest.breath*(1-air),t:clock,
  };
  return {...pose,...legs(pose,{perch,perchAxis,yaw},air)};
}

function hovering({clock,params}){
  // A real kingfisher beats its wings about ten times a second, which a 24 fps film cannot show without
  // strobing; four beats a second is the fastest rate that still reads as a flap, one cycle every six frames.
  const {position=[0,0,0],yaw=0,pitch=.5,flapRate=4,amplitude=1}=params;
  const pose={
    position:[position[0],position[1]+.02*Math.sin(clock*5.2)*amplitude,position[2]],
    yaw,pitch,
    headYaw:0,headPitch:-.18,headRoll:0,
    spread:1,flap:.62*Math.sin(clock*TAU*flapRate)*amplitude,
    tailPitch:.10,tailSpread:.5,grip:0,legPole:tuckedPole,breath:0,t:clock,
  };
  return {...pose,...legs(pose,{yaw},1)};
}

// Flight from one point to another, optionally ending on a perch: the wings fold, the toes find the
// branch and the pose lands exactly on the perched idle the next cue starts from. A bird that has to
// face another way once it lands turns while it is still in the air.
function flying({clock,progress,params}){
  const {from=[0,0,0],to=from,yaw=0,startYaw=yaw,endYaw=yaw,pitch=.5,flapRate=4,amplitude=1,lift=0,
    perch,perchAxis=[0,0,1],land=.2,gaze=0}=params;
  const {startPitch=pitch,endPitch=perch===undefined?pitch:.32}=params;
  const rest=idle(clock),ground=perch?smooth(1-land,1,progress):0;
  const position=pointBetween(from,to,smooth(0,1,progress));
  position[1]+=lift*Math.sin(Math.PI*progress)+.02*Math.sin(clock*5.2)*amplitude*(1-ground)+rest.lift*ground;
  const cruise=blend(startPitch,pitch,smooth(0,.25,progress));
  const turn=blend(blend(startYaw,yaw,smooth(0,.25,progress)),endYaw,ground);
  const pose={
    position,yaw:turn,pitch:blend(cruise,endPitch+rest.pitch,smooth(.75,1,progress)),
    headYaw:rest.headYaw*ground,headPitch:blend(-.18,rest.headPitch+gaze,ground),headRoll:0,
    spread:1-ground,flap:.62*Math.sin(clock*TAU*flapRate)*amplitude*(1-ground),
    tailPitch:blend(.10,rest.tailPitch,ground),tailSpread:.5*(1-ground),
    breath:rest.breath*ground,t:clock,
  };
  return {...pose,...legs(pose,{perch,perchAxis,yaw:turn},1-ground)};
}

// The fish is beaten against the perch: the head swings down hard and returns faster than it went,
// while the feet stay planted and the tail counterbalances. `target` is a point on the perch; the
// head pitch is then solved so the bill tip arrives exactly at its height at the bottom of the swing.
const billHeight=(position,pitch,headPitch)=>toWorld(headPoint(headSpec.beakTip,{headYaw:0,headPitch,headRoll:0}),
  {position,rotation:[0,0,pitch],order:'YXZ'})[1];
function solveNod({position,pitch,from,target}){
  const error=headPitch=>billHeight(position,pitch,headPitch)-target[1];
  let low=from-1.8,high=from+1.2;
  if(error(low)*error(high)>0)return null;
  for(let step=0;step<48;step++){
    const middle=(low+high)/2;
    if(error(middle)>0)high=middle;else low=middle;
  }
  return (low+high)/2;
}
function beating({clock,params}){
  const base=perched({clock,params});
  const {rate=3,depth=1,lean=.2,nod=.5,target}=params;
  const cycle=(clock*rate)%1,strike=Math.sin(Math.PI*Math.min(1,cycle/.6))**2*depth;
  const bottom={position:[base.position[0],base.position[1]-.02*depth,base.position[2]],pitch:base.pitch-lean*depth};
  const solved=target?solveNod({...bottom,from:base.headPitch,target}):null;
  const nodAt=solved??base.headPitch-nod;
  return {...base,
    position:[base.position[0],base.position[1]-.02*strike,base.position[2]],
    pitch:base.pitch-lean*strike,
    headPitch:mix(base.headPitch,nodAt,strike),
    headYaw:base.headYaw*(1-strike),
    tailPitch:base.tailPitch+.22*strike,
    tailSpread:.2*strike,
  };
}

// The fish goes down head first: the bill tips up, the body straightens and one gulp travels through.
function swallowing({clock,progress,params}){
  const base=perched({clock,params});
  const {amount=1}=params;
  const raise=smooth(0,.4,progress)*amount,gulp=Math.sin(Math.PI*smooth(.4,.8,progress))*.14*amount;
  return {...base,
    pitch:base.pitch+.24*raise,
    headPitch:base.headPitch+.95*raise-gulp,
    headYaw:base.headYaw*(1-raise),
    tailPitch:base.tailPitch-.12*raise,
  };
}

const modes={perch:perched,bob:bobbing,dive:diving,hover:hovering,fly:flying,beat:beating,swallow:swallowing};

export const kingfisherBehaviors=Object.fromEntries(Object.entries(modes)
  .map(([mode,solve])=>[mode,({frame,fps,progress,params={}})=>{
    // A film that cuts between modes passes the scene clock so the idle carries across the cut.
    if(params.clock!==undefined&&!Number.isFinite(params.clock))throw new Error('Invalid clock');
    return settle(solve({clock:params.clock??frame/fps,progress,params}));
  }]));
