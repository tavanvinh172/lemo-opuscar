import {Vector3} from 'three';
import {claws,legs} from './anatomy.mjs';
import {applyClaw,applyLeg,applyTail,createPose} from './solve.mjs';

const clamp=(x)=>Math.max(0,Math.min(1,x));
export function ease(x){const t=clamp(x);return t*t*(3-2*t);}
const lerp=(a,b,t)=>a+(b-a)*t;
const tau=Math.PI*2;
const locomotion={Explore:.108, Walk:.133, Retreat:.112, Hide:.102};

function stanceFoot(leg,index,distance,span,progress,behavior,scale) {
  const direction=Math.sign(span);
  const travel=Math.abs(distance);
  const stride=locomotion[behavior]*(index===3 ? .74 : 1);
  const offset=((index%4)*.48+(index>=4?.5:0))%1*.62;
  const cycle=travel/stride+offset;
  const step=Math.floor(cycle);
  const phase=cycle-step;
  const stance=.67;
  const swing=clamp((phase-stance)/(1-stance));
  const base=(n)=>n===0 ? 0 : Math.min(Math.abs(span),(n-offset+stance*.5)*stride);
  const localX=(direction*lerp(base(step),base(step+1),ease(swing))-distance)/scale;
  const lift=(behavior==='Retreat'?3.5:4.1)*Math.sin(Math.PI*swing)**2*(1-ease((progress-.91)/.09));
  const point=leg.points.at(-1).clone().add(new Vector3(localX,lift,0));
  return {point,planted:swing===0,rocker:-.07*Math.sin(tau*swing),lift};
}

const tailTucked=[10,10,-10,-9,-11,-4];
const tailOpen=[0,0,0,0,0,0];
const blendTail=(a,b,t)=>a.map((value,i)=>lerp(value,b[i],t));

// Each mode is a coordinated gesture layer. Transitions attenuate at both ends by default.
export const behaviors={
  Idle:(t,p)=>({body:.19*Math.sin(t*2.4),open:1+Math.sin(t*2.2),lift:2.4,yaw:1,tail:[0,.6,0,0,0,0],tailYaw:1.7*Math.sin(t*2),step:0}),
  Explore:(t,p)=>({body:.23*Math.sin(t*5),open:4+3*Math.sin(t*4),lift:3.3,yaw:3,tail:[2,2,-1,-2,0,0],tailYaw:4*Math.sin(t*2.9),step:0}),
  Inspect:(t,p)=>({body:-.30*p,open:2+9*p,lift:2.5+4*p,yaw:2.6*p,tail:[0,1,-3*p,-3*p,0,0],tailYaw:-3*p,step:2.1*p}),
  Walk:(t,p)=>({body:.38*Math.sin(t*11),open:2+2*Math.sin(t*6),lift:3.2,yaw:1.3,tail:[2,2,-2,-1,0,0],tailYaw:2.5*Math.sin(t*3),step:0}),
  Retreat:(t,p)=>({body:-.42+.18*Math.sin(t*9),open:2+2*p,lift:5.6,yaw:1.0,tail:blendTail(tailOpen,tailTucked,p),tailYaw:1.6*Math.sin(t*3),step:0}),
  Hide:(t,p)=>({body:-.43,open:-1,lift:4.4,yaw:4.5,tail:tailTucked,tailYaw:.45*Math.sin(t*3),step:0}),
  Defensive:(t,p)=>({body:.55*p,open:2+12*p,lift:2.8+4.8*p,yaw:5*p,tail:[-4*p,-5*p,4*p,3*p,0,0],tailYaw:2*p*Math.sin(t*4),step:1.8*p}),
  Feed:(t,p)=>({body:-.37*p,open:1+9*p*Math.sin(t*6),lift:4+1.8*p,yaw:6.5*p,tail:[3*p,2*p,-3*p,-3*p,0,0],tailYaw:1.4*p,step:1.1*p}),
};

function controls(mode,time,action,fade) {
  const neutral=behaviors.Idle(time,0);
  const layer=behaviors[mode](time,action);
  const merged={};
  for(const key of ['body','open','lift','yaw','tailYaw','step']) merged[key]=lerp(neutral[key],layer[key],fade);
  merged.tail=blendTail(neutral.tail,layer.tail,fade);
  return merged;
}

export function sampleBehavior(cue,frame,{fps=24,scale=.0105,timeFrame=frame}={}) {
  const duration=cue.end-cue.start;
  const progress=clamp((frame-cue.start)/duration);
  const time=timeFrame/fps;
  const envelope=cue.hold ? 1 : ease(progress/.14)*ease((1-progress)/.20);
  const mode=cue.mode;
  const action=mode==='Retreat' ? ease(progress/.65) : Math.sin(Math.PI*progress)**2;
  const motion=controls(mode,time,action,envelope);
  const span=cue.distance??0;
  const distance=span*ease(progress);
  const pose=createPose();
  pose[0].position.y=motion.body;
  const feet=legs.map((leg,i)=>{
    const foot=span ? stanceFoot(leg,i,distance,span,progress,mode,scale)
      : {point:leg.points.at(-1).clone(),planted:true,rocker:0,lift:0};
    if(!span && i===(mode==='Feed'?1:0) && motion.step>.01){
      foot.lift=motion.step;
      foot.point.y+=motion.step;
      foot.planted=false;
    }
    return {...foot,solved:applyLeg(pose,leg,foot.point,motion.body,foot.rocker)};
  });
  for(const [index,claw] of claws.entries()){
    const side=index===0?1:-1;
    const variation=span ? .75*Math.sin(tau*distance/.14+index*1.8) : .48*Math.sin(time*4+index);
    applyClaw(pose,claw,motion.open+variation,motion.lift+variation*.36,motion.yaw*side,motion.body);
  }
  applyTail(pose,motion.tail,motion.body,motion.tailYaw);
  return {pose,feet,distance,progress,mode,heading:cue.heading??0};
}
