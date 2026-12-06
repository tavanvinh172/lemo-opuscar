import {Vector3} from 'three';
import {claws, legs} from './anatomy.mjs';
import {applyClaw, applyLeg, applyTail, createPose} from './solve.mjs';

export const FPS=24;
export const LENGTH=240;
export const SCALE=.0105;
export const FLOOR=.005;
export const START_X=-1.19;
export const END_X=1.40;
export const TRACK_Z=-.18;
export const WALK_START=.65;
export const WALK_END=8.72;
export const CUT_FRAME=91;
export const hideProfile=Object.freeze({mouth:.43,length:1.80,height:.66,radius:.76,z:TRACK_Z,backing:true});

const STRIDE=.144;
const STANCE=.67;
const clamp=(x)=>Math.max(0,Math.min(1,x));
const smooth=(x)=>{const t=clamp(x);return t*t*(3-2*t);};
const ramp=(start,end,t)=>smooth((t-start)/(end-start));
const mix=(a,b,t)=>a+(b-a)*t;

export function travelAt(time) {
  const progress=clamp((time-WALK_START)/(WALK_END-WALK_START));
  const ease=.11;
  const entry=progress*progress/(2*ease);
  const exit=(1-progress)**2/(2*ease);
  const distance=progress<ease ? entry : progress>1-ease ? 1-ease-exit : progress-ease/2;
  return (END_X-START_X)*distance/(1-ease);
}

function stepFor(leg,index,travel,time) {
  const stride=index===3 ? .106 : STRIDE;
  const offset=((index % 4)*.48+(index>3 ? .5 : 0)) % 1 * .65;
  const cycle=travel/stride+offset;
  const stepIndex=Math.floor(cycle);
  const phase=cycle-stepIndex;
  const swing=clamp((phase-STANCE)/(1-STANCE));
  const planted=swing===0;
  const stepLocation=(step)=>step===0 ? 0 : Math.max(0,(step-offset+STANCE*.5)*stride);
  const footX=mix(stepLocation(stepIndex),stepLocation(stepIndex+1),smooth(swing));
  const toe=leg.points.at(-1);
  const lift=4.3*Math.sin(Math.PI*swing)**2*(1-ramp(8.42,WALK_END,time));
  const point=new Vector3(toe.x+(footX-travel)/SCALE,toe.y+lift,toe.z);
  return {point, planted, rocker: -.083 * Math.sin(2*Math.PI*swing),lift};
}

export function framePose(frame) {
  const time=frame/FPS;
  const travel=travelAt(time);
  const x=START_X+travel;
  const walk=ramp(WALK_START,1.22,time)*(1-ramp(8.15,WALK_END,time));
  const lower=ramp(3.75,6.1,time);
  const idle=(1-walk)*(.16*Math.sin(time*3.1));
  const height=Math.max(-.50,.48*Math.sin(travel/STRIDE*4*Math.PI)*walk-.70*lower+idle);
  const pose=createPose();
  pose[0].position.y=height;
  const feet=legs.map((leg,index)=>{
    const foot=stepFor(leg,index,travel,time);
    const solved=applyLeg(pose,leg,foot.point,height,foot.rocker);
    return {...foot,solved};
  });
  const probe=ramp(3.95,4.52,time)*(1-ramp(4.78,5.5,time));
  const returnToRest=1-ramp(8.3,9.2,time);
  for (const [i,claw] of claws.entries()) {
    const wave=Math.sin(travel/STRIDE*Math.PI*2+i*1.4);
    applyClaw(pose,claw,2+10*probe+2.8*wave*walk,2.8+3.6*probe+.9*wave*walk,i===0 ? 2.7*probe : -2.7*probe,height);
  }
  const twitch=2.0*Math.sin(time*3.75)*returnToRest;
  applyTail(pose,[10*lower+twitch,10*lower,-10*lower,-9*lower+1.8*twitch,-11*lower,-4*lower],height,
    (1-lower)*3.5*Math.sin(time*2.4));
  return {pose,x,feet,time,travel,lower};
}

export const actions=['Idle','Walk','Claw Open/Close','Tail Movement'];

export function actionPose(action, frame) {
  const time=frame/FPS;
  const cycle=(1-Math.cos(time*Math.PI))/2;
  if (action==='Walk') return framePose(frame+35);
  const pose=createPose();
  const height=.20*Math.sin(time*2.8);
  pose[0].position.y=height;
  for(const leg of legs) applyLeg(pose,leg,leg.points.at(-1),height);
  for(const [index,claw] of claws.entries()){
    const open=action==='Claw Open/Close' ? -3+16*cycle : 2;
    applyClaw(pose,claw,open,2.8+cycle, index===0 ? 1 : -1,height);
  }
  const tailLength=action==='Tail Movement' ? cycle : 0;
  applyTail(pose,[8*tailLength,10*tailLength,-9*tailLength,-9*tailLength,-8*tailLength,0],
    height,Math.sin(time*2.8)*(action==='Tail Movement' ? 6 : 1.8));
  return {pose,x:START_X};
}

export function cameraAt({x,time}, wide) {
  if (wide) {
    const push=ramp(0,3.8,time);
    return {position:[-5.1+.56*push,2.95-.19*push,7.1-.34*push],target:[-.08,.29,0],fov:45};
  }
  // This track is closer to the substrate and looks across the direction of travel.
  const end=ramp(6.9,8.6,time);
  const hold=ramp(8.55,9.3,time);
  const follow=mix(x-.06,.56,end);
  return {position:[follow-.63-.20*end+.68*hold,.67-.09*ramp(4.1,8,time),2.74-.41*end],
    target:[follow,.26,TRACK_Z],fov:47};
}
