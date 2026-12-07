import {Vector3} from 'three';
import {ease} from '../../framework/lemo-animation/runtime/characters/corn-snake/model.mjs';
import {motionCurve} from '../../framework/lemo-animation/runtime/interaction/motion-curve.mjs';
import {BODY_LENGTH, bone, climbPose, coilPose, groundPose, path, peelDistance, sample, section, settle, shedRoute} from './motion.mjs';

const end = curve => curve.getLength() - .016;
const range = (a,b,p) => a+(b-a)*settle(p);
const move = (route, t, from, to) => sample('crawl',route,t,range(from,to,ease(t)));
export const waterY = .161;
export const waterCenter = [-1.51,.006,-.50];
export const rubStone = [-.19,-.037,.337];

const exploratory = path([[-1.92,0,-.38],[-1.51,0,.03],[-.91,0,.33],[-.38,0,.62],
  [.23,0,.40],[.70,0,.46],[1.22,0,.67],[1.64,0,.66],[1.89,.04,.54],[1.98,.19,.46],[1.94,.36,.39]]);
const inspectEdge = (t) => {
  const pose = move(exploratory,t/.78, BODY_LENGTH + .018,end(exploratory));
  const reaction = ease((t-.66)/.24);
  pose.flick = Math.max(0,Math.sin(t*65))**10 * (1-reaction) * .74;
  return pose;
};

const sipRoute = path([[1.76,0,.42],[1.17,0,.68],[.53,0,.62],[-.11,0,.52],[-.55,0,.47],
  [-.87,.025,.21],[-1.08,.094,-.018],[-1.22,.210,-.13],[-1.27,.221,-.235],
  [-1.28,.205,-.301],[-1.33,.181,-.378],[-1.41,.146,-.445],[-1.435,.144,-.46]]);
const sipLength = end(sipRoute);
export const drinkRippleTimes = [.46,.52,.58,.64,.70,.76,.82];
const drinkCurve = motionCurve([[0,BODY_LENGTH+.014],[.17,sipLength-.63],[.37,sipLength-.23],[.465,sipLength-.01],
  [.82,sipLength],[1,sipLength-.17]]);
function drink(t) {
  const pose = sample('crawl',sipRoute,t,drinkCurve(t).value[0]);
  const contact = t>.465 && t<.825;
  pose.jawPulse = contact ? .5+.5*Math.sin((t-.465)*116) : 0;
  return {pose,contact};
}

const hideRoute = path([[1.89,0,.45],[1.50,0,.65],[.88,0,.70],[.39,0,.52],[-.01,0,.35],
  [-.21,0,.05],[-.11,0,-.23],[-.07,0,-.49],[-.18,0,-.69],[-.45,0,-.77],[-.69,0,-.771],
  [-.95,0,-.781],[-1.09,0,-.778]]);
const shelterCurve = motionCurve([[0,BODY_LENGTH+.025],[.22,BODY_LENGTH+.15],[.61,end(hideRoute)-.20],[.84,end(hideRoute)],[1,end(hideRoute)]]);
function enterHide(t) {
  const pose = sample('shelter',hideRoute,t,shelterCurve(t).value[0]);
  pose.lookYaw = .07 * Math.sin(t*19)*Math.sin(Math.PI*t)**2;
  return pose;
}

const burrowPath = path([[-1.97,0,.17],[-1.69,0,.46],[-1.21,0,.54],[-.78,0,.38],[-.34,0,.44],
  [.18,0,.64],[.48,0,.77],[.77,0,.79],[1.05,0,.81],[1.38,0,.75],[1.56,0,.59],[1.71,.01,.49]]);
const burrowLength = end(burrowPath);
const alongBurrow = (fraction) => range(BODY_LENGTH+.023,burrowLength,fraction);
const burrowCurve = motionCurve([[0,alongBurrow(0)],[.27,alongBurrow(.24)],[.49,alongBurrow(.50)],[.68,alongBurrow(.73)],[.86,alongBurrow(.94)],[1,burrowLength]]);
function burrow(t) {
  const distance = burrowCurve(t).value[0];
  const pose = sample('crawl',burrowPath,t,distance);
  const nose = bone(pose,0).center;
  const lift = ease((t-.27)/.12)*(1-ease((t-.81)/.17));
  return {pose,sand:{x:nose.x+.048,z:nose.z+.012,lift:lift*.164,noseX:nose.x}};
}

const alertPath = path([[-1.79,0,.54],[-1.40,0,.73],[-.82,0,.69],[-.43,0,.53],[-.08,0,.63],
  [.30,0,.75],[1.00,0,.83],[1.29,0,.63],[1.18,.010,.22],[.83,.017,.043],[.49,.066,.094],[.42,.137,.23],
  [.59,.168,.38],[.85,.138,.46],[1.05,.092,.49]]);
const pullback = motionCurve([[0,0],[.29,0],[.48,.175],[.67,.14],[1,.155]]);
export function alertPose(t, restrained=false) {
  const retreat = pullback(t).value[0] * (restrained?.50:1);
  const pose = sample('inspect',alertPath,t,end(alertPath)-retreat,ease(t)*.32);
  pose.headLift = .019 + .053*Math.sin(Math.PI*ease((t-.25)/.51))**2;
  pose.lookYaw = -.09*ease((t-.29)/.24);
  pose.flick = .00;
  return pose;
}

const shedDistance = motionCurve([[0,peelDistance-.113],[.13,peelDistance-.051],[.21,peelDistance-.057],
  [.34,peelDistance+.067],[.53,peelDistance+.67],[.77,peelDistance+1.99],[.94,peelDistance+BODY_LENGTH+.015],
  [1,end(shedRoute)]]);
export function shedding(t) {
  const scrape = ease((t-.055)/.10)*(1-ease((t-.26)/.12));
  const stroke = Math.sin(t*62)*scrape;
  const distance = Math.min(end(shedRoute),shedDistance(t).value[0]+.019*stroke);
  const pose = sample('crawl',shedRoute,t,distance);
  pose.headLift = .024*(1-ease(t/.42)) + .016 * stroke;
  pose.lookYaw = .21*stroke*(1-ease(t/.28));
  const peeled = settle((distance-peelDistance)/BODY_LENGTH);
  return {pose,peeled,shedTrueTime:t};
}

const stageByScene = [7,0,1,3,3,4,5,6,6,6,7];
const out = (pose,extra={}) => ({pose,...extra});
export function scenePerformance(index, progress) {
  const t = settle(progress);
  const stage = stageByScene[index];
  const result = [
    () => out(alertPose(t,true),{cloud:ease(t/.51),worn:.62+ease(t/.59)*.29,noforeground:true}),
    () => out(inspectEdge(t),{stage:t<.44?0:1,open:t<.44?0:.89*(1-ease((t-.44)/.28))}),
    () => out(t<.58?coilPose(t*.62):groundPose((t-.58)*3.9,false),{stage:t<.34?1:2,night:true,food:t<.34}),
    () => ({...drink(t),stage:3,noforeground:true}),
    () => out(enterHide(t),{stage:t<.29?3:4,noforeground:true}),
    () => ({...burrow(t),stage:t<.20?4:5,noforeground:true}),
    () => out(t<.24?inspectEdge(t*1.7):climbPose(ease((t-.24)/.74)*3.42),{stage:t<.24?5:6,noforeground:true,climb:t>=.24}),
    () => out(enterHide(.27+.225*ease((t-.22)/.62)),{cloud:ease((t-.26)/.45),worn:ease((t-.06)/.57),food:t<.37,noforeground:true}),
    () => out(alertPose(t),{cloud:1,worn:.93,noforeground:true}),
    () => t<.28?out(alertPose(t*.38,true),{stage:7,cloud:1-ease((t-.16)/.12),worn:.9,noforeground:true}):
      ({...shedding((t-.28)/.72),stage:7,noforeground:true}),
    () => out(climbPose(1.94+1.40*ease(t/.83)),{stage:7}),
  ][index]();
  return {stage, ...result};
}

export function cameraPoint(pose,u=0) {
  return bone(pose,u).center;
}
export function eyePoint(pose) {
  const frame = bone(pose,.047);
  return frame.center.clone().add(new Vector3(.046,.036,.075).applyQuaternion(frame.rotation));
}
export function collarBase(pose,amount) {
  const frame=bone(pose,amount);
  const [width,height]=section(amount);
  return {frame,width,height};
}
