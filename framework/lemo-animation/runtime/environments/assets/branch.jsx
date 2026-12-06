import React from 'react';
import {StagePaint} from '../../art/materials.jsx';
import {CatmullRomCurve3,Color,Float32BufferAttribute,TubeGeometry,Vector3} from 'three';
import {useGeometry} from './geometry.jsx';

export function Stem({points,radius,color}){
  const geom=useGeometry(()=>new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),20,radius,9),[points,radius]);
  return <mesh geometry={geom} castShadow receiveShadow><StagePaint color={color}/></mesh>;
}

export function Branch({surface,color='#977052',detail=72,bark=true}){
  const geometry=useGeometry(()=>{
    const g=new TubeGeometry(surface.curve,detail,surface.radius,22);
    if(!bark)return g;
    const positions=g.attributes.position,colors=[];
    const light=new Color(color),dark=light.clone().multiplyScalar(.55);
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const streak=.55+.23*Math.sin(y*64+z*53+Math.sin(x*2.9))+.15*Math.sin(z*129+x*6.8);
      colors.push(...dark.clone().lerp(light,streak).toArray());
    }
    g.setAttribute('color',new Float32BufferAttribute(colors,3));
    return g;
  },[surface,color,detail,bark]);
  return <mesh geometry={geometry} castShadow receiveShadow><StagePaint color={color} vertexColors={bark}/></mesh>;
}
