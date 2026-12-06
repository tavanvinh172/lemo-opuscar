import React from 'react';
import {StagePaint} from '../../art/materials.jsx';
import {DoubleSide,Shape,ShapeGeometry} from 'three';
import {useGeometry} from './geometry.jsx';

function Leaf({position,rotation,scale,color,aquatic=false}){
  const shape=useGeometry(()=>{
    const s=new Shape();
    s.moveTo(0,0);
    s.bezierCurveTo(-.27,.23,-.28,.72,.13,.99);
    s.bezierCurveTo(.43,.66,.30,.19,0,0);
    const g=new ShapeGeometry(s,20),p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,.29*Math.sin(p.getY(i)*3)-.64*p.getX(i)**2);
    g.computeVertexNormals();
    return g;
  },[]);
  return <mesh position={position} rotation={rotation} scale={scale} geometry={shape}
    castShadow={!aquatic} receiveShadow><StagePaint color={color} side={DoubleSide}/></mesh>;
}
export function Plant({position,index,aquatic=false}){
  return <group position={position}>
    {[0,1,2,3,4].map(n=>{
      const a=n*2.35+index*.77,s=.56+.44*Math.sin(n*1.8+index)**2;
      return <Leaf key={n} position={[0,.013*n,.03*n]} rotation={[.20*Math.sin(a),a,-.57*Math.cos(a)]}
        scale={aquatic?[.31+s*.49,s*1.35,1]:[s*.58,s,1]} aquatic={aquatic}
        color={(aquatic?['#3e8c84','#72a89a','#3f797d']:['#497b4d','#6e9958','#859d5b'])[(index+n)%3]}/>;
    })}
  </group>;
}
export function Grass({environment}){
  return Array.from({length:31},(_,i)=>{
    const a=i*2.3999,x=Math.cos(a)*(2.2+.60*Math.sin(i*2.2))+(i%3===0?1.35:-.61);
    const z=Math.sin(a)*(1.1+.41*Math.cos(i))-1.2;
    if(Math.abs(x)<.65&&z>.2)return null;
    const size=.21+.18*Math.sin(i*2.01)**2;
    return <Leaf key={i} position={[x,environment.heightAt(x,z),z]} scale={[size*.61,size,1]}
      rotation={[.11,a,-.51*Math.cos(i)]} color={['#759154','#99aa68','#a7aa61'][i%3]}/>;
  });
}
export function Plants({environment,places,aquatic=false}){
  return places.map(([x,z],i)=><Plant key={i} position={[x,environment.heightAt(x,z),z]} index={i} aquatic={aquatic}/>);
}

