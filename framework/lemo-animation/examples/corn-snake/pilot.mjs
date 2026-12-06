import {CatmullRomCurve3,Vector3} from 'three';
import {ease} from './model.mjs';
const mix=(a,b,t)=>a+(b-a)*t;
const route=new CatmullRomCurve3([
  [-3.95,0,.40],[-3.15,0,.64],[-2.72,0,-.30],[-2.02,0,-.73],
  [-1.20,0,.37],[-.54,0,.47],[.02,0,.08],[.56,0,-.12],[1.12,0,-.12],
  [1.85,0,-.13],[2.62,0,-.13],
].map(p=>new Vector3(...p)));
route.arcLengthDivisions=2500;
const length=route.getLength();
const railStart=4.90;
const inspectAt=6.05;
const endAt=7.36;

export function storyState(frame){
  const t=frame/24;
  const inspect=ease((t-3.02)/.53)*(1-ease((t-5.25)/.70));
  const advance=mix(railStart,inspectAt,ease(t/3.05));
  const exit=ease((t-6)/2.72);
  const distance=advance+(endAt-inspectAt)*exit;
  const flick=Math.max(0,1-Math.abs(t-3.88)*10,1-Math.abs(t-4.91)*10);
  return {distance,inspect,headLift:.116*inspect,flick,frame,route,length};
}

