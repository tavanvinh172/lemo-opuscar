import {CatmullRomCurve3,Vector3} from 'three';
import {BODY_LENGTH,ease} from './model.mjs';

const defaultRoute=new CatmullRomCurve3([[-4,0,0],[-3,0,.28],[-1.4,0,-.24],[0,0,.10],[1.8,0,.05]]
  .map(point=>new Vector3(...point)));
defaultRoute.arcLengthDivisions=1000;

function sample({frame,fps,progress,params},mode) {
  const {path=defaultRoute,from=BODY_LENGTH,to=path.getLength(),speed,lookYaw=0,heightAt,
    intensity=1}=params;
  const length=path.getLength();
  if(length<BODY_LENGTH||from<BODY_LENGTH||from>length||to<BODY_LENGTH||to>length) {
    throw new Error('Mơ needs a route long enough to support its whole body');
  }
  const t=frame/fps;
  const p=speed===undefined?ease(progress):ease(t*speed/Math.max(Math.abs(to-from),1e-6));
  const inspect=mode==='inspect'?intensity*Math.sin(Math.PI*progress)**2:0;
  const distance=mode==='inspect'?from:from+(to-from)*p;
  return {route:path,length,distance,inspect,headLift:.116*inspect,
    flick:inspect*Math.max(0,Math.sin(t*9))**8,frame:t*24,lookYaw,heightAt};
}
export const snakeBehaviors={
  crawl:context=>sample(context,'crawl'),
  inspect:context=>sample(context,'inspect'),
  shelter:context=>sample(context,'shelter'),
};
