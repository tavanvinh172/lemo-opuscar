import {CatmullRomCurve3,Color,IcosahedronGeometry,PlaneGeometry,Vector3} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {closedSweep,indexedSurface,mix,smooth,TAU} from '../../mesh.mjs';

const tint=(palette,t)=>palette[0].clone().lerp(palette[1],Math.min(1,Math.max(0,t)));
const colors=values=>values.map(value=>new Color(value));

export function reliefGeometry({bounds,heightAt,palette,seed=0}){
  const g=new PlaneGeometry(...bounds,100,88).rotateX(-Math.PI/2);
  const positions=g.attributes.position;
  const p=colors(palette), painted=[];
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),z=positions.getZ(i),h=heightAt(x,z);
    positions.setY(i,h);
    const bands=.52+.20*Math.sin(x*.78+z*1.11+seed)+.19*Math.cos(z*.45-x*1.21);
    const flecks=.13*Math.sin(x*7+Math.sin(z*5.1))*Math.cos(z*9.1);
    let value=tint(p,bands+flecks);
    if(p[2])value=value.lerp(p[2],.20*Math.sin(x*3.2+z*2.1+seed)**2);
    painted.push(...value.toArray());
  }
  const result=indexedSurface(Array.from(positions.array),Array.from(g.index.array),painted);
  g.dispose();
  return result;
}

export function stoneGeometry({seed=0,palette=['#53564d','#a8a18a'],detail=3,profile=[1,1,1]}={}){
  const base=new IcosahedronGeometry(1,detail);
  const positions=base.attributes.position;
  const paint=colors(palette),data=[],vertex=[],index=[];
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const coarse=1+.18*Math.sin(x*2.1+z*3.2+seed)*Math.cos(y*3.4-z*1.2)+.095*Math.sin(y*8+z*2.9+seed);
    vertex.push(x*coarse*profile[0],Math.max(-.64,y*coarse)*profile[1],z*coarse*profile[2]);
    data.push(...tint(paint,.36+.23*y+.22*Math.sin(y*11+x*2.4+z*2+seed)**2).toArray());
    index.push(i);
  }
  base.dispose();
  const unmerged=indexedSurface(vertex,index,data);
  unmerged.deleteAttribute('normal');
  const smoothStone=mergeVertices(unmerged,1e-5);
  smoothStone.computeVertexNormals();
  unmerged.dispose();
  return smoothStone;
}

export function woodGeometry({points,radii,palette,seed=0,rings=44,sides=18,roughness=1}){
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
  const paint=colors(palette);
  const section=u=>{
    const i=Math.min(radii.length-2,Math.floor(u*(radii.length-1)));
    return mix(radii[i],radii[i+1],u*(radii.length-1)-i);
  };
  let previous,side;
  const path=Array.from({length:rings+1},(_,i)=>{
    const u=i/rings,tangent=curve.getTangentAt(u);
    if(!previous){
      const guide=Math.abs(tangent.y)>.89?new Vector3(0,0,1):new Vector3(0,1,0);
      side=new Vector3().crossVectors(tangent,guide).normalize();
    }else{
      const axis=new Vector3().crossVectors(previous,tangent);
      const turn=axis.length();
      if(turn>1e-8)side.applyAxisAngle(axis.divideScalar(turn),Math.atan2(turn,previous.dot(tangent)));
    }
    previous=tangent;
    return {center:curve.getPointAt(u),side:side.clone(),normal:new Vector3().crossVectors(side,tangent)};
  });
  return closedSweep(rings,sides,(u,a)=>{
    const {center,side,normal}=path[Math.round(u*rings)];
    const groove=.69+.17*Math.sin(a*5+u*3+seed)+.13*Math.cos(a*11-u*5+seed);
    const textured=(.99+.11*groove)*(1+.042*Math.sin(u*10+a*2));
    const r=section(u)*mix(1,textured,roughness);
    const point=center.clone().addScaledVector(normal,r*Math.cos(a)).addScaledVector(side,r*Math.sin(a));
    return [point.toArray(),tint(paint,groove*.82)];
  },end=>[path[rings*end].center.toArray(),paint[0]]);
}

export function leafGeometry({shape='blade',palette=['#244d38','#95ad5c'],seed=0}={}){
  const paint=colors(palette),vertices=[],indices=[],values=[];
  const wide=shape==='broad'?.46:shape==='strap'?.124:.245;
  const segments=16,across=8;
  for(let i=0;i<=segments;i++){
    const u=i/segments;
    for(let j=0;j<=across;j++){
      const v=-1+j*2/across;
      const notch=shape==='broad'?.10*Math.sin(u*TAU*3):.035*Math.sin(u*TAU*4);
      const width=wide*Math.max(.014,Math.sin(Math.PI*u)**(.70+.14*Math.cos(seed))+.014)*(.99+notch);
      const rib=.29*u*u+(.126*(1-v*v)-.075*Math.abs(v))*Math.sin(u*Math.PI);
      vertices.push(v*width,u,rib);
      const leafColor=tint(paint,.28+.32*u+.23*Math.cos(v*1.3+seed*.21)+.075*Math.sin(u*45+Math.abs(v)*10));
      const veins=(1-smooth(.0,.15,Math.abs(v)))*.37+
        .21*Math.pow(.5+.5*Math.cos(u*47+Math.abs(v)*5.8),13);
      leafColor.lerp(paint[1],veins);
      values.push(...leafColor.toArray());
      const k=i*(across+1)+j;
      if(i<segments&&j<across)indices.push(k,k+1,k+across+1,k+1,k+across+2,k+across+1);
    }
  }
  return indexedSurface(vertices,indices,values);
}
