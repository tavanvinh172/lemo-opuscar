import React from 'react';
import {StagePaint} from '../../art/materials.jsx';

export function Stones({environment,seed=0,quantity=13}){
  const {heightAt,theme}=environment;
  return <>
    {Array.from({length:quantity},(_,i)=>{
      const j=i+seed,a=j*2.399963,r=2.25+(j%8)*.60,x=r*Math.sin(a),z=r*Math.cos(a)-1.2;
      if((theme==='tank'&&(Math.abs(x)>2.76||Math.abs(z)>1.74||z>.14&&x>-.9&&x<2.0))||(theme==='saltwater'&&x<.7&&x>-2.3&&Math.abs(z)<1.2))return null;
      const s=theme==='tank'?.12+.24*Math.sin(j*3.7+1.02)**2:.17+.37*Math.sin(j*3.7+1.02)**2;
      return <mesh key={i} position={[x,heightAt(x,z)+s*.21,z]} rotation={[.05,j*.83,0]}
        scale={[s*1.25,s*.63,s*.88]} castShadow receiveShadow>
        <icosahedronGeometry args={[1,j%3===0?1:2]}/><StagePaint color={(theme==='saltwater'?['#77948a','#9ba39a','#79918c']:['#857665','#978474','#7d8170'])[j%3]}/>
      </mesh>;
    })}
  </>;
}

export function Rock({position,scale,rotation,color='#7c8f88',detail=2}){
  return <mesh position={position} scale={scale} rotation={rotation} castShadow receiveShadow>
    <icosahedronGeometry args={[1,detail]}/><StagePaint color={color}/>
  </mesh>;
}
