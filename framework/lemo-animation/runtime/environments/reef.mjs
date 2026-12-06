import {CatmullRomCurve3,Color,Vector3} from 'three';
import {closedSweep,mix,smooth} from '../mesh.mjs';

export const reefStoneRadius=[.58,.30,.46];
const rootColors=['#81557c','#93819d','#a87494','#ad7392'].map(hex=>new Color(hex));
const ends=['#f0afc3','#e4afcc','#e9a8b2','#f4c0ba'].map(hex=>new Color(hex));
const bow=[0,.42,.73,.92,1];
const sway=(i,t)=>.10*Math.sin(i*1.51+t*1.78)+.054*Math.sin(i*.67-t*2.86);

export function tentacleLine(i,time){
  const a=i*2.39996323,r=.10+.57*Math.sqrt((i+.75)/39);
  const h=.40+.72*Math.sin(i*1.97)**2+(i%7===0?.18:0);
  const x=Math.cos(a),z=Math.sin(a),bend=sway(i,time);
  return new CatmullRomCurve3(bow.map(u=>new Vector3(x*(r+.23*u*u)+bend*u*u,
    h*u,z*(r+.23*u*u)+.09*Math.sin(i+time*1.3)*u*u)));
}

export function tentacleGeometry(i,time){
  const curve=tentacleLine(i,time);
  const tip=curve.getPoint(1), foot=curve.getPoint(0);
  const palette=i%rootColors.length;
  const tint=u=>rootColors[palette].clone().lerp(ends[palette],smooth(.05,.93,u));
  return closedSweep(24,16,(u,a)=>{
    const center=curve.getPoint(u),axis=curve.getTangent(u);
    const v=new Vector3().crossVectors(axis,new Vector3(0,0,1)).normalize();
    const w=new Vector3().crossVectors(axis,v);
    const radius=(.048+.021*Math.sin(i*2.1)**2)*(1+.15*Math.sin(Math.PI*u))*mix(1,.09,smooth(.88,1,u));
    return [center.addScaledVector(v,radius*Math.cos(a)).addScaledVector(w,radius*Math.sin(a)).toArray(),tint(u)];
  },end=>[(end?tip:foot).toArray(),tint(end)]);
}
