import React from 'react';
import {StagePaint} from '../../art/materials.jsx';
import {Color,DoubleSide,Float32BufferAttribute,PlaneGeometry} from 'three';
import {useGeometry} from './geometry.jsx';

export function Shelter({position,scale}){
  const cork=useGeometry(()=>{
    const geom=new PlaneGeometry(1.84,1.54,43,39);
    const p=geom.attributes.position,values=[],a=new Color('#674c3e'),b=new Color('#b38262');
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),u=p.getY(i)/1.54+.5,angle=Math.PI*u;
      const profile=1+.052*Math.sin(u*77+x*3)+.027*Math.cos(x*27-u*21);
      p.setXYZ(i,x+.043*Math.sin(u*24)*Math.abs(x),.59*Math.sin(angle)*profile,.73*Math.cos(angle)*profile);
      values.push(...a.clone().lerp(b,.45+.15*Math.cos(angle*20+x)+.24*Math.sin(angle*12)).toArray());
    }
    geom.setAttribute('color',new Float32BufferAttribute(values,3));geom.computeVertexNormals();return geom;
  },[]);
  return <mesh position={position} scale={scale} geometry={cork} castShadow receiveShadow><StagePaint vertexColors side={DoubleSide}/></mesh>;
}
